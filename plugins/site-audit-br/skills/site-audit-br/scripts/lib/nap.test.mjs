import { test } from "node:test";
import assert from "node:assert/strict";
import { normPhoneBR, compareNap, siteNap, profileGaps } from "./nap.mjs";

const field = (r, f) => r.find(x => x.field === f);

test("Brazilian phones normalize to DDD + number", () => {
  assert.equal(normPhoneBR("(86) 98888-7777"), "86988887777");
  assert.equal(normPhoneBR("+55 86 98888-7777"), "86988887777");
  assert.equal(normPhoneBR("55 (86) 3221-1234"), "8632211234");
  assert.equal(normPhoneBR("086 98888 7777"), "86988887777");
  assert.equal(normPhoneBR("https://wa.me/5586988887777"), "86988887777");
});

test("same phone in different formats matches; missing 9th digit is called out", () => {
  assert.equal(field(compareNap({ phone: "(86) 98888-7777" }, { phone: "+55 86 98888-7777" }), "phone").match, true);
  const r = field(compareNap({ phone: "+55 86 8888-7777" }, { phone: "(86) 98888-7777" }), "phone");
  assert.equal(r.match, false);
  assert.match(r.note, /9th digit/);
});

test("city ignores state suffix, accents and case", () => {
  assert.equal(field(compareNap({ city: "Teresina - PI" }, { city: "Teresina" }), "city").match, true);
  assert.equal(field(compareNap({ city: "São Luís" }, { city: "Sao Luis, MA" }), "city").match, true);
  assert.equal(field(compareNap({ city: "Teresina" }, { city: "Timon" }), "city").match, false);
});

test("names: accents/case equal, a longer variant is partial, different names mismatch", () => {
  assert.equal(field(compareNap({ name: "Clínica Bem-Estar" }, { name: "CLINICA BEM ESTAR" }), "name").match, true);
  const partial = field(compareNap({ name: "Bia Lima" }, { name: "Bia Lima Cerimonial" }), "name");
  assert.equal(partial.match, false);
  assert.match(partial.note, /variant/);
  assert.equal(field(compareNap({ name: "Ana Souza" }, { name: "Clínica Vida" }), "name").match, false);
});

test("a field missing on one side is reported, not compared", () => {
  const r = field(compareNap({ name: "Ana" }, { name: "Ana", phone: "(86) 3221-1234" }), "phone");
  assert.equal(r.match, null);
  assert.match(r.note, /site/);
});

test("site NAP comes from the business entity in JSON-LD", () => {
  const ld = [{ "@context": "https://schema.org", "@graph": [{ "@type": "WebSite", name: "Site" }, { "@type": ["Psychologist", "LocalBusiness"], name: "Ana Souza", telephone: "+55 86 99999-0000", address: { "@type": "PostalAddress", addressLocality: "Teresina", addressRegion: "PI" } }] }];
  assert.deepEqual(siteNap(ld), { name: "Ana Souza", phone: "+55 86 99999-0000", city: "Teresina" });
  assert.deepEqual(siteNap([]), {});
});

test("profile gaps: missing website, hours, other site, closed, stale reviews", () => {
  const now = new Date("2026-12-01");
  const gaps = profileGaps({ website: "https://outro.com.br", hours: null, status: "CLOSED_TEMPORARILY", photos: 2, latestReview: "2026-03-01T00:00:00Z", category: "Psicólogo" }, "ana.com.br", now).filter(g => g.level !== "ok").map(g => g.id);
  assert.deepEqual(gaps.sort(), ["gbp.hours", "gbp.photos", "gbp.reviews", "gbp.status", "gbp.website"].sort());
  assert.deepEqual(profileGaps({ website: "https://www.ana.com.br/?utm_source=gbp", hours: ["seg"], status: "OPERATIONAL", photos: 10, latestReview: "2026-11-20T00:00:00Z", category: "Psicólogo" }, "ana.com.br", now).filter(g => g.level !== "ok"), []);
});
