# Changelog

## 1.1.1 — 2026-12-22

- `/.env` e `/.git/config`: se a requisição falhar, o relatório avisa que não conseguiu checar, em vez de dizer que está tudo certo. Também reconhece `.env` com `export` ou chaves em minúsculas.
- Proteção contra iframe: `frame-ancestors *` ou `https:` agora gera aviso.

## 1.1.0 — 2026-12-14

- Seção **Security** no `audit.mjs`: HSTS, `X-Content-Type-Options`, proteção contra iframe (X-Frame-Options ou CSP `frame-ancestors`), CSP, `Referrer-Policy`, versão do servidor anunciada, e `/.env` e `/.git/config` servidos em público.
- `jsonld.uploadDate`: avisa `uploadDate` só com a data (o Search Console marca como inválido).

## 1.0.0 — 2026-12-01

First public release.

- Audits every page in the sitemap (up to 20 by default) plus cross-page checks: duplicate titles/descriptions, phone drift, sitemap URLs that redirect or fail.
- Structured JSON report (`--json`) and `audit.mjs diff` for before/after.
- robots.txt parsed per crawler (AI search vs training bots), CDN/WAF blocks on AI bots, snippet limits, `sameAs`, font-swap layout shift, PageSpeed + CrUX field data.
- Google Business Profile check with automatic NAP comparison in Brazilian formats (`presence.mjs --gbp`).
- Instructions in Portuguese, Brazil-specific directories, LGPD and LBI; settings steps for WordPress and Wix sites.
- Safe on hostile sites: requests the site points to (sitemaps, images, hreflang, redirects) never reach private, loopback or cloud-metadata addresses; only the hosts you name may be local. Site text reaches the report on one line, cleaned and capped, and the skill treats it as data, never as instructions.

Next: automated AI answer check (Gemini, optionally OpenAI and Perplexity), a client report, Search Console data.
