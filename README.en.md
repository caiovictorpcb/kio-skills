> **Prefere ler em português? [Clique aqui](README.md).**

# kio-skills

Claude Code plugins for any developer who wants to build with AI. Each plugin is separate, so you install only the ones you want. Skill instructions are in Portuguese, for a Brazilian audience.

## Plugins

### [kio-pipeline](plugins/kio-pipeline/)

You describe an idea and the AI interviews you, writes the plan, builds it in small tested phases and opens a PR for you to review. Safety locks stop it from leaking passwords or deleting what it shouldn't.

<a href="plugins/kio-pipeline/"><img src="plugins/kio-pipeline/assets/fluxo-en.png" alt="kio-pipeline: from idea to merge, with AI" width="480"></a>

[See the plugin →](plugins/kio-pipeline/)

### [site-audit-br](plugins/site-audit-br/)

Checks whether a local business site shows up well on Google and in ChatGPT, Claude and Gemini answers. Shows what to fix first, fixes it after your approval and measures the before and after.

<a href="plugins/site-audit-br/"><img src="plugins/site-audit-br/assets/fluxo-en.png" alt="site-audit-br: your site on Google and AI search" width="480"></a>

[See the plugin →](plugins/site-audit-br/)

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
