// Checks that run once per site: host redirect, robots.txt and AI crawlers, sitemap, icons, domain migration,
// PageSpeed (lab) and CrUX (field). Returns findings, scores and the sitemap body for the page list.
import { attr, headOf, collector, UA } from "./util.mjs";
import { twin } from "./guard.mjs";
import { SEARCH_BOTS, TRAINING_BOTS, BOT_UAS, robotsGroups, blocksHome } from "./robots.mjs";
import { headerFindings, exposedFiles } from "./security.mjs";

export async function checkSite(home, net, opts = {}) {
  const final = new URL(home.url);
  const head = headOf(home.html);
  const c = collector("site", final.origin);
  const scores = {};

  c.section("Redirects and host");
  const other = final.hostname.startsWith("www.") ? final.hostname.slice(4) : `www.${final.hostname}`;
  try {
    const r = await net.get(`https://${other}/`, { redirect: "manual" });
    const loc = r.headers.get("location") || "";
    if ([301, 308].includes(r.status) && loc.includes(final.hostname)) c.ok("host.redirect", `${other} → ${r.status} permanent redirect to ${final.hostname}`);
    else if ([302, 307].includes(r.status)) c.warn("host.redirect", `${other} → ${r.status} temporary redirect (use 301/308)`);
    else c.warn("host.redirect", `${other} answers ${r.status} without redirecting to ${final.hostname} (duplicate host)`);
  } catch { c.info("host.redirect", `${other} not reachable (fine if it has no DNS)`); }

  c.section("Crawl files");
  const robots = await net.get(new URL("/robots.txt", final));
  const robotsBody = robots.status === 200 ? robots.body : "";
  if (robots.status !== 200) c.bad("robots", `robots.txt HTTP ${robots.status}`);
  else {
    c.ok("robots", "robots.txt 200");
    const groups = robotsGroups(robots.body);
    if (blocksHome(groups, "*")) c.bad("robots.all", "robots.txt blocks the home page for every crawler (User-agent: * / Disallow: /)");
    const searchBlocked = SEARCH_BOTS.filter(b => blocksHome(groups, b));
    searchBlocked.length ? c.bad("robots.search-bots", `search/answer crawlers blocked: ${searchBlocked.join(", ")} (the site cannot appear in those engines' results or AI answers)`, { blocked: searchBlocked }) : c.ok("robots.search-bots", `search and AI-answer crawlers allowed (${SEARCH_BOTS.length} checked)`);
    const trainBlocked = TRAINING_BOTS.filter(b => blocksHome(groups, b));
    if (trainBlocked.length) c.info("robots.training-bots", `training-only crawlers blocked: ${trainBlocked.join(", ")} (owner's choice; per each vendor's docs this does not remove the site from their search answers)`, { blocked: trainBlocked });
    /^sitemap:/im.test(robots.body) ? c.ok("robots.sitemap", "robots.txt declares a sitemap") : c.warn("robots.sitemap", "robots.txt does not declare the sitemap");
    if (/managed by cloudflare|cloudflare managed/i.test(robots.body)) c.info("robots.cloudflare", "robots.txt has Cloudflare-managed AI rules: check the dashboard's AI crawler settings match the owner's intent");
  }
  // A CDN/WAF can refuse AI bots that robots.txt allows (e.g. Cloudflare's AI crawler defaults).
  const refused = [];
  for (const [bot, ua] of Object.entries(BOT_UAS)) {
    try {
      const r = await net.get(final, { ua });
      if (r.status !== 200 || /cf-chl|challenge-platform|just a moment/i.test(r.body.slice(0, 4000))) refused.push(`${bot} → ${r.status}${r.status === 200 ? " challenge page" : ""}`);
    } catch (e) { refused.push(`${bot} → ${e.message}`); }
  }
  refused.length
    ? c.warn("waf.ai-bots", `server refused AI-bot user agents: ${refused.join(", ")}. Check the CDN/WAF bot settings; a spoofed agent can be refused while the real, IP-verified bot passes, so confirm in the dashboard`)
    : c.ok("waf.ai-bots", `page answers 200 to ${Object.keys(BOT_UAS).join(", ")} user agents (no CDN/WAF block)`);
  // robots.txt is site-controlled input: only a sitemap on this host (or its www twin) is fetched.
  const declared = (robotsBody.match(/^sitemap:\s*(\S+)/im) || [])[1];
  let declaredUrl = null; try { declaredUrl = declared && new URL(declared, final); } catch {}
  const onSite = declaredUrl && /^https?:$/.test(declaredUrl.protocol) && [final.hostname, twin(final.hostname)].includes(declaredUrl.hostname);
  if (declared && !onSite) c.warn("sitemap.offsite", `robots.txt declares a sitemap on another host (${declared}): not fetched, reading /sitemap.xml instead`);
  const smUrl = onSite ? declaredUrl.href : new URL("/sitemap.xml", final).href;
  const sm = await net.get(smUrl);
  const sitemap = { url: smUrl, status: sm.status, body: sm.status === 200 ? sm.body : "" };
  if (sm.status !== 200) c.bad("sitemap", `sitemap ${smUrl} HTTP ${sm.status}`);
  else {
    const ct = sm.headers.get("content-type") || "";
    (/xml/.test(ct) ? c.ok : c.warn)("sitemap", `sitemap 200 (${ct})`);
    const locs = [...sm.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].trim());
    const imgs = (sm.body.match(/<image:loc>/g) || []).length;
    /<(urlset|sitemapindex)\b/.test(sm.body) ? c.ok("sitemap.format", `${locs.length} <loc>, ${imgs} image entries`) : c.bad("sitemap.format", "sitemap has no <urlset>/<sitemapindex>");
    const foreign = locs.filter(l => !l.startsWith(`${final.protocol}//${final.hostname}`));
    if (foreign.length) c.warn("sitemap.foreign", `URLs on another host than ${final.hostname}: ${foreign.slice(0, 3).join(", ")}`);
    /<lastmod>/.test(sm.body) ? c.ok("sitemap.lastmod", "lastmod present") : c.warn("sitemap.lastmod", "no lastmod");
  }
  const llms = await net.size(new URL("/llms.txt", final));
  llms.status === 200 ? c.ok("llms", "llms.txt present") : c.info("llms", "no llms.txt (fine: Google says it is not needed; AI search bots rarely fetch it)");

  c.section("Security");
  if (home.headers) headerFindings(home.headers, final.protocol === "https:", c);
  await exposedFiles(final.origin, net, c);

  c.section("Icons");
  const icons = (head.match(/<link\b[^>]*rel=["'][^"']*icon[^"']*["'][^>]*>/gi) || []).map(t => attr(t, "href") || "");
  if (!icons.length) c.warn("icon.link", "no <link rel=icon>");
  if (icons.some(h => h.startsWith("data:")) && !icons.some(h => !h.startsWith("data:"))) c.warn("icon.data-uri", "favicon only as data: URI; Google needs a crawlable favicon file (≥48px)");
  for (const p of ["/favicon.ico", "/apple-touch-icon.png"]) { const s = await net.size(new URL(p, final)); (s.status === 200 ? c.ok : c.warn)(`icon:${p}`, `${p} HTTP ${s.status}`); }

  if (opts.old) {
    c.section(`Domain migration from ${opts.old}`);
    const oldBase = new URL(/^https?:\/\//.test(opts.old) ? opts.old : `https://${opts.old}`);
    for (const p of ["/", "/robots.txt", "/sitemap.xml", "/pagina-que-nao-existe?x=1"]) {
      try {
        const r = await net.get(new URL(p, oldBase), { redirect: "manual" });
        const loc = r.headers.get("location");
        const target = loc && new URL(loc, oldBase);
        const samePath = target && target.hostname === final.hostname && target.pathname + target.search === p.replace(/\?.*/, "") + (p.includes("?") ? p.slice(p.indexOf("?")) : "");
        if ([301, 308].includes(r.status) && samePath) c.ok(`migration:${p}`, `${p} → ${r.status} ${target.href}`);
        else if ([301, 308].includes(r.status)) c.warn(`migration:${p}`, `${p} → ${r.status} ${loc} (path or host not preserved)`);
        else c.bad(`migration:${p}`, `${p} → ${r.status}${loc ? ` ${loc}` : ""} (needs a permanent redirect to ${final.hostname}${p})`);
      } catch (e) { c.bad(`migration:${p}`, `${p}: ${e.message}`); }
    }
    const re = new RegExp(oldBase.hostname.replace(/\./g, "\\."), "g");
    const oldRefs = (home.html.match(re) || []).length + (sitemap.body.match(re) || []).length;
    oldRefs ? c.bad("migration.refs", `${oldRefs} reference(s) to ${oldBase.hostname} still in the page/sitemap (canonical, og:url, JSON-LD, links)`) : c.ok("migration.refs", `no references to ${oldBase.hostname} in the page or sitemap`);
  }

  if (opts.psi) {
    c.section("PageSpeed Insights");
    const key = process.env.PAGESPEED_API_KEY;
    // Google's keyless quota is shared by everyone and answers 429 almost always (checked 2026-12-01): require the free key.
    if (!key) c.warn("psi.key", "PAGESPEED_API_KEY not set: PageSpeed and CrUX skipped. Create a free key (Google Cloud → enable PageSpeed Insights API and Chrome UX Report API → Credentials → API key), or run pagespeed.web.dev by hand");
    scores.psi = {};
    for (const strategy of key ? ["mobile", "desktop"] : []) {
      const q = new URLSearchParams({ url: final.href, strategy, locale: opts.lang || "en", ...(key ? { key } : {}) });
      ["performance", "accessibility", "best-practices", "seo"].forEach(cat => q.append("category", cat));
      const r = await fetch(`https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${q}`);
      const j = await r.json().catch(() => ({ error: { message: `HTTP ${r.status}` } }));
      if (r.status === 429) { c.warn(`psi.${strategy}`, `${strategy}: PageSpeed quota exhausted${key ? "" : " (shared keyless quota; set PAGESPEED_API_KEY)"}; run pagespeed.web.dev by hand`); continue; }
      if (j.error) { c.bad(`psi.${strategy}`, `${strategy}: ${j.error.message}`); continue; }
      const cats = j.lighthouseResult.categories, a = j.lighthouseResult.audits;
      const failing = Object.values(a).filter(x => x.score !== null && x.score < 0.9 && !["informative", "notApplicable", "manual"].includes(x.scoreDisplayMode));
      scores.psi[strategy] = {
        categories: Object.fromEntries(Object.values(cats).map(x => [x.id, Math.round(x.score * 100)])),
        titles: Object.fromEntries(Object.values(cats).map(x => [x.id, x.title])),
        lcp: a["largest-contentful-paint"]?.displayValue, cls: a["cumulative-layout-shift"]?.displayValue,
        tbt: a["total-blocking-time"]?.displayValue, fcp: a["first-contentful-paint"]?.displayValue,
        insights: failing.slice(0, 12).map(x => `${x.title}${x.displayValue ? ` (${x.displayValue})` : ""}`),
      };
    }
    // Field data (real Chrome users, 28-day p75): what Google's page experience signals use. Lab numbers above are one simulated load.
    c.section("Core Web Vitals field data (CrUX, phones, p75 of 28 days)");
    scores.crux = {};
    for (const [label, target] of key ? [["page", { url: final.href }], ["origin", { origin: final.origin }]] : []) {
      const r = await fetch(`https://chromeuxreport.googleapis.com/v1/records:queryRecord?key=${key}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...target, formFactor: "PHONE" }) });
      const j = await r.json();
      if (r.status === 404) { c.info(`crux.${label}`, `${label}: no field data (too few Chrome visits); rely on lab numbers and the host's real-user metrics (e.g. Vercel Speed Insights)`); continue; }
      if (j.error) { c.info(`crux.${label}`, `${label}: CrUX ${j.error.status || r.status}${r.status === 403 ? " (enable the Chrome UX Report API for this key)" : ""}`); break; }
      const m = j.record.metrics, p = k => m[k]?.percentiles?.p75;
      const lcp = p("largest_contentful_paint"), inp = p("interaction_to_next_paint"), cls = Number(p("cumulative_layout_shift"));
      scores.crux[label] = { lcp, inp, cls: isNaN(cls) ? null : cls };
      const good = lcp <= 2500 && (inp == null || inp <= 200) && (isNaN(cls) || cls <= 0.1);
      (good ? c.ok : c.warn)(`crux.${label}`, `${label}: LCP ${lcp ?? "?"} ms · INP ${inp ?? "?"} ms · CLS ${isNaN(cls) ? "?" : cls} (good: ≤2500 · ≤200 · ≤0.1)`);
    }
  }

  return { findings: c.list, scores, sitemap };
}
