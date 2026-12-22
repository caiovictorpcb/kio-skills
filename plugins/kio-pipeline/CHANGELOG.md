# Changelog

## 1.1.0 — 2026-12-22

- Os hooks cobrem também a ferramenta PowerShell. Antes, no Windows, um comando perigoso bloqueado no Bash passava por ela.
- O hook de operações destrutivas lê o comando palavra por palavra: pega opções em qualquer ordem, abreviadas ou entre aspas, além de `git clean -f`, `git push --force` e `git restore .`. Libera `--force-with-lease` e restaurar um arquivo só.
- `/pipe-init --upgrade` atualiza os scripts dos hooks e o alcance no PowerShell em projetos já ativados.
- Os hooks são chamados por `$CLAUDE_PROJECT_DIR`: antes, falhavam depois de um `cd` para uma subpasta e bloqueavam todo comando.
- `/write-a-prd` pede só as histórias de usuário que mudam uma decisão, em vez de uma lista longa.
- Agente `reviewer` com `name` no cabeçalho, para carregar também quando copiado para fora do plugin.

## 1.0.0 — 2026-12-08

Primeira versão pública.

- Fluxo completo do começo ao PR: `/grill` → `/write-a-prd` → `/prd-to-plan` → `/pipe-init` → `/pipe-resume` → `/pipe-open-pr`, mais `/pipe-status`.
- 6 hooks de segurança por projeto, com mensagens em português: `.env` e segredos, credenciais no código, migrations, código de autenticação, APIs de produção e operações destrutivas.
- Guardrail determinístico no pre-commit e no CI, com o typecheck/lint/testes do próprio projeto, e scanner de checagens enfraquecidas.
- `.gitattributes` que mantém os scripts dos hooks do git com LF, para funcionarem no Windows.
- Agente `reviewer` para uma revisão adversária opcional do diff inteiro antes do PR.
- `dev-profile.example.md` opcional para definir quando o agente para e pergunta.
- grill, grilling e domain-modeling traduzidas e adaptadas de mattpocock/skills.
