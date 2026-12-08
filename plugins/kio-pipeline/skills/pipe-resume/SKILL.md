---
name: pipe-resume
description: Começa ou continua uma sessão de build a partir do pipeline-state.md e do plano em ./plans/, passando cada fase pelo portão de fase. Use quando o usuário disser "continua", "retoma", "segue de onde paramos", "resume", ou abrir uma sessão nova para construir um plano aprovado.
---

# Retomar

Porta de entrada de uma **sessão de build**: uma conversa nova que executa um plano aprovado, fase por fase. Rode os passos 1 a 6 uma vez, depois repita o passo 7 até o plano acabar ou uma condição de parada acontecer.

## Passos

### 1. Ler o pipeline-state.md

Leia o `pipeline-state.md` na raiz do projeto. Se ele não existir ou `track` for null, diga que não há build ativo e sugira `/grill` para começar um. Se `go_nogo` não for `"go"`, pare e diga isso.

### 2. Mostrar o estado atual

Um parágrafo: última fase concluída, total de fases, branch, número da issue, última atualização.

### 3. Resolver decisões pendentes

Se `pending_decisions` não estiver vazio, liste as decisões e resolva com o desenvolvedor uma de cada vez. Mova cada entrada resolvida para `escalations_resolved` com a decisão nas palavras dele, atualize `last_updated` e grave o arquivo. Só continue quando `pending_decisions` estiver vazio.

### 4. Conferir a branch

Rode `git branch --show-current`. Se `branch_name` estiver definido e for diferente, pare e peça ao desenvolvedor para trocar.

### 5. Ver se o estado está velho

Se `last_updated` for de mais de 48 horas atrás, pergunte se algo mudou no código que afete a Fase `phase_index + 1`, e espere a resposta.

### 6. Ler o plano

Ache o plano deste build em `./plans/`. Se não houver, peça ao desenvolvedor para apontá-lo.

### 7. Rodar a próxima fase

1. **Construa** a fase a partir da seção "O que construir". Pare e escale diante de qualquer critério de escalação da fase ou da tabela de escalação do `CLAUDE.md`/`AGENTS.md`.
2. **Portão de fase**, nesta ordem:
   1. Rode o guardrail (linha `Guardrail:` do `CLAUDE.md`/`AGENTS.md`). Vermelho significa corrigir e rodar de novo.
   2. Verifique cada critério binário e registre a evidência (saída de comando, nome do teste, resultado observado). Critério falhando significa corrigir e verificar de novo; se não tiver como passar, pare e mostre o problema.
   3. Faça o commit na branch da feature: `phase N: <título>`.
   4. Para cada tipo de problema que a fase teve (`retry`, `workaround`, `doc-wrong`, `missing-tool`, `check-weakened`), acrescente uma nota `{phase, kind, what, workaround}` em `friction`. Fase limpa não acrescenta nada; qualquer checagem enfraquecida que você acrescentou é sempre `check-weakened`.
   5. Acrescente os critérios (com `evidence`) em `criteria_status`, incremente `phase_index`, atualize `last_updated` e grave o `pipeline-state.md`.
3. Siga para a próxima fase sem perguntar. Quando `phase_index` for igual a `total_phases`, diga ao desenvolvedor que o build terminou e está pronto para o `/pipe-open-pr`.
