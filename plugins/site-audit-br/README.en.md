> **Prefere ler em português? [Clique aqui](README.md).**

# site-audit-br

A Claude Code plugin that audits the website and digital presence of a **Brazilian local business** (a psychologist, a wedding planner, a clinic, any service sold on trust and referral): SEO, GEO (readiness for AI answers in ChatGPT, Gemini, Perplexity and Google's AI Mode), performance and the Google Business Profile. It writes a prioritized backlog in the project, applies the on-site fixes after you approve them, and measures before/after.

It is written for the developer or freelancer who builds the client's site. The instructions are in Portuguese, because the market is Brazilian.

![Your site on Google and AI search: what it checks (the site, Google, AI search, Business Profile) and how it works (measure, prioritize, fix after your approval, measure again)](assets/fluxo-en.png)

## What it checks

- **`audit.mjs`** (Node 18+, no dependencies, read-only):
  - every page in the sitemap (up to 20 by default): title, description, canonical, content visible without JavaScript, hreflang, Open Graph, JSON-LD entities and `sameAs`;
  - across pages: duplicate titles and descriptions, phone numbers that differ between pages, sitemap URLs that redirect or fail;
  - robots.txt per crawler, separating AI *search* bots (OAI-SearchBot, Claude-SearchBot, PerplexityBot…) from *training* bots, and CDN/firewall blocks on AI bots;
  - snippet limits that hide a page from AI Overviews, icons, render-blocking CSS/JS, web fonts that shift the layout, image weight, analytics and LGPD signals;
  - PageSpeed (mobile + desktop) and real-user Core Web Vitals (CrUX).
  - `--json` saves the report; `audit.mjs diff before.json after.json` prints what was fixed, what is new and how the scores moved.
- **`presence.mjs`** (optional, paid, with a cost cap and `--dry-run`):
  - `--gbp`: reads the client's Google Business Profile (category, phone, website, hours, photos, review recency) and compares name, phone and city with the site's JSON-LD, Brazilian formats included (+55, area code, the 9th digit).
  - without `--gbp`: real Brave search results for the name, the category, Instagram and the domain, plus who ranks on the Google map and with how many reviews.
- **An off-site checklist** for Brazil: Search Console, Bing + IndexNow, Business Profile, reviews, niche directories (Casamentos.com.br, Doctoralia…), Instagram as a search surface, NAP consistency, LGPD and accessibility law.
- **Sites on WordPress or Wix**: the fixes come as settings steps instead of code.

## Install

In Claude Code:

```
/plugin marketplace add caiovictorpcb/kio-skills
/plugin install site-audit-br@kio-skills
```

Then ask "audita o site do cliente" in a project, or type `/site-audit-br:site-audit-br`.

## Keys (optional)

| Key | For | Cost |
|---|---|---|
| `PAGESPEED_API_KEY` | PageSpeed + CrUX. Google Cloud → enable *PageSpeed Insights API* and *Chrome UX Report API* → Credentials → API key | free |
| `GOOGLE_PLACES_API_KEY` | Business Profile check and map results | ≈ US$ 0.04 per profile check; Google's free monthly usage usually covers it |
| `BRAVE_API_KEY` | search results in the presence check | monthly free credit, then ≈ US$ 0.005/query |

Without keys the skill still runs the site audit and turns the paid checks into manual steps. Every paid call shows an estimate first and stops at `COST_CAP_USD`.

## Development

```
node --test skills/site-audit-br/scripts/lib/*.test.mjs
```

No dependencies. The tests cover the parts that are easy to get wrong: robots.txt rules, sitemap reading, cross-page checks, before/after diffs and Brazilian phone/name/city matching.

## Author

Built by [Caio Victor](https://caiovictor.com.br/en).

MIT license.
