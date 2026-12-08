---
name: pipe-status
description: Mostra um resumo legível do estado atual do pipeline. Use quando o usuário disser "status", "onde estamos", "em que fase estamos", "mostra o estado do pipeline" ou "where are we".
---

# Status do pipeline

Leia o `pipeline-state.md` na raiz do projeto e mostre um resumo legível.

## Passos

### 1. Ler o pipeline-state.md

Leia o `pipeline-state.md`. Se ele não existir, diga ao usuário que o pipeline não foi ativado neste projeto e sugira rodar `/pipe-init`.

Se `track` for null e `phase_index` for 0, diga que não há build em andamento e sugira rodar `/grill` para começar pela exploração.

### 2. Mostrar o resumo

Use este formato:

```
## Status do pipeline

Trilha:       <build | explore>
Branch:       <branch_name ou "não definida">
Issue:        #<issue_number ou "nenhuma">
Progresso:    Fase <phase_index> de <total_phases> concluída
Go/No-Go:     <go | no-go | pendente>
Atualizado:   <last_updated>

### Fases concluídas
<para cada fase em criteria_status, agrupando pelo número da fase:>
Fase <N> — <quantidade> critérios: <quantidade PASS> PASS, <quantidade FAIL> FAIL

### Decisões pendentes
<liste pending_decisions, ou "Nenhuma — o build pode seguir">

### Escalações resolvidas
<quantidade de entradas em escalations_resolved, ex.: "3 escalações resolvidas neste build">

### Próxima ação
<derive do estado:>
- Se pending_decisions não estiver vazio: "Resolva <N> decisão(ões) pendente(s) antes de continuar"
- Se phase_index == total_phases e não houver FAIL em criteria_status: "Todas as fases concluídas — rode /pipe-open-pr"
- Se houver FAIL em criteria_status: "A fase <N> tem um critério falhando — corrija antes de seguir"
- Senão: "Pronto para a fase <phase_index + 1>"
```

### 3. Avisar se o estado estiver velho

Se `last_updated` for de mais de 48 horas atrás, acrescente:

> ⚠ Atualizado há <tempo> — confira se isto bate com o estado atual da branch antes de começar a próxima fase.
