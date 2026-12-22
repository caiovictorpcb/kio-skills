---
name: pipe-init
description: Ativa o pipeline de desenvolvimento com IA no projeto atual, ou atualiza uma ativação antiga com --upgrade. Cria o .claude/settings.json do projeto com 6 hooks de segurança, instala um guardrail determinístico (hook de pre-commit + job de CI rodando typecheck/lint/testes), cria o pipeline-state.md, acrescenta uma seção de pipeline ao CLAUDE.md ou AGENTS.md do projeto e, se o usuário quiser, um workflow de revisão por IA. Use quando o usuário quiser começar a usar o build por fases num projeto, ou disser "ativa o pipeline", "inicia o pipeline", "init pipeline" ou "configura o pipeline neste projeto".
---

# Ativar o pipeline

Ativa o pipeline de desenvolvimento com IA no projeto atual. Roda uma vez por projeto.

**Pasta da skill:** nos passos abaixo, `<skill>` é a pasta onde está este `SKILL.md` (o Claude Code informa essa pasta ao carregar a skill). Os hooks ficam em `<skill>/hooks/` e os templates em `<skill>/templates/`. Leia e copie os arquivos sempre a partir dessa pasta, seja qual for o lugar onde a skill foi instalada.

---

## Modo de atualização (`--upgrade`)

Para um projeto ativado por uma versão mais antiga desta skill. Rode só estes passos e depois faça o relatório:

1. **Seção do pipeline.** No `CLAUDE.md` ou `AGENTS.md`, ache o título `## Pipeline` e substitua tudo dele até o próximo título `## ` (ou o fim do arquivo) pelo `templates/CLAUDE-section.md` atual. Preencha `{{CHECK_CMD}}` com o comando da linha `Guardrail:` da seção antiga; se não houver, decida como no Passo 6. Antes de substituir, compare a seção antiga com o template de onde ela veio: se ela tiver edições à mão (linhas que nenhuma versão do template tinha), mostre-as e pergunte se devem ser mantidas.
2. **Estado.** Se o `pipeline-state.md` não tiver a chave `friction`, acrescente `"friction": []`. Não mexa nos outros campos.
3. **Guardrail.** Se faltar `.githooks/pre-commit` ou `.github/workflows/checks.yml`, instale como no Passo 6.
4. **Scanner.** Se `.githooks/weakened-checks.sh` não existir ou for diferente do template, copie como no Passo 6.
5. **Fim de linha.** Se faltarem as regras de `templates/gitattributes` no `.gitattributes`, aplique como no Passo 6.
6. **Caminho dos hooks.** Se algum comando em `.claude/settings.json` chama `.claude/hooks/` sem `$CLAUDE_PROJECT_DIR`, troque pelo formato do `templates/settings.json` (`python3 "$CLAUDE_PROJECT_DIR/.claude/hooks/<arquivo>.py"`). Com caminho relativo, todos os hooks falham depois de um `cd` para uma subpasta e bloqueiam todo comando.
7. **Scripts dos hooks.** Copie os 6 arquivos de `<skill>/hooks/` por cima dos de `.claude/hooks/`. Antes, compare: se um deles tiver edições à mão (linhas que nenhuma versão da skill tinha), mostre-as e pergunte se devem ser mantidas.
8. **PowerShell.** Se o `matcher` dos comandos em `.claude/settings.json` for só `Bash`, troque por `Bash|PowerShell`. Sem isso, no Windows, o mesmo comando perigoso passa pela ferramenta PowerShell.

Não mude mais nada. Rodar uma segunda vez não pode gerar diff: confira com `git status --short` e diga o resultado no relatório.

## Passos

### 1. Conferir a pasta

Confirme que a pasta atual é a raiz do projeto (não uma subpasta). Se parecer uma subpasta, peça confirmação ao usuário antes de seguir.

### 2. Criar `.claude/hooks/` e copiar os hooks

> **Só no Claude Code.** Pule este passo em outro runtime (Cursor, Codex, Gemini CLI etc.) e registre o passo pulado no relatório.

Crie `.claude/hooks/` se não existir. Copie os 6 scripts de hook da pasta de hooks da skill para o projeto:

Origem: `<skill>/hooks/`
Destino: `.claude/hooks/`

Arquivos:
- `check-env-write.py`
- `check-hardcoded-secrets.py`
- `check-migrations.py`
- `check-auth-code.py`
- `check-production-api.py`
- `check-destructive-ops.py`

### 3. Escrever `.claude/settings.json`

> **Só no Claude Code.** Pule este passo em outro runtime.

Se `.claude/settings.json` já existir, junte a chave `hooks` a ele (sem sobrescrever as outras chaves). Se não existir, copie de:

`<skill>/templates/settings.json`

Os comandos chamam os hooks por `$CLAUDE_PROJECT_DIR`, não por caminho relativo: assim eles continuam funcionando quando o shell está numa subpasta.

**Importante:** os comandos dos hooks usam `python3`. Confira se `python3` existe no ambiente do projeto. Se só existir `python`, troque `python3` por `python` nos comandos.

### 4. Criar o `pipeline-state.md`

Se o `pipeline-state.md` ainda não existir na raiz do projeto, copie de:

`<skill>/templates/pipeline-state.md`

Se já existir, não mexa.

### 5. Atualizar o arquivo de contexto do projeto

Acrescente a seção do pipeline ao arquivo de contexto do projeto. Confira nesta ordem:

1. Se existir `CLAUDE.md` na raiz → acrescente nele (Claude Code)
2. Se existir `AGENTS.md` na raiz → acrescente nele (outros runtimes)
3. Se nenhum existir → crie `CLAUDE.md` (padrão do Claude Code) ou `AGENTS.md` (outros runtimes; pergunte ao usuário qual criar)

Veja se o arquivo já tem uma seção `## Pipeline`. Se tiver, pule. Se não tiver, acrescente o conteúdo de:

`<skill>/templates/CLAUDE-section.md`

Troque `{{CHECK_CMD}}` pelo comando do guardrail do Passo 6 (decida-o antes).

Se o projeto tiver um `CONTEXT.md` mas não um `GLOSSARY.md`, avise que as skills de domínio leem o `GLOSSARY.md` e sugira `git mv CONTEXT.md GLOSSARY.md`. Se existir um glossário e o arquivo de contexto não o citar, acrescente uma linha apontando para ele.

### 6. Instalar o guardrail determinístico

O guardrail é o comando de checagem do próprio projeto, rodado a cada commit e no CI. Ele é determinístico: sem IA, sem tokens.

**Achar o comando de checagem.** Leia o manifesto de build (scripts do `package.json`, `pyproject.toml`, `Makefile` etc.) procurando comandos de typecheck, lint e testes unitários. Encadeie os que existirem, do mais barato para o mais caro, ex.: `pnpm typecheck && pnpm lint && pnpm test`. Use o gerenciador de pacotes que o lockfile indica. Deixe de fora testes e2e/de navegador (lentos demais para um pre-commit). Rode o comando uma vez agora: se ele falhar com a árvore limpa, mostre a saída ao usuário e pergunte se é para corrigir antes ou instalar mesmo assim.

Se o projeto **não** tiver nenhum comando de typecheck, lint ou teste, pare e escale: `ESCALATION: new-infrastructure | Não existe nenhum comando de checagem. Criar scripts de lint/typecheck/teste antes de ativar? | <manifesto encontrado>`. Um repo sem guardrail é exatamente a falha que este passo existe para fechar.

**Hook de pre-commit.** Copie `<skill>/templates/pre-commit` para `.githooks/pre-commit`, troque `{{CHECK_CMD}}` e adicione ao git com `git add .githooks/pre-commit && git update-index --chmod=+x .githooks/pre-commit`, para o bit de execução ir no commit (o Windows não marca). Ative com `git config core.hooksPath .githooks`. Em projetos Node, acrescente também um script `prepare` ao `package.json`, para todo clone novo ativar o hook ao instalar: `"prepare": "git config core.hooksPath .githooks"` (se `prepare` já existir, encadeie com `&&`). Sem dependência nova (sem husky). Se `core.hooksPath` já apontar para outra pasta, pare e pergunte.

**Fim de linha.** Os scripts em `.githooks/` rodam com `sh`, que quebra se o arquivo tiver fim de linha CRLF (o padrão do git no Windows). Se `.gitattributes` não existir, copie `<skill>/templates/gitattributes` para `.gitattributes`. Se existir, acrescente as linhas do template que faltarem. Adicione-o ao git junto com os hooks.

**Scanner de checagens enfraquecidas.** Copie `<skill>/templates/weakened-checks.sh` para `.githooks/weakened-checks.sh` e adicione do mesmo jeito (`git update-index --chmod=+x`). Ele não é um hook do git: o `/pipe-open-pr` o roda para listar os skips, focos, escapes de tipo e supressões de lint que a branch acrescentou.

**Job de CI.** Se `.github/workflows/checks.yml` já existir, não mexa. Senão, copie `<skill>/templates/checks.yml` para `.github/workflows/checks.yml` e preencha:
- `{{DEFAULT_BRANCH}}`: de `git symbolic-ref refs/remotes/origin/HEAD` (se falhar, `main`)
- `{{CHECK_CMD}}`: o comando do guardrail
- `{{INSTALL_CMD}}`: a instalação pelo lockfile (`pnpm install --frozen-lockfile`, `npm ci`, `uv sync`, ...)
- `{{SETUP_STEPS}}`: os passos de preparação do ambiente, com 6 espaços de recuo. Exemplo para Node + pnpm:

```yaml
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version-file: package.json
          cache: pnpm
```

Use `node-version: 22` no lugar de `node-version-file` se o `package.json` não tiver `engines.node`. Se alguma checagem precisar de variáveis de ambiente (tipos gerados, URL do banco), liste-as para o usuário como secrets do repositório a criar; não escreva valores no arquivo.

### 7. Opcional: workflow de revisão por IA

A revisão por IA gasta tokens a cada PR, então é opcional por projeto. Pergunte: "Adicionar o workflow de revisão de código por IA (`claude-review.yml`)? Gasta tokens da API a cada PR. Padrão: não." Se não, vá para o Passo 8.

Se `.github/workflows/claude-review.yml` já existir, não mexa e vá para o Passo 8.

Senão, leia o projeto para montar um bloco **Contexto do projeto** para o prompt da revisão:

**O que ler:**
- `CLAUDE.md` ou `AGENTS.md` (raiz) — stack, caminhos sensíveis, decisões importantes
- `GLOSSARY.md` (ou o antigo `CONTEXT.md`), se existir — glossário do domínio, termos de controle de acesso
- Qualquer documento de arquitetura citado no CLAUDE.md/AGENTS.md
- `package.json` ou `pyproject.toml`/`requirements.txt` — confirmar o framework principal e as dependências importantes
- Procure arquivos de autenticação: `auth.ts`, `middleware.ts`, `auth.py`, arquivos em `middleware/`, qualquer arquivo com `jwt`, `session` ou `token` no nome

**O que extrair para o bloco Contexto do projeto:**
1. **Stack** — linguagem(ns), frameworks, serviços principais (banco, fila, APIs externas)
2. **Fluxo de identidade/autenticação** — como o usuário é identificado (headers, tokens, cookies), qual é a porta de entrada, como a identidade vira um registro no banco
3. **Autenticação interna** — segredos compartilhados ou headers internos usados entre serviços; aponte se faltarem ou se der para contornar
4. **Controle de acesso** — as funções ou middlewares principais que liberam acesso a recursos; diga o que significaria contorná-los
5. **Caminhos sensíveis** — configuração de autenticação, middleware, uso de chaves de API, tudo que deveria mudar raramente
6. **Padrões de chave de API** — padrões (estilo regex) de segredos que nunca podem ir para o código (ex.: `sk-ant-*`, `AIza*`)
7. **Limitações conhecidas** — decisões de design intencionais que parecem bug mas não são (evita falsos positivos)

**Escrever o workflow:**

Crie `.github/workflows/` se não existir. Escreva `.github/workflows/claude-review.yml` a partir do template:

`<skill>/templates/claude-review.yml`

Acrescente o bloco Contexto do projeto depois da linha `Zero achados é um resultado válido.`, separado por `---`. Escreva no mesmo tom do prompt base: específico e verificável, nada vago.

Depois, diga ao desenvolvedor:
> Adicione `ANTHROPIC_API_KEY` como secret do repositório: GitHub → Settings do repo → Secrets and variables → Actions → New repository secret.

### 8. Conferir

Depois de escrever todos os arquivos, confira:
- `pipeline-state.md` existe na raiz do projeto
- O arquivo de contexto (`CLAUDE.md` ou `AGENTS.md`) tem uma seção `## Pipeline` com o comando real do guardrail (sem `{{CHECK_CMD}}` sobrando)
- `.githooks/pre-commit` existe e `git config core.hooksPath` mostra `.githooks`
- `.gitattributes` tem as regras de `templates/gitattributes` (LF em `.githooks/*` e `*.sh`)
- `.githooks/weakened-checks.sh` existe e `sh .githooks/weakened-checks.sh` sai com 0 ou 1 (não 2)
- `.github/workflows/checks.yml` existe sem nenhum `{{DEFAULT_BRANCH}}`, `{{SETUP_STEPS}}`, `{{INSTALL_CMD}}` ou `{{CHECK_CMD}}` sobrando (as expressões `${{ ... }}` do próprio GitHub são esperadas)
- *(só se o usuário quis)* `.github/workflows/claude-review.yml` existe
- *(só no Claude Code)* `.claude/hooks/` tem os 6 arquivos `.py`
- *(só no Claude Code)* `.claude/settings.json` tem a chave `hooks` com entradas `PreToolUse`

Relate o que foi criado, o que foi pulado (já existia) e confirme que o pipeline está ativo.

---

## Compatibilidade com runtimes

| Recurso | Claude Code | Codex CLI | Cursor | Gemini CLI | Outros |
|---|---|---|---|---|---|
| Skills (SKILL.md) | ✅ | ✅ | ✅ | ✅ | ✅ (padrão Agent Skills) |
| `pipeline-state.md` | ✅ | ✅ | ✅ | ✅ | ✅ |
| Seção no `AGENTS.md` | via CLAUDE.md | ✅ | ✅ | ✅ | ✅ |
| `.claude/hooks/` | ✅ | ❌ | ❌ | ❌ | ❌ |
| Agente `reviewer` (revisão do PR) | ✅ | parcial | ❌ | ❌ | ❌ |
| Guardrail (pre-commit + `checks.yml`) | ✅ | ✅ | ✅ | ✅ | ✅ |
| Revisão por IA no GitHub Actions (opcional) | ✅ | ✅ | ✅ | ✅ | ✅ |

Fora do Claude Code, os Passos 2 e 3 são pulados. As seis regras de segurança continuam valendo: aplique-as com hooks de pre-commit do git (veja a pasta `hooks/` para a lógica, que é Python puro sem dependência do Claude Code).

## Limitações conhecidas

As regras 3 a 5 (migrations, código de autenticação, APIs de produção) usam padrões de caminho e de conteúdo e podem dar falso positivo. Teste-as com os padrões do seu projeto depois de ativar e ajuste os scripts em `.claude/hooks/` se precisar. A regra 1 (arquivos .env) e a regra 6 (operações destrutivas) são confiáveis desde o início.

Os scripts de hook precisam de Python 3. Se o projeto usa um ambiente virtual, os hooks rodam no Python do sistema: garanta que `python3` funcione no shell do projeto.
