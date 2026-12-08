# Changelog

## 1.0.0 — 2026-12-08

Primeira versão pública.

- Fluxo completo do começo ao PR: `/grill` → `/write-a-prd` → `/prd-to-plan` → `/pipe-init` → `/pipe-resume` → `/pipe-open-pr`, mais `/pipe-status`.
- 6 hooks de segurança por projeto, com mensagens em português: `.env` e segredos, credenciais no código, migrations, código de autenticação, APIs de produção e operações destrutivas.
- Guardrail determinístico no pre-commit e no CI, com o typecheck/lint/testes do próprio projeto, e scanner de checagens enfraquecidas.
- `.gitattributes` que mantém os scripts dos hooks do git com LF, para funcionarem no Windows.
- Agente `reviewer` para uma revisão adversária opcional do diff inteiro antes do PR.
- `dev-profile.example.md` opcional para definir quando o agente para e pergunta.
- grill, grilling e domain-modeling traduzidas e adaptadas de mattpocock/skills.
