#!/usr/bin/env node
// Off-site presence check: Brave Search (real search results, Instagram indexing) + Google Places (who is on the map and with how many reviews).
// Usage: node presence.mjs --name "<official name>" --service "<service>" --city "<city>" [--handle <instagram>] [--domain <domain>]
//          [--extra-service "<synonym>"] [--country BR] [--lang pt-BR] [--best "melhores"] [--env <path/.env>] [--out <file.json>] [--no-places] [--dry-run]
//   --country/--lang/--best: market of the searches (defaults: Brazil, Portuguese, "melhores"); e.g. --country US --lang en --best "best".
// Keys: BRAVE_API_KEY, GOOGLE_PLACES_API_KEY from the environment or from --env (never printed).
// Cost (list prices, check the dashboards): Brave US$ 0.005/query; Places Text Search with rating fields US$ 0.035/query after 1,000 free/month.
// Default run: 8 Brave + 4 Places ≈ US$ 0.18 worst case. Hard cap: COST_CAP_USD (default 0.30) stops the run.
//
// Business Profile mode: node presence.mjs --gbp --name "<official name>" --city "<city>" [--domain <domain>] [--env .env] [--dry-run]
//   One Places Text Search (≈ US$ 0.04 list price, usually inside Google's free monthly cap) reads the client's profile
//   (category, phone, address, website, hours, photos, latest reviews) and compares name/phone/city with the site's JSON-LD.
import { readFileSync, writeFileSync } from "node:fs";
import { compareNap, siteNap, profileGaps } from "./lib/nap.mjs";
import { guardedFetch, originsOf } from "./lib/guard.mjs";

const a = process.argv.slice(2);
const opt = k => { const i = a.indexOf(`--${k}`); return i >= 0 ? a[i + 1] : undefined; };
const name = opt("name"), service = opt("service"), city = opt("city");
const gbp = a.includes("--gbp");
if (!name || !city || (!service && !gbp)) { console.error('usage: node presence.mjs --name "<name>" --service "<service>" --city "<city>" [--handle h] [--domain d] [--extra-service s] [--country BR] [--lang pt-BR] [--best melhores] [--env .env] [--out f.json] [--no-places] [--dry-run]\n       node presence.mjs --gbp --name "<name>" --city "<city>" [--domain <domain>] [--env .env] [--dry-run]'); process.exit(1); }
// Brave search_lang codes: regional only for pt-br, pt-pt, en-gb, zh-hans, zh-hant; otherwise the base language.
const braveLangOf = l => ["pt-br", "pt-pt", "en-gb", "zh-hans", "zh-hant"].includes(l.toLowerCase()) ? l.toLowerCase() : l.split("-")[0].toLowerCase();
const country = (opt("country") || "BR").toUpperCase(), lang = opt("lang") || "pt-BR", best = opt("best") || "melhores", braveLang = braveLangOf(lang);
const handle = opt("handle"), domain = opt("domain"), extra = opt("extra-service");
const env = { ...process.env };
if (opt("env")) for (const l of readFileSync(opt("env"), "utf8").split(/\r?\n/)) { const m = l.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/); if (m && !env[m[1]]) env[m[1]] = m[2].trim().replace(/^["']|["']$/g, ""); }

const CAP = Number(env.COST_CAP_USD || 0.3); let spent = 0;
const charge = usd => { if (spent + usd > CAP) throw new Error(`cost cap US$ ${CAP} reached`); spent += usd; };
const words = name.toLowerCase().split(/\s+/).filter(w => w.length > 3).slice(0, 2);
const isClient = s => words.every(w => (s || "").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").includes(w.normalize("NFD").replace(/\p{M}/gu, "")));
const out = { brave: {}, places: {}, spentUsd: 0 };

// Exits by returning, not process.exit: on Windows, process.exit with fetch connections open crashes Node (UV_HANDLE_CLOSING).
async function runGbp() {
  const GBP_FIELDS = "places.displayName,places.formattedAddress,places.addressComponents,places.nationalPhoneNumber,places.internationalPhoneNumber,places.websiteUri,places.primaryTypeDisplayName,places.regularOpeningHours,places.photos,places.rating,places.userRatingCount,places.reviews,places.businessStatus,places.googleMapsUri";
  const q = `${name} ${city}`;
  if (a.includes("--dry-run")) {
    console.log(`dry run, no API calls\n  [site] GET https://${domain || "<site linked on the profile>"}/ (free): JSON-LD name, phone, city\n  [profile] Places Text Search "${q}" with profile fields ≈ US$ 0.04 (cap ${CAP})`);
    return;
  }
  if (!env.GOOGLE_PLACES_API_KEY) { console.log("GOOGLE_PLACES_API_KEY missing: check the profile by hand (REFERENCE.md, Google Business Profile)"); return; }
  charge(0.04);
  const r = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: { "x-goog-api-key": env.GOOGLE_PLACES_API_KEY, "x-goog-fieldmask": GBP_FIELDS, "content-type": "application/json" },
    body: JSON.stringify({ textQuery: q, languageCode: lang, regionCode: country, pageSize: 5 }),
  });
  if (!r.ok) { console.log(`Places error ${r.status}: ${(await r.text()).slice(0, 200)}`); { process.exitCode = 1; return; }; }
  const places = (await r.json()).places || [];
  const p = places.find(x => isClient(x.displayName?.text)) || null;
  console.log(`# Business Profile: ${name} (${city}) · estimated spend US$ ${spent.toFixed(3)}`);
  if (!p) {
    console.log(`\n  ❌ no profile matching "${name}" in the top ${places.length} results for "${q}": ${places.map(x => x.displayName?.text).join(", ") || "none"}`);
    console.log("     Create one (service-area business if there is no public address), or check the exact name on the profile.");
    return;
  }
  const locality = (p.addressComponents || []).find(c => c.types?.includes("administrative_area_level_2") || c.types?.includes("locality"))?.longText;
  const profile = { name: p.displayName?.text, phone: p.internationalPhoneNumber || p.nationalPhoneNumber, city: locality };
  const latest = (p.reviews || []).map(x => x.publishTime).filter(Boolean).sort().pop();
  const facts = { website: p.websiteUri, hours: p.regularOpeningHours?.weekdayDescriptions, status: p.businessStatus, photos: (p.photos || []).length, latestReview: latest, category: p.primaryTypeDisplayName?.text };
  // Without --domain, compare against the site the profile links to.
  const siteHost = domain || (p.websiteUri ? new URL(p.websiteUri).hostname : null);
  let site = {};
  if (siteHost) {
    try {
      const html = await (await guardedFetch(`https://${siteHost}/`, {}, new Set(domain ? originsOf(`https://${domain}`) : []))).text();
      const ld = [...html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].flatMap(m => { try { return [JSON.parse(m[1])]; } catch { return []; } });
      site = siteNap(ld);
      if (!Object.keys(site).length) console.log(`\n  ⚠️  ${siteHost} has no business entity in its JSON-LD: the NAP comparison has nothing to read on the site side`);
    } catch (e) { console.log(`\n  ⚠️  could not read https://${siteHost}/: ${e.message}`); }
  }
  const ICON = { ok: "✅", warn: "⚠️ ", bad: "❌" };
  console.log(`\n${p.googleMapsUri || ""}\n  ${p.rating ?? "-"}★ (${p.userRatingCount || 0} reviews) · ${facts.category || "no category"} · ${p.formattedAddress || "address hidden (service area)"}`);
  console.log("\n## Profile");
  profileGaps(facts, siteHost || "").forEach(g => console.log(`  ${ICON[g.level]} ${g.message}`));
  console.log("  ·  photos and reviews are what the API returns (at most 10 photos, 5 reviews chosen by relevance), not the full profile");
  console.log("\n## NAP: site JSON-LD vs profile");
  compareNap(site, profile).forEach(x => console.log(`  ${x.match === true ? "✅" : x.match === false ? "❌" : "⚠️ "} ${x.field}: site "${x.site ?? "—"}" · profile "${x.profile ?? "—"}"${x.note ? ` (${x.note})` : ""}`));
  if (opt("out")) writeFileSync(opt("out"), JSON.stringify({ site, profile, facts, spentUsd: spent }, null, 2));
  return;
}

if (gbp) await runGbp();
else {

const braveQ = [name, `${name} ${city}`, `${service} ${city}`, `${best} ${service} ${city}`, `site:instagram.com ${service} ${city}`];
if (extra) braveQ.push(`${extra} ${city}`);
if (handle) braveQ.push(`site:instagram.com ${handle}`);
if (domain) braveQ.push(domain);
if (a.includes("--dry-run")) {
  console.log(`dry run, no API calls (${country}, ${braveLang})`);
  braveQ.forEach(q => console.log(`  [search] ${q}`));
  [`${service} ${city}`, ...(extra ? [`${extra} ${city}`] : []), `${name} ${city}`].forEach(q => console.log(`  [map] ${q}`));
  process.exit(0);
}
if (!env.BRAVE_API_KEY) console.log("BRAVE_API_KEY missing: Brave skipped");
else for (const q of braveQ) {
  charge(0.005);
  const r = await fetch(`https://api.search.brave.com/res/v1/web/search?q=${encodeURIComponent(q)}&country=${country}&search_lang=${braveLang}&count=10`, { headers: { "X-Subscription-Token": env.BRAVE_API_KEY, accept: "application/json" } });
  out.brave[q] = r.ok ? ((await r.json()).web?.results || []).map((x, i) => ({ pos: i + 1, url: x.url, title: x.title })) : { error: r.status };
  await new Promise(s => setTimeout(s, 1100)); // free plan: 1 request/second
}

const placesQ = [`${service} ${city}`, ...(extra ? [`${extra} ${city}`] : []), `${name} ${city}`];
if (a.includes("--no-places") || !env.GOOGLE_PLACES_API_KEY) console.log("Places skipped");
else for (const q of placesQ) {
  charge(0.035);
  const r = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: { "x-goog-api-key": env.GOOGLE_PLACES_API_KEY, "x-goog-fieldmask": "places.displayName,places.rating,places.userRatingCount,places.websiteUri,places.primaryTypeDisplayName", "content-type": "application/json" },
    body: JSON.stringify({ textQuery: q, languageCode: lang, regionCode: country, pageSize: 20 }),
  });
  out.places[q] = r.ok ? ((await r.json()).places || []).map((p, i) => ({ pos: i + 1, name: p.displayName?.text, rating: p.rating, reviews: p.userRatingCount || 0, type: p.primaryTypeDisplayName?.text, site: p.websiteUri })) : { error: r.status, msg: (await r.text()).slice(0, 200) };
}

out.spentUsd = spent;
if (opt("out")) writeFileSync(opt("out"), JSON.stringify(out, null, 2));
console.log(`# Presence: ${name} (${service}, ${city}, ${country}) · estimated spend US$ ${spent.toFixed(3)} (cap ${CAP})`);
for (const [q, rs] of Object.entries(out.brave)) {
  console.log(`\n[search] ${q}`);
  if (rs.error) { console.log(`  error ${rs.error}`); continue; }
  const own = domain && rs.find(x => x.url.includes(domain));
  rs.forEach(x => console.log(`  ${x.pos}. ${x.url.replace(/^https?:\/\//, "").slice(0, 95)}${isClient(x.url + " " + x.title) || (domain && x.url.includes(domain)) ? "   <== client" : ""}`));
  if (q === domain && !own) console.log(`  ⚠️ ${domain} not found: probably not indexed by this engine yet (submit to Bing Webmaster Tools / IndexNow)`);
}
for (const [q, rs] of Object.entries(out.places)) {
  console.log(`\n[map] ${q}`);
  if (rs.error) { console.log(`  error ${rs.error} ${rs.msg}`); continue; }
  rs.forEach(x => console.log(`  ${x.pos}. ${x.name} · ${x.rating ?? "-"}★ (${x.reviews}) · ${x.type ?? ""}${isClient(x.name) ? "   <== client" : ""}`));
  const revs = rs.slice(0, 10).map(x => x.reviews).sort((m, n) => m - n);
  if (revs.length) console.log(`  · top-10 review counts: median ${revs[Math.floor(revs.length / 2)]}, max ${revs[revs.length - 1]}${rs.some(x => isClient(x.name)) ? "" : "  · client NOT on the map"}`);
}

}