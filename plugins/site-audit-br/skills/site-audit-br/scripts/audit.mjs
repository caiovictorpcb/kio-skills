#!/usr/bin/env node
// Deterministic site audit: SEO basics, structured data, AI crawlers, crawl files, icons, page weight, fonts, PageSpeed, CrUX.
// Usage: node audit.mjs <url> [--psi] [--json <file>] [--max-pages N] [--old <old-url>] [--lang <pt_BR|en|...>]
//        node audit.mjs diff <before.json> <after.json>   (fixed / new / still open, score changes)
//   --psi          also runs PageSpeed Insights (mobile + desktop) and CrUX field data; needs env PAGESPEED_API_KEY
//                  (a Google Cloud key with the PageSpeed Insights API and, for field data, the Chrome UX Report API enabled).
//   --max-pages N  audit up to N pages from the sitemap, home first (default 20).
//   --json <file>  also writes the structured report (findings with stable ids, scores) for later diffs.
//   --old <url>    domain migration check: the old host must 301/308 to the same path on <url>'s host.
//   --lang <id>    language of PageSpeed's insight titles (default en).
// Plain Node 18+ (built-in fetch). No npm dependencies. Read-only: only GET/HEAD requests.
import { readFileSync, writeFileSync } from "node:fs";
import { net } from "./lib/util.mjs";
import { checkPage } from "./lib/page.mjs";
import { checkSite } from "./lib/site.mjs";
import { renderText } from "./lib/report.mjs";
import { pagesFromSitemap } from "./lib/sitemap.mjs";
import { crossPageFindings } from "./lib/cross.mjs";
import { diffReports, renderDiff } from "./lib/diff.mjs";

export const VERSION = "1.0.0";
const USAGE = "usage: node audit.mjs <url> [--psi] [--json <file>] [--max-pages N] [--old <old-url>] [--lang <id>]";
const args = process.argv.slice(2);
const opt = k => (args.includes(`--${k}`) ? args[args.indexOf(`--${k}`) + 1] : undefined);
if (!args[0] || args[0].startsWith("-")) { console.error(USAGE); process.exit(1); }
if (args[0] === "diff") {
  if (!args[2]) { console.error("usage: node audit.mjs diff <before.json> <after.json>"); process.exit(1); }
  const [a, b] = [args[1], args[2]].map(f => JSON.parse(readFileSync(f, "utf8")));
  console.log(renderDiff(diffReports(a, b)));
  process.exit(0);
}

const start = new URL(/^https?:\/\//.test(args[0]) ? args[0] : `https://${args[0]}`);
// Origins the user named may be local (a dev server); everything the site points to must be public (lib/guard.mjs).
net.allow(start);
if (opt("old")) net.allow(/^https?:\/\//.test(opt("old")) ? opt("old") : `https://${opt("old")}`);
const home = await net.get(start);
const homePage = { url: home.url, html: home.body, headers: home.headers };

const site = await checkSite(homePage, net, { psi: args.includes("--psi"), old: opt("old"), lang: opt("lang") });
const first = await checkPage(homePage, net);
const findings = [...site.findings, ...first.findings];
const facts = { [home.url]: first.facts };

// Every other page the sitemap lists, up to --max-pages (default 20).
const cap = Number(opt("max-pages") || 20);
const list = await pagesFromSitemap(site.sitemap.body, { home: home.url, cap, fetchXml: async u => (await net.get(u)).body });
const pages = [home.url], fetched = [];
for (const url of list.pages.slice(1)) {
  const r = await net.get(url).catch(() => ({ status: 0, url }));
  fetched.push({ url, status: r.status, final: r.url });
  if (r.status !== 200 || r.url !== url) continue;
  const p = await checkPage({ url: r.url, html: r.body, headers: r.headers }, net);
  pages.push(r.url); findings.push(...p.findings); facts[r.url] = p.facts;
}
findings.push(...crossPageFindings(facts, new URL(home.url).origin, fetched));
if (list.truncated) findings.push({ id: "pages.cap", section: "Across pages", level: "info", scope: "pages", url: new URL(home.url).origin, message: `audited ${cap} of ${list.total} sitemap pages (raise with --max-pages)` });

const report = {
  tool: "site-audit-br", version: VERSION, date: new Date().toISOString(),
  target: home.url, home: { status: home.status, ms: home.ms, bytes: home.body.length },
  pages, findings, facts, scores: site.scores,
};

console.log(renderText(report));
if (opt("json")) writeFileSync(opt("json"), JSON.stringify(report, null, 2));
