// NAP (name, address/city, phone) of the site's JSON-LD vs the Google Business Profile, Brazilian formats.

const BUSINESS = /LocalBusiness|ProfessionalService|Organization|Psychologist|Physician|Dentist|Attorney|Store|Restaurant|Person/;
const fold = s => (s || "").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const UF = "ac al ap am ba ce df es go ma mt ms mg pa pb pr pe pi rj rn rs ro rr sc sp se to".split(" ");

// DDD + number: 10 digits (landline) or 11 (mobile with the 9th digit). Drops +55 and a leading trunk 0.
export function normPhoneBR(s) {
  let d = (s || "").replace(/\D/g, "");
  if ((d.length === 12 || d.length === 13) && d.startsWith("55")) d = d.slice(2);
  if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  if (d.length === 12 && d.startsWith("0")) d = d.slice(1);
  return d;
}
const normCity = s => fold(s).split(" ").filter((w, i, a) => !(i === a.length - 1 && i > 0 && UF.includes(w))).join(" ");

export function siteNap(jsonld) {
  let found = null;
  const walk = n => {
    if (found || !n || typeof n !== "object") return;
    if (Array.isArray(n)) return n.forEach(walk);
    const types = [].concat(n["@type"] || []).join(" ");
    if (BUSINESS.test(types) && !/Person/.test(types) && (n.telephone || n.address)) { found = n; return; }
    Object.values(n).forEach(walk);
  };
  walk(jsonld);
  if (!found) walk(JSON.parse(JSON.stringify(jsonld).replace(/"Person"/g, '"LocalBusiness"'))); // a freelancer's Person entity
  if (!found) return {};
  const addr = [].concat(found.address || [])[0] || {};
  return Object.fromEntries(Object.entries({ name: found.name, phone: found.telephone, city: addr.addressLocality }).filter(([, v]) => v));
}

// Returns one row per field: { field, site, profile, match: true|false|null, note? }.
export function compareNap(site, profile) {
  const rows = [];
  for (const field of ["name", "phone", "city"]) {
    const a = site[field], b = profile[field];
    if (!a || !b) { rows.push({ field, site: a, profile: b, match: null, note: `missing on the ${!a ? "site" : "profile"}` }); continue; }
    if (field === "phone") {
      const x = normPhoneBR(a), y = normPhoneBR(b);
      const ninth = x.length !== y.length && [x, y].sort((p, q) => p.length - q.length).reduce((s, l) => l.slice(0, 2) + l.slice(3) === s && l[2] === "9");
      rows.push({ field, site: a, profile: b, match: x === y, ...(x === y ? {} : { note: ninth ? "one side is missing the 9th digit" : "different numbers" }) });
    } else if (field === "city") {
      rows.push({ field, site: a, profile: b, match: normCity(a) === normCity(b) });
    } else {
      const x = fold(a), y = fold(b);
      const partial = x !== y && (x.includes(y) || y.includes(x));
      rows.push({ field, site: a, profile: b, match: x === y, ...(x === y ? {} : { note: partial ? "a longer or shorter variant of the same name: use one exact official name everywhere" : "different names" }) });
    }
  }
  return rows;
}

// profile: { website, hours, status, photos, latestReview, category }; domain: the site's host.
export function profileGaps(p, domain, now = new Date()) {
  const out = [];
  const host = h => { try { return new URL(h).hostname.replace(/^www\./, ""); } catch { return ""; } };
  const add = (id, level, message) => out.push({ id, level, message });
  if (p.status && p.status !== "OPERATIONAL") add("gbp.status", "bad", `profile status ${p.status}`);
  if (!p.website) add("gbp.website", "bad", "profile has no website link");
  else if (host(p.website) !== domain.replace(/^www\./, "")) add("gbp.website", "warn", `profile links to ${p.website}, not ${domain}`);
  else add("gbp.website", "ok", "profile links to the site");
  p.hours?.length ? add("gbp.hours", "ok", "opening hours set") : add("gbp.hours", "warn", "no opening hours on the profile");
  p.category ? add("gbp.category", "ok", `category: ${p.category}`) : add("gbp.category", "warn", "no primary category");
  (p.photos || 0) >= 10 ? add("gbp.photos", "ok", "10+ photos") : add("gbp.photos", "warn", `only ${p.photos || 0} photo(s) on the profile`);
  if (!p.latestReview) add("gbp.reviews", "warn", "no reviews on the profile");
  else {
    const days = Math.round((now - new Date(p.latestReview)) / 864e5);
    days > 90 ? add("gbp.reviews", "warn", `latest review seen is ${days} days old: recency weighs more than count, ask a few every month`) : add("gbp.reviews", "ok", `latest review seen ${days} days ago`);
  }
  return out;
}
