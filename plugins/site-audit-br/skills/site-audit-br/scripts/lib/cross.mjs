// Findings that only make sense across pages: duplicate titles/descriptions, NAP drift between pages,
// sitemap URLs that redirect or fail.
import { collector } from "./util.mjs";

const phonesIn = jsonld => {
  const out = [];
  const walk = n => { if (Array.isArray(n)) return n.forEach(walk); if (n && typeof n === "object") { if (typeof n.telephone === "string") out.push(n.telephone.replace(/\D/g, "")); Object.values(n).forEach(walk); } };
  walk(jsonld || []);
  return out;
};

// facts: { url: { title, description, jsonld } }; fetched: [{ url, status, final? }] for sitemap pages that were not audited as-is.
export function crossPageFindings(facts, origin, fetched = []) {
  const c = collector("pages", origin);
  c.section("Across pages");
  const urls = Object.keys(facts);
  for (const [key, label] of urls.length > 1 ? [["title", "title"], ["description", "meta description"]] : []) {
    const by = {};
    for (const u of urls) { const v = facts[u][key]?.trim(); if (v) (by[v] ||= []).push(u); }
    const dups = Object.entries(by).filter(([, us]) => us.length > 1);
    if (!Object.keys(by).length) continue; // none set at all: each page already reports it
    if (dups.length) for (const [v, us] of dups) c.warn(`dup.${key}`, `same ${label} on ${us.length} pages ("${v.slice(0, 60)}"): ${us.join(", ")}`, { value: v, urls: us });
    else c.ok(`dup.${key}`, `every ${label} is unique (${urls.length} pages)`);
  }
  const phones = new Set(urls.flatMap(u => phonesIn(facts[u].jsonld)));
  if (phones.size > 1) c.warn("nap.phone-pages", `different phone numbers in the JSON-LD across pages: ${[...phones].join(", ")} (NAP must be identical everywhere)`, { phones: [...phones] });
  for (const p of fetched) {
    if (p.status >= 400 || p.status === 0) c.bad(`sitemap.page:${p.url}`, `sitemap lists ${p.url}, which answers HTTP ${p.status}`);
    else if (p.final && p.final !== p.url) c.warn(`sitemap.page:${p.url}`, `sitemap lists ${p.url}, which redirects to ${p.final} (list the final URL)`);
  }
  return c.list;
}
