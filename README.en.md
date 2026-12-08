> **Prefere ler em português? [Clique aqui](README.md).**

# kio-skills

Claude Code plugins for any developer who wants to build with AI. Each plugin is separate, so you install only the ones you want. Skill instructions are in Portuguese, for a Brazilian audience.

## Plugins

| Plugin | What it does | How it works |
|---|---|---|
| [kio-pipeline](plugins/kio-pipeline/) | AI development workflow, from idea to pull request: an interview about the idea, a PRD with a go/no-go call, a plan in vertical slices, a phased build with done criteria and safety hooks, and the PR. | <a href="plugins/kio-pipeline/"><img src="plugins/kio-pipeline/assets/fluxo-en.png" alt="kio-pipeline: from idea to merge, with AI" width="260"></a> |
| [site-audit-br](plugins/site-audit-br/) | Audits and fixes a local business site: SEO, GEO (AI search), performance and Google Business Profile. Writes a prioritized backlog and measures before/after. | <a href="plugins/site-audit-br/"><img src="plugins/site-audit-br/assets/fluxo-en.png" alt="site-audit-br: your site on Google and AI search" width="260"></a> |

## Install

In Claude Code:

```
/plugin marketplace add caiovictorpcb/kio-skills
/plugin install kio-pipeline@kio-skills
/plugin install site-audit-br@kio-skills
```

Install only the ones you want.

Update later with `/plugin marketplace update kio-skills`.

## Author

Built by [Caio Victor](https://caiovictor.com.br/en).

MIT license.
