# Changelog

## 1.0.0 — 2026-12-01

First public release.

- Audits every page in the sitemap (up to 20 by default) plus cross-page checks: duplicate titles/descriptions, phone drift, sitemap URLs that redirect or fail.
- Structured JSON report (`--json`) and `audit.mjs diff` for before/after.
- robots.txt parsed per crawler (AI search vs training bots), CDN/WAF blocks on AI bots, snippet limits, `sameAs`, font-swap layout shift, PageSpeed + CrUX field data.
- Google Business Profile check with automatic NAP comparison in Brazilian formats (`presence.mjs --gbp`).
- Instructions in Portuguese, Brazil-specific directories, LGPD and LBI; settings steps for WordPress and Wix sites.
- Safe on hostile sites: requests the site points to (sitemaps, images, hreflang, redirects) never reach private, loopback or cloud-metadata addresses; only the hosts you name may be local. Site text reaches the report on one line, cleaned and capped, and the skill treats it as data, never as instructions.

Next: automated AI answer check (Gemini, optionally OpenAI and Perplexity), a client report, Search Console data.
