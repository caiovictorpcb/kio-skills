import { test } from "node:test";
import assert from "node:assert/strict";
import { checkPage } from "./page.mjs";

// Fake network: every asset exists and is small, unless listed.
const fakeNet = (sizes = {}, bodies = {}) => ({
  get: async u => ({ status: 200, url: String(u), headers: new Headers(), body: bodies[String(u)] ?? "", ms: 0 }),
  size: async u => ({ status: 200, bytes: sizes[String(u)] ?? 1000 }),
});
const level = (findings, id) => findings.find(f => f.id === id)?.level;

const GOOD = `<!doctype html><html lang="pt-BR"><head>
<title>Ana Souza · Psicóloga em Teresina</title>
<meta name="description" content="Psicóloga em Teresina-PI com atendimento presencial e online. Agende sua primeira conversa pelo WhatsApp.">
<link rel="canonical" href="https://ana.com.br/">
<meta name="viewport" content="width=device-width">
<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"WebSite","name":"Ana"},{"@type":"Psychologist","name":"Ana Souza","telephone":"+55 86 99999-0000","sameAs":["https://instagram.com/anapsi"]}]}</script>
<style>@font-face{font-family:A;font-display:swap;src:url(/a.woff2)}@font-face{font-family:"A Fallback";src:local("Arial");size-adjust:95%;ascent-override:100%}</style>
</head><body><h1>Psicóloga em Teresina</h1><img src="/a.webp" alt="Ana" width="10" height="10">
<a href="https://wa.me/5586999990000">WhatsApp</a><a href="https://instagram.com/anapsi">ig</a></body></html>`;

test("a well-built page passes the core checks", async () => {
  const { findings, facts } = await checkPage({ url: "https://ana.com.br/", html: GOOD, headers: new Headers() }, fakeNet());
  for (const id of ["title", "description", "canonical", "lang", "viewport", "h1", "jsonld", "jsonld.business", "jsonld.sameAs", "font-fallback", "img.alt", "img.dims"]) assert.equal(level(findings, id), "ok", id);
  assert.equal(facts.title, "Ana Souza · Psicóloga em Teresina");
  assert.equal(facts.whatsapp, 1);
  assert.deepEqual(facts.instagram, ["anapsi"]);
  assert.equal(facts.jsonld.length, 1);
});

test("missing basics are errors, ids are unique per page", async () => {
  const { findings } = await checkPage({ url: "https://x.com.br/", html: "<html><head></head><body><img src=a.png></body></html>", headers: new Headers() }, fakeNet());
  for (const id of ["title", "description", "canonical", "lang", "viewport", "jsonld", "img.alt", "og:title"]) assert.equal(level(findings, id), "bad", id);
  assert.equal(level(findings, "img.dims"), "warn");
  assert.equal(new Set(findings.map(f => f.id)).size, findings.length);
});

test("snippet limits hide the page from AI features", async () => {
  const html = GOOD.replace("<head>", '<head><meta name="robots" content="max-snippet:0">');
  assert.equal(level((await checkPage({ url: "https://ana.com.br/", html, headers: new Headers() }, fakeNet())).findings, "snippet"), "bad");
});

test("swap fonts without a metric-matched fallback shift layout", async () => {
  const html = GOOD.replace(/@font-face\{font-family:"A Fallback"[^}]*\}/, "");
  assert.equal(level((await checkPage({ url: "https://ana.com.br/", html, headers: new Headers() }, fakeNet())).findings, "font-fallback"), "warn");
});

test("no sameAs is flagged, a canonical to another page warns", async () => {
  const html = GOOD.replace(',"sameAs":["https://instagram.com/anapsi"]', "").replace('href="https://ana.com.br/"', 'href="https://ana.com.br/outra"');
  const { findings } = await checkPage({ url: "https://ana.com.br/", html, headers: new Headers() }, fakeNet());
  assert.equal(level(findings, "jsonld.sameAs"), "warn");
  assert.equal(level(findings, "canonical"), "warn");
});

test("a heavy image at page open is an LCP risk", async () => {
  const { findings } = await checkPage({ url: "https://ana.com.br/", html: GOOD, headers: new Headers() }, fakeNet({ "https://ana.com.br/a.webp": 300 * 1024 }));
  assert.equal(level(findings, "img.eager-heavy"), "warn");
});
