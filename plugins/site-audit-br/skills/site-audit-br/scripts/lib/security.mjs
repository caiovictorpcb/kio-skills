// Security headers of the home response, and files that must never be public (/.env, /.git).
// Pure checks on a Headers-like object so tests run on fixtures; exposedFiles does the GETs.

export function headerFindings(headers, https, c) {
  const h = k => headers.get(k) || "";
  const csp = h("content-security-policy");

  if (https) h("strict-transport-security")
    ? (/max-age=(\d+)/i.test(h("strict-transport-security")) && Number(h("strict-transport-security").match(/max-age=(\d+)/i)[1]) >= 15552000
      ? c.ok("sec.hsts", `HSTS ${h("strict-transport-security")}`)
      : c.warn("sec.hsts", `HSTS max-age under 6 months: ${h("strict-transport-security")}`))
    : c.warn("sec.hsts", "no Strict-Transport-Security header (add max-age=63072000; includeSubDomains)");

  /nosniff/i.test(h("x-content-type-options"))
    ? c.ok("sec.nosniff", "X-Content-Type-Options: nosniff")
    : c.warn("sec.nosniff", "no X-Content-Type-Options: nosniff");

  /frame-ancestors/i.test(csp) || /deny|sameorigin/i.test(h("x-frame-options"))
    ? c.ok("sec.frames", "framing restricted (X-Frame-Options or CSP frame-ancestors)")
    : c.warn("sec.frames", "page can be framed by any site: add X-Frame-Options: SAMEORIGIN or CSP frame-ancestors 'self'");

  if (csp) c.ok("sec.csp", "Content-Security-Policy present");
  else if (h("content-security-policy-report-only")) c.info("sec.csp", "CSP only in report-only mode");
  else c.warn("sec.csp", "no Content-Security-Policy (start with frame-ancestors 'self'; object-src 'none'; base-uri 'self', then tighten scripts after testing)");

  h("referrer-policy")
    ? c.ok("sec.referrer", `Referrer-Policy: ${h("referrer-policy")}`)
    : c.info("sec.referrer", "no Referrer-Policy (browsers default to strict-origin-when-cross-origin)");

  const leaks = [["server", h("server")], ["x-powered-by", h("x-powered-by")]].filter(([k, v]) => v && (k === "x-powered-by" || /\d/.test(v)));
  leaks.length
    ? c.warn("sec.version", `response announces software versions: ${leaks.map(([k, v]) => `${k}: ${v}`).join(", ")}`)
    : c.ok("sec.version", "no server version announced");
}

// A static host answering 200 with its SPA fallback is not a leak: the body must look like the real file.
const EXPOSED = [
  ["/.env", b => /^\s*[A-Z][A-Z0-9_]*\s*=/m.test(b) && !/<html/i.test(b)],
  ["/.git/config", b => /\[core\]/.test(b)],
];

export async function exposedFiles(origin, net, c) {
  const open = [];
  for (const [path, looksReal] of EXPOSED) {
    try {
      const r = await net.get(new URL(path, origin));
      if (r.status === 200 && looksReal(r.body.slice(0, 4000))) open.push(path);
    } catch {}
  }
  open.length
    ? c.bad("sec.exposed", `public files that must never be served: ${open.join(", ")} (remove from the deploy and rotate any secret they held)`)
    : c.ok("sec.exposed", `${EXPOSED.map(([p]) => p).join(", ")} not served`);
}
