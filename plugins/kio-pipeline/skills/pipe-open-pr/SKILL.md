---
name: pipe-open-pr
description: Abre um pull request para a branch da feature atual depois que todas as fases do pipeline passaram. Use quando o usuário disser "abre o PR", "pronto para o merge", "cria o PR" ou "open PR" depois de um build do pipeline (não o /ship do Claude Code). Lê o pipeline-state.md, monta um resumo estruturado do PR e roda gh pr create.
---

# Abrir o PR

Abre um pull request para a branch da feature atual. Lê o `pipeline-state.md`, confere se o build terminou, mostra um resumo e abre o PR com um comando `gh`.

## Passos

### 1. Ler e validar o pipeline-state.md

Leia o `pipeline-state.md` na raiz do projeto.

Confira cada entrada de `criteria_status`:
- Se alguma tiver `"result": "FAIL"`, pare. Mostre qual critério falhou e de qual fase. Não siga.
- Se `criteria_status` estiver vazio, pare. Diga que nenhuma fase foi verificada ainda.
- Se `phase_index` < `total_phases`, pare. Diga quantas fases faltam.

Se tudo passar, continue.

### 1a. Achar a branch base

Base = `git symbolic-ref --short refs/remotes/origin/HEAD` sem o prefixo `origin/`; se falhar, a que existir entre `main` e `master`. Todo `<base>` abaixo é esta branch.

### 1b. Rodar o guardrail

Rode o comando do guardrail da seção `## Pipeline` do `CLAUDE.md`/`AGENTS.md` (a linha `Guardrail:`). Se falhar, pare e mostre a saída. Não abra PR com build vermelho. Se o projeto não tiver linha `Guardrail:`, avise que o `/pipe-init` é anterior ao passo do guardrail e sugira rodar de novo o Passo 6 dele.

### 1c. Procurar documentação desatualizada

Liste os documentos que um agente lê neste projeto: arquivos citados no `CLAUDE.md`/`AGENTS.md`, `GLOSSARY.md`, `docs/**/*.md`, `plans/*.md`. Compare com `git diff <base> --stat` e com o plano. Aponte cada documento que a branch deixou errado ou incompleto (um arquivo renomeado que ele ainda cita, uma fase do plano já feita mas marcada como pendente, um schema que ele descreve e as migrations mudaram). Mostre a lista e pergunte se é para corrigir antes de abrir o PR. Lista vazia é um resultado válido.

### 1d. Checagens enfraquecidas

Rode `sh .githooks/weakened-checks.sh <base>`. Cada linha da saída é uma **checagem enfraquecida** que a branch acrescentou (skip/foco de teste, escape de tipo, supressão de lint). Elas não bloqueiam o PR, mas cada uma precisa de um motivo de uma linha no corpo do PR. Para cada uma, rascunhe um motivo a partir do código e das notas de atrito e confirme com o usuário. Se o script não existir (projeto anterior a ele), sugira `/pipe-init --upgrade` e siga sem essa seção.

### 1e. Revisão opcional do PR

Pergunte: "Rodar a revisão do PR? Uma passada só de leitura, com Opus, sobre o diff inteiro (só julgamentos que nenhuma checagem automática faz; gasta tokens do Opus). Padrão: não." Se sim, chame o agente `reviewer` uma vez (se ele vier de um plugin, use o nome com o prefixo, ex.: `kio-pipeline:reviewer`), passando o arquivo do plano, `git diff <base>...HEAD`, o `pipeline-state.md` e as checagens do passo 1d com seus motivos. Mostre o relatório. Se o veredito for FIX-FIRST, pergunte se é para corrigir antes de abrir o PR; o veredito aconselha, o usuário decide. As correções passam pelo portão de fase como um commit a mais.

### 2. Juntar o conteúdo do PR

Rode o comando abaixo para ver o que mudou:

```
git diff --stat <base>
```

Se `branch_name` for null ou `git diff --stat <base>` não mostrar nada, avise que a branch atual pode ser a `<base>` e peça confirmação antes de seguir.

### 3. Montar a descrição do PR

Monte a descrição a partir dos campos do `pipeline-state.md`:

```
## O que foi construído
<1 a 3 frases — tire do arquivo do plano em ./plans/ ou dos títulos das fases em criteria_status>

## Fases concluídas
<uma linha por fase: "Fase N: <título> — todos os critérios passaram">

## Arquivos alterados
<saída de git diff --stat <base>>

## Escalações resolvidas
<lista de escalations_resolved, ou "Nenhuma">

## Checagens enfraquecidas
<só se o passo 1d achou alguma — uma linha cada: `arquivo:linha` — motivo>
```

Se `issue_number` não for null, acrescente:
```
Closes #{issue_number}
```

### 4. Mostrar o resumo

Mostre a descrição inteira do PR na conversa, para o usuário revisar antes de o PR ser aberto.

### 5. Abrir o PR

Rode:

```
gh pr create \
  --title "<tire do arquivo do plano ou do título da primeira fase>" \
  --body "<descrição do PR do passo 3>" \
  --base <base>
```

Depois de criar o PR, mostre a URL.

### 6. Falar do atrito

Só se `friction` no `pipeline-state.md` não estiver vazio: liste as notas por tipo (uma linha cada) e diga "Este build registrou atrito. Vale revisar o que se repete e corrigir na origem (se você tiver o `/pipe-retro`, rode-o)." Sem atrito, não diga nada sobre isso.

## Casos de borda

- **`issue_number` é null**: omita o `Closes #N` e abra o PR normalmente.
- **`branch_name` é null**: avise "branch_name não está definido no pipeline-state.md — você pode estar na branch base. Confirme para seguir." Espere um sim explícito antes de rodar `gh pr create`.
- **Nenhum arquivo em `plans/`**: tire "O que foi construído" dos títulos das fases em `criteria_status`.
- **`gh` sem autenticação**: o comando falha com um erro claro; diga ao usuário para rodar `gh auth login`.
