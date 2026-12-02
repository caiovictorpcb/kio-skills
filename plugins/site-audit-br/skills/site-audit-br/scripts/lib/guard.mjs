// Fetch guard: the audited site decides which URLs get fetched (sitemap, og:image, hreflang, srcs, redirects), so a
// hostile site could point them at the builder's own network. guardedFetch allows http(s) only and refuses any host
// that resolves to a private, loopback, link-local or metadata address. The check runs inside the socket's DNS lookup,
// so the address checked is the address connected to (no DNS rebinding window), and again on every redirect hop.
// Origins the user named (scheme://host:port of the audited site, --old, --domain) skip the check, so a dev server on
// localhost can be audited without opening the rest of localhost.
import http from "node:http";
import https from "node:https";
import zlib from "node:zlib";
import dns from "node:dns";
import { isIP } from "node:net";

const V4_BLOCKED = [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 3]];
const v4num = b => ((b[0] << 24) >>> 0) + (b[1] << 16) + (b[2] << 8) + b[3];
const v4Blocked = b => V4_BLOCKED.some(([base, bits]) => (v4num(b) >>> (32 - bits)) === (v4num(base.split(".").map(Number)) >>> (32 - bits)));

// IPv6 text → 16 bytes (handles "::", a trailing dotted quad and a %zone).
function v6bytes(ip) {
  let s = ip.toLowerCase().replace(/%.*$/, "");
  const quad = s.match(/(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (quad) { const [a, b, c, d] = quad.slice(1).map(Number); s = s.slice(0, quad.index) + `${((a << 8) | b).toString(16)}:${((c << 8) | d).toString(16)}`; }
  const [head, tail] = s.includes("::") ? s.split("::") : [s, null];
  const h = head ? head.split(":") : [], t = tail ? tail.split(":") : [];
  const groups = tail === null ? h : [...h, ...Array(8 - h.length - t.length).fill("0"), ...t];
  return groups.flatMap(g => { const n = parseInt(g || "0", 16); return [n >> 8, n & 255]; });
}

export function blockedIp(ip) {
  if (isIP(ip) === 4) return v4Blocked(ip.split(".").map(Number));
  const b = v6bytes(ip);
  const zero = (from, to) => b.slice(from, to).every(x => x === 0);
  if (zero(0, 12)) return true; // ::, ::1 and IPv4-compatible ::a.b.c.d
  if (zero(0, 10) && b[10] === 255 && b[11] === 255) return v4Blocked(b.slice(12)); // IPv4-mapped
  if (b[0] === 0 && b[1] === 0x64 && b[2] === 0xff && b[3] === 0x9b) return true; // NAT64 64:ff9b::/96 and /48: can reach any IPv4
  if (b[0] === 0x20 && b[1] === 0x02) return v4Blocked(b.slice(2, 6)); // 6to4 2002::/16
  if (b[0] === 0x20 && b[1] === 0x01 && b[2] === 0 && b[3] === 0) return true; // Teredo 2001::/32
  return (b[0] & 0xfe) === 0xfc || (b[0] === 0xfe && (b[1] & 0xc0) >= 0x80) || b[0] === 0xff; // unique-local, link/site-local, multicast
}

export const twin = host => (host.startsWith("www.") ? host.slice(4) : `www.${host}`);
const refuse = host => new Error(`refused ${host}: resolves to a private or local address`);

// One request, no redirects. The lookup hook runs for every connection the socket makes.
function once(url, init, allow) {
  return new Promise((resolve, reject) => {
    const mod = url.protocol === "https:" ? https : url.protocol === "http:" ? http : null;
    if (!mod) return reject(new Error(`refused ${url.protocol} URL`));
    const exempt = allow.has(url.origin);
    const host = url.hostname.replace(/^\[|\]$/g, "");
    if (isIP(host) && !exempt && blockedIp(host)) return reject(refuse(host)); // IP literals never reach lookup
    const lookup = (name, opts, cb) => dns.lookup(name, { ...opts, all: true }, (err, addrs) => {
      if (err) return cb(err);
      if (!exempt && addrs.some(a => blockedIp(a.address))) return cb(refuse(name));
      return opts.all ? cb(null, addrs) : cb(null, addrs[0].address, addrs[0].family);
    });
    const req = mod.request(url, { method: init.method || "GET", headers: { "accept-encoding": "gzip, deflate, br", ...init.headers }, lookup, timeout: 30000 }, res => {
      const headers = new Headers();
      for (const [k, v] of Object.entries(res.headers)) for (const x of [].concat(v)) headers.append(k, x);
      resolve({
        status: res.statusCode, headers, finalUrl: url.href,
        discard: () => res.resume(),
        text: () => new Promise((ok, ko) => {
          const enc = res.headers["content-encoding"];
          const s = /gzip/.test(enc) ? res.pipe(zlib.createGunzip()) : enc === "br" ? res.pipe(zlib.createBrotliDecompress()) : enc === "deflate" ? res.pipe(zlib.createInflate()) : res;
          const chunks = [];
          s.on("data", c => chunks.push(c)).on("end", () => ok(Buffer.concat(chunks).toString("utf8"))).on("error", ko);
          res.on("error", ko);
        }),
      });
    });
    req.on("timeout", () => req.destroy(new Error("timeout after 30 s")));
    req.on("error", reject);
    req.end();
  });
}

// fetch-like: { status, headers, finalUrl, text(), discard() }. redirect "follow" re-checks every hop.
export async function guardedFetch(u, init = {}, allow = new Set()) {
  let url = new URL(u);
  for (let hop = 0; hop < 10; hop++) {
    const r = await once(url, init, allow);
    const loc = r.headers.get("location");
    if (init.redirect === "manual" || r.status < 300 || r.status > 399 || !loc) return r;
    r.discard();
    url = new URL(loc, url);
  }
  throw new Error("too many redirects");
}

// The origins a user-named URL stands for: itself and its www/apex twin.
export const originsOf = u => { const x = new URL(u), y = new URL(u); y.hostname = twin(x.hostname); return [x.origin, y.origin]; };
