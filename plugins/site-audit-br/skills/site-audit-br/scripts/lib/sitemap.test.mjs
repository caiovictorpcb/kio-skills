import { test } from "node:test";
import assert from "node:assert/strict";
import { parseSitemap, pagesFromSitemap } from "./sitemap.mjs";
import { crossPageFindings } from "./cross.mjs";

const urlset = locs => `<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${locs.map(l => `<url><loc>${l}</loc><image:image><image:loc>${l}foto.jpg</image:loc></image:image></url>`).join("")}</urlset>`;

test("parses a urlset, ignoring image locs", () => {
  assert.deepEqual(parseSitemap(urlset(["https://a.com.br/", "https://a.com.br/sobre"])), { kind: "urlset", locs: ["https://a.com.br/", "https://a.com.br/sobre"] });
});

test("parses a sitemap index and rejects junk", () => {
  assert.equal(parseSitemap("<sitemapindex><sitemap><loc>https://a.com.br/s1.xml</loc></sitemap></sitemapindex>").kind, "index");
  assert.equal(parseSitemap("<html>404</html>").kind, "invalid");
});

test("page list: home first, same host only, deduped, capped", async () => {
  const xml = urlset(["https://a.com.br/", "https://a.com.br/sobre", "https://a.com.br/sobre/", "https://outro.com/x", "https://a.com.br/servicos", "https://a.com.br/contato"]);
  const r = await pagesFromSitemap(xml, { home: "https://a.com.br/", cap: 3 });
  assert.deepEqual(r.pages, ["https://a.com.br/", "https://a.com.br/sobre", "https://a.com.br/servicos"]);
  assert.equal(r.total, 4);
  assert.equal(r.truncated, true);
});

test("page list follows a sitemap index", async () => {
  const index = "<sitemapindex><sitemap><loc>https://a.com.br/s1.xml</loc></sitemap><sitemap><loc>https://a.com.br/s2.xml</loc></sitemap></sitemapindex>";
  const children = { "https://a.com.br/s1.xml": urlset(["https://a.com.br/a"]), "https://a.com.br/s2.xml": urlset(["https://a.com.br/b"]) };
  const r = await pagesFromSitemap(index, { home: "https://a.com.br/", cap: 20, fetchXml: async u => children[u] });
  assert.deepEqual(r.pages, ["https://a.com.br/", "https://a.com.br/a", "https://a.com.br/b"]);
});

test("no sitemap: only the home page", async () => {
  assert.deepEqual((await pagesFromSitemap("", { home: "https://a.com.br/", cap: 20 })).pages, ["https://a.com.br/"]);
});

test("cross-page: duplicate titles and descriptions flagged once with every URL", () => {
  const facts = {
    "https://a.com.br/": { title: "Ana Psicóloga", description: "Igual" },
    "https://a.com.br/sobre": { title: "Ana Psicóloga", description: "Igual" },
    "https://a.com.br/contato": { title: "Contato · Ana", description: "Outra" },
  };
  const f = crossPageFindings(facts, "https://a.com.br");
  const dup = f.filter(x => x.id === "dup.title");
  assert.equal(dup.length, 1);
  assert.equal(dup[0].level, "warn");
  assert.deepEqual(dup[0].data.urls, ["https://a.com.br/", "https://a.com.br/sobre"]);
  assert.equal(f.find(x => x.id === "dup.description").level, "warn");
});

test("cross-page: distinct titles pass; different phones in schema across pages are a NAP warning", () => {
  const ld = tel => [{ "@graph": [{ "@type": "LocalBusiness", telephone: tel }] }];
  const facts = { "https://a.com.br/": { title: "A", description: "x", jsonld: ld("+55 86 99999-0000") }, "https://a.com.br/b": { title: "B", description: "y", jsonld: ld("+55 86 98888-1111") } };
  const f = crossPageFindings(facts, "https://a.com.br");
  assert.equal(f.find(x => x.id === "dup.title").level, "ok");
  assert.equal(f.find(x => x.id === "nap.phone-pages").level, "warn");
});

test("cross-page: pages that redirect or fail are reported", () => {
  const f = crossPageFindings({ "https://a.com.br/": { title: "A" } }, "https://a.com.br", [{ url: "https://a.com.br/velha", status: 301, final: "https://a.com.br/nova" }, { url: "https://a.com.br/sumiu", status: 404 }]);
  assert.equal(f.find(x => x.id === "sitemap.page:https://a.com.br/velha").level, "warn");
  assert.equal(f.find(x => x.id === "sitemap.page:https://a.com.br/sumiu").level, "bad");
});

test("cross-page: no descriptions anywhere is not reported as unique", () => {
  const f = crossPageFindings({ "https://a.com.br/": { title: "A" }, "https://a.com.br/b": { title: "B" } }, "https://a.com.br");
  assert.equal(f.find(x => x.id === "dup.description"), undefined);
});
