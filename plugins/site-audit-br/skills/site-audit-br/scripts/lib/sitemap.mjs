// Sitemap → the list of pages to audit (home first, same host, deduped, capped).
import { twin } from "./guard.mjs";

const locsIn = (xml, tag) => [...xml.matchAll(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<loc>\\s*([^<]+?)\\s*<\\/loc>`, "g"))].map(m => m[1].replace(/&amp;/g, "&"));

export function parseSitemap(xml = "") {
  if (/<sitemapindex\b/.test(xml)) return { kind: "index", locs: locsIn(xml, "sitemap") };
  if (/<urlset\b/.test(xml)) return { kind: "urlset", locs: locsIn(xml, "url") };
  return { kind: "invalid", locs: [] };
}

const norm = u => { const x = new URL(u); x.hash = ""; return x.pathname !== "/" ? x.href.replace(/\/$/, "") : x.href; };

// fetchXml(url) → xml string, used for the children of a sitemap index (at most 10, same host or its www twin only: the index is site-controlled input).
export async function pagesFromSitemap(xml, { home, cap = 20, fetchXml }) {
  const host = new URL(home).hostname;
  const http = u => u.protocol === "http:" || u.protocol === "https:";
  const sameSite = l => { try { const u = new URL(l); return http(u) && (u.hostname === host || u.hostname === twin(host)); } catch { return false; } };
  let { kind, locs } = parseSitemap(xml);
  if (kind === "index" && fetchXml) {
    const children = [];
    for (const child of locs.filter(sameSite).slice(0, 10)) { try { children.push(...parseSitemap(await fetchXml(child)).locs); } catch {} }
    locs = children;
  }
  const seen = new Set([norm(home)]);
  const rest = [];
  for (const l of locs) {
    let u; try { u = new URL(l); } catch { continue; }
    if (u.hostname !== host || !http(u)) continue;
    const n = norm(u.href);
    if (!seen.has(n)) { seen.add(n); rest.push(u.href.replace(/\/$/, u.pathname === "/" ? "/" : "")); }
  }
  const total = rest.length + 1;
  return { pages: [home, ...rest].slice(0, cap), total, truncated: total > cap };
}
