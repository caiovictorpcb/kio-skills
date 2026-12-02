// Shared helpers: HTML attribute/meta parsing, sizes, the HTTP client and the findings collector.
import { guardedFetch, originsOf } from "./guard.mjs";

export const UA = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";

export const kb = b => (b == null ? "?" : `${Math.round(b / 1024)} KB`);
export const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i")); return m ? (m[1] ?? m[2] ?? m[3]) : undefined; };
export const meta = (html, key) => { for (const t of html.match(/<meta\b[^>]*>/gi) || []) if ((attr(t, "name") || attr(t, "property") || "").toLowerCase() === key) return attr(t, "content"); return undefined; };
export const headOf = html => (html.match(/<head[\s\S]*?<\/head>/i) || [html])[0];

// Network access goes through this object so checks can run against fixtures in tests,
// and through guardedFetch so the audited site cannot steer requests into the local network (lib/guard.mjs).
const allowed = new Set();
export const net = {
  allow(url) { originsOf(url).forEach(o => allowed.add(o)); }, // a URL the user named: its origin and www twin
  async get(u, opts = {}) {
    const t0 = performance.now();
    const r = await guardedFetch(u, { headers: { "user-agent": opts.ua || UA }, redirect: opts.redirect || "follow", method: opts.method || "GET" }, allowed);
    const body = opts.method === "HEAD" || opts.redirect === "manual" ? (r.discard(), "") : await r.text();
    return { status: r.status, url: r.finalUrl, headers: r.headers, body, ms: Math.round(performance.now() - t0) };
  },
  async size(u) {
    try {
      const r = await guardedFetch(u, { method: "HEAD", headers: { "user-agent": UA } }, allowed);
      r.discard();
      return { status: r.status, bytes: Number(r.headers.get("content-length")) || null, type: r.headers.get("content-type") };
    } catch { return { status: 0, bytes: null }; }
  },
};

// Text from the audited site ends up in reports an agent reads: one line, no control or bidi characters, capped.
export const clean = (s, max = 300) => {
  const one = String(s).replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u200b-\u200f\u202a-\u202e\u2066-\u2069]+/g, " ").replace(/\s+/g, " ").trim();
  return one.length > max ? `${one.slice(0, max)}…` : one;
};

// A finding: { id, section, level: ok|warn|bad|info, scope: site|page, url, message, data? }.
// `id` is stable across runs; reports are diffed on id + url.
export function collector(scope, url) {
  const list = [];
  let section = "";
  const add = level => (id, message, data) => list.push({ id, section, level, scope, url, message: clean(message, 500), ...(data === undefined ? {} : { data }) });
  return { list, section: t => { section = t; }, ok: add("ok"), warn: add("warn"), bad: add("bad"), info: add("info") };
}
