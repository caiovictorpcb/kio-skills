// Checks that run on every page: head, content, social preview, structured data, fonts, images, measurement.
import { attr, meta, kb, headOf, collector } from "./util.mjs";

const BUSINESS = /LocalBusiness|ProfessionalService|Organization|Psychologist|Physician|Dentist|Attorney|Store|Restaurant|Service$/;

// page: { url (final URL), html, headers: { get(name) } }. Returns { findings, facts }.
// facts feed the cross-page and NAP checks: title, description, canonical, h1, jsonld (parsed blocks).
export async function checkPage(page, net) {
  const { html } = page;
  const final = new URL(page.url);
  const head = headOf(html);
  const c = collector("page", final.href);
  const facts = { url: final.href };

  c.section("Head: title, description, canonical, language");
  const xr = page.headers?.get?.("x-robots-tag");
  if (xr && /noindex/i.test(xr)) c.bad("noindex.header", `X-Robots-Tag: ${xr} on the page`); else c.ok("noindex.header", "no noindex header");
  const title = (head.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]?.trim();
  facts.title = title;
  if (!title) c.bad("title", "no <title>"); else (title.length > 65 ? c.warn : c.ok)("title", `title (${title.length} chars): ${title}`);
  const desc = meta(head, "description");
  facts.description = desc;
  if (!desc) c.bad("description", "no meta description"); else (desc.length < 70 || desc.length > 170 ? c.warn : c.ok)("description", `description (${desc.length} chars)`);
  const canon = (head.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/i) || [])[0];
  const canonHref = canon && attr(canon, "href");
  facts.canonical = canonHref && new URL(canonHref, final).href;
  if (!canonHref) c.bad("canonical", "no canonical"); else (canonHref.replace(/\/$/, "") === final.href.replace(/\/$/, "") ? c.ok : c.warn)("canonical", `canonical: ${canonHref}`);
  const lang = (html.match(/<html\b[^>]*\blang=["']([^"']+)/i) || [])[1];
  lang ? c.ok("lang", `lang="${lang}"`) : c.bad("lang", "no lang on <html>");
  if (/<meta\b[^>]*name=["']robots["'][^>]*noindex/i.test(head)) c.bad("noindex.meta", "meta robots noindex");
  const robotsMeta = [meta(head, "robots"), meta(head, "googlebot"), xr].filter(Boolean).join(", ");
  if (/nosnippet|max-snippet\s*:\s*0\b/i.test(robotsMeta)) c.bad("snippet", `snippet limits (${robotsMeta}): Google uses no text from this page in snippets or AI Overviews/AI Mode`);
  const dataNosnippet = (html.match(/\sdata-nosnippet\b/gi) || []).length;
  if (dataNosnippet) c.info("data-nosnippet", `${dataNosnippet} element(s) with data-nosnippet: that text is excluded from snippets and Google's AI features`);
  meta(head, "viewport") ? c.ok("viewport", "viewport meta") : c.bad("viewport", "no viewport meta");
  const h1 = (html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i) || [])[1];
  if (!h1) c.warn("h1", "no <h1>");
  else {
    const text = h1.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    const alt = (h1.match(/<img\b[^>]*>/i) || [""])[0];
    facts.h1 = text || attr(alt, "alt");
    text ? c.ok("h1", `h1: ${text.slice(0, 80)}`) : alt ? c.info("h1", `h1 is an image (alt: ${attr(alt, "alt") || "none"}); Google reads the alt, some tools report "empty h1"`) : c.warn("h1", "h1 is empty");
  }

  c.section("Content visible without JavaScript");
  const words = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").split(/\s+/).filter(w => /\p{L}/u.test(w)).length;
  (words < 300 ? c.warn : c.ok)("words", `${words} words in the raw HTML${words < 300 ? " (thin: AI engines and Google's first pass see little to cite)" : ""}`, { words });
  const scriptSrcs = (html.match(/<script\b[^>]*\bsrc=[^>]*>/gi) || []).map(t => attr(t, "src")).filter(s => s && new URL(s, final).hostname === final.hostname).slice(0, 6);
  let jsMedia = 0;
  for (const s of scriptSrcs) { try { const b = (await net.get(new URL(s, final))).body; if (b.length < 800000) jsMedia += (b.match(/\.(mp4|webm)\b/g) || []).length; } catch {} }
  const htmlVideos = (html.match(/<video\b/gi) || []).length;
  if (jsMedia && !htmlVideos) c.warn("js-only-media", `${jsMedia} video reference(s) only inside JS (${scriptSrcs.join(", ")}): the portfolio is invisible without JavaScript; describe each video in JSON-LD VideoObject (and/or a static list)`);
  const alternates = (head.match(/<link\b[^>]*hreflang=[^>]*>/gi) || []).map(t => [attr(t, "hreflang"), attr(t, "href")]);
  if (alternates.length) {
    c.ok("hreflang", `hreflang: ${alternates.map(a => a[0]).join(", ")}`);
    if (!alternates.some(a => a[0]?.toLowerCase() === "x-default")) c.warn("hreflang.x-default", "hreflang without x-default");
    for (const [, h] of alternates) { const s = await net.size(new URL(h, final)); if (s.status !== 200) c.bad(`hreflang.target:${h}`, `hreflang target ${h} HTTP ${s.status}`); }
  }

  c.section("Social preview (Open Graph / Twitter)");
  for (const k of ["og:title", "og:description", "og:image", "og:url", "og:type", "og:locale", "og:site_name", "og:image:width", "og:image:height", "og:image:alt", "twitter:card", "twitter:title", "twitter:image"]) {
    if (meta(head, k)) c.ok(k, k); else (["og:title", "og:description", "og:image", "twitter:card"].includes(k) ? c.bad : c.warn)(k, `${k} missing`);
  }
  const ogImg = meta(head, "og:image");
  if (ogImg) { const s = await net.size(new URL(ogImg, final)); (s.status === 200 ? c.ok : c.bad)("og:image.fetch", `og:image HTTP ${s.status}, ${kb(s.bytes)}`); }

  c.section("Structured data (JSON-LD)");
  const blocks = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]);
  if (!blocks.length) c.bad("jsonld", "no JSON-LD");
  const types = [], parsed = [];
  const walk = n => { if (Array.isArray(n)) return n.forEach(walk); if (n && typeof n === "object") { if (n["@type"]) types.push([].concat(n["@type"]).join("/")); Object.values(n).forEach(walk); } };
  blocks.forEach((b, i) => { try { const j = JSON.parse(b); parsed.push(j); walk(j); } catch (e) { c.bad(`jsonld.parse:${i + 1}`, `JSON-LD block ${i + 1} does not parse: ${e.message}`); } });
  facts.jsonld = parsed;
  if (types.length) {
    const count = types.reduce((m, t) => (m[t] = (m[t] || 0) + 1, m), {});
    c.ok("jsonld", `types: ${Object.entries(count).map(([t, n]) => (n > 1 ? `${t}×${n}` : t)).join(", ")}`, { types: Object.keys(count) });
    types.some(t => BUSINESS.test(t)) ? c.ok("jsonld.business", "business/organization entity present") : c.warn("jsonld.business", "no business/organization entity (LocalBusiness, ProfessionalService, Organization…)");
    if (!types.includes("WebSite")) c.warn("jsonld.website", "no WebSite entity");
    blocks.some(b => /"sameAs"/.test(b)) ? c.ok("jsonld.sameAs", "sameAs links the entity to its profiles") : c.warn("jsonld.sameAs", "no sameAs: link the business/person to its profiles (Instagram, LinkedIn, Google Business Profile, directories) so engines can tell it apart from namesakes");
    if (types.includes("FAQPage")) c.info("jsonld.faq", "FAQPage: Google stopped showing FAQ rich results on 7 May 2026; harmless, and other engines may read it. Keep it only if it repeats the visible Q&A word for word");
    const vids = (html.match(/<video\b/gi) || []).length + (html.match(/<iframe\b[^>]*(youtube|vimeo)/gi) || []).length;
    if (vids && !types.includes("VideoObject")) c.warn("jsonld.video", `${vids} video(s) on the page, no VideoObject`);
    // Search Console flags a date-only uploadDate ("2026-11-01") as invalid and missing a timezone
    const bareDates = [...blocks.join("\n").matchAll(/"uploadDate"\s*:\s*"(\d{4}-\d{2}-\d{2})"/g)].length;
    if (bareDates) c.warn("jsonld.uploadDate", `${bareDates} uploadDate value(s) without time and timezone: Search Console reports them as invalid. Use "2026-11-01T12:00:00-03:00"`);
  }

  c.section("Render-blocking and fonts");
  const css = (head.match(/<link\b[^>]*rel=["']stylesheet["'][^>]*>/gi) || []).map(t => attr(t, "href")).filter(Boolean);
  css.forEach(h => (new URL(h, final).hostname !== final.hostname ? c.warn : c.info)(`stylesheet:${h}`, `stylesheet in <head>: ${h}`));
  const syncJs = (head.match(/<script\b[^>]*\bsrc=[^>]*>/gi) || []).filter(t => !/\b(async|defer)\b|type=["']module/i.test(t));
  syncJs.forEach(t => c.warn(`blocking-script:${attr(t, "src")}`, `blocking script in <head>: ${attr(t, "src")}`));
  if (/fonts\.googleapis\.com/.test(head)) c.warn("google-fonts", "Google Fonts CSS in <head> (render-blocking; consider self-hosting woff2)");
  c.info("preloads", `${(head.match(/<link\b[^>]*rel=["']preload["'][^>]*>/gi) || []).length} preload(s)`);
  let allCss = (html.match(/<style\b[^>]*>[\s\S]*?<\/style>/gi) || []).join("\n");
  for (const h of css.slice(0, 5)) { const u = new URL(h, final); if (u.hostname === final.hostname) try { allCss += (await net.get(u)).body; } catch {} }
  const faces = allCss.match(/@font-face\s*{[^}]*}/gi) || [];
  const webFaces = faces.filter(f => /url\(/i.test(f));
  if (webFaces.length) {
    const swap = webFaces.filter(f => /font-display\s*:\s*(swap|fallback)/i.test(f)).length;
    const tuned = faces.some(f => /size-adjust|ascent-override/i.test(f));
    if (swap && !tuned) c.warn("font-fallback", `${swap} web font(s) with font-display:swap and no metric-matched fallback: text reflows when the font arrives (layout shift). Add a fallback @font-face with size-adjust/ascent-override/descent-override`);
    else if (tuned) c.ok("font-fallback", "metric-matched fallback font (size-adjust/ascent-override): font swap does not shift layout");
    if (webFaces.length > swap) c.info("font-display", `${webFaces.length - swap} web font(s) without font-display swap/fallback (text can stay invisible up to 3 s on slow networks)`);
  }

  c.section("Images and video");
  const imgs = html.match(/<img\b[^>]*>/gi) || [];
  const noAlt = imgs.filter(t => attr(t, "alt") == null).length;
  const noDims = imgs.filter(t => !attr(t, "width") || !attr(t, "height"));
  c.info("img.count", `${imgs.length} <img>: ${imgs.filter(t => /loading=["']lazy/i.test(t)).length} lazy, ${imgs.filter(t => /srcset=/i.test(t)).length} with srcset`);
  noAlt ? c.bad("img.alt", `${noAlt} <img> without alt`) : c.ok("img.alt", "all <img> have alt");
  noDims.length ? c.warn("img.dims", `<img> without width/height (layout shift): ${noDims.map(t => attr(t, "src")).slice(0, 5).join(", ")}`) : c.ok("img.dims", "all <img> have width/height");
  if (imgs[0] && /loading=["']lazy/i.test(imgs[0])) c.warn("img.first-lazy", "first <img> is lazy (if it is the LCP image, load it eagerly with fetchpriority=high)");
  // with srcset, the phone gets the smallest candidate: measure that one
  const smallest = t => { const ss = attr(t, "srcset"); if (!ss) return attr(t, "src"); return ss.split(",").map(s => s.trim().split(/\s+/)).sort((a, b) => parseFloat(a[1]) - parseFloat(b[1]))[0][0]; };
  const eagerHeavy = [], lazyHeavy = [];
  for (const t of imgs.slice(0, 60)) {
    const src = smallest(t); if (!src || src.startsWith("data:")) continue;
    const s = await net.size(new URL(src, final));
    if (/loading=["']lazy/i.test(t)) { if (s.bytes > 200 * 1024) lazyHeavy.push(`${src} (${kb(s.bytes)})`); }
    else if (s.bytes > 100 * 1024) eagerHeavy.push(`${src} (${kb(s.bytes)})`);
  }
  eagerHeavy.length ? c.warn("img.eager-heavy", `images loaded at page open over 100 KB (LCP risk): ${eagerHeavy.join(", ")}`) : c.ok("img.eager-heavy", "no image over 100 KB at page open");
  if (lazyHeavy.length) c.info("img.lazy-heavy", `lazy images over 200 KB: ${lazyHeavy.join(", ")}`);
  const posters = (html.match(/<video\b[^>]*\sposter=["'][^"']+/gi) || []).map(t => t.split(/poster=["']/i)[1]);
  if (posters.length) {
    let total = 0; for (const p of posters) total += (await net.size(new URL(p, final))).bytes || 0;
    (total > 60 * 1024 ? c.warn : c.info)("video.posters", `${posters.length} video poster(s) load at page open (${kb(total)}); below-the-fold posters compete with the LCP image`);
  }

  c.section("Measurement, privacy and profiles");
  const trackers = { "Google Analytics/Tag Manager": /googletagmanager\.com|google-analytics\.com|gtag\(/, "Meta Pixel": /connect\.facebook\.net|fbq\(/, Hotjar: /hotjar/, "Microsoft Clarity": /clarity\.ms/ };
  const cookieless = { "Vercel Web Analytics": /\/_vercel\/insights|va\.vercel-scripts|@vercel\/analytics/, Plausible: /plausible\.io/, Umami: /umami/ };
  const found = Object.keys(trackers).filter(k => trackers[k].test(html)), clean = Object.keys(cookieless).filter(k => cookieless[k].test(html));
  const privacyLink = /href=["'][^"']*(privacidade|privacy)[^"']*["']/i.test(html);
  const consent = /cookie|consentimento|consent/i.test(html.replace(/<script[\s\S]*?<\/script>/gi, ""));
  if (!found.length && !clean.length) c.warn("analytics", "no analytics: visits and contact clicks are not measured (a cookieless tool such as Vercel Web Analytics, Plausible or Umami needs no consent banner)");
  clean.forEach(k => c.ok("analytics", `${k} (cookieless)`));
  if (found.length) {
    c.warn("trackers", `cookie-based trackers: ${found.join(", ")}: LGPD needs consent before they load and a privacy notice`);
    privacyLink ? c.ok("privacy-link", "privacy policy link") : c.bad("privacy-link", "trackers present but no privacy policy link");
    if (!consent) c.warn("consent", "no sign of a cookie consent banner in the HTML");
  } else privacyLink ? c.ok("privacy-link", "privacy policy link") : c.info("privacy-link", "no privacy policy link (low risk without trackers or forms; add one with analytics cookies or a contact form)");
  if (/<form\b/i.test(html) && !privacyLink) c.warn("form-privacy", "page has a form that collects data but no privacy policy link");
  const whatsapp = (html.match(/(?:wa\.me|api\.whatsapp\.com\/send)[^"'\s>]*/gi) || []).length;
  facts.whatsapp = whatsapp;
  const igOnPage = [...new Set((html.match(/instagram\.com\/([a-z0-9_.]+)/gi) || []).map(s => s.split("/")[1].toLowerCase()).filter(h => !["p", "reel", "embed.js", "reels", "explore"].includes(h)))];
  facts.instagram = igOnPage;
  igOnPage.length ? c.info("instagram", `Instagram: @${igOnPage.join(", @")}. Check it is a public professional account (posts are then indexed by Google) and search site:instagram.com/${igOnPage[0]}`) : c.warn("instagram", "no Instagram link (if the business has one, link it and add it to JSON-LD sameAs)");

  return { findings: c.list, facts };
}
