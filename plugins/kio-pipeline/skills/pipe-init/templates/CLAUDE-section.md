
## Pipeline (ativado)

Este projeto usa o pipeline de desenvolvimento com IA. Estado do pipeline: `pipeline-state.md`.

Guardrail: `{{CHECK_CMD}}`. Ele também roda a cada commit (`.githooks/pre-commit`) e no CI (`.github/workflows/checks.yml`). Nunca o contorne com `--no-verify`.

### Sessão de build

O trabalho se divide por sessão: uma **sessão de plano** (Opus) produz o plano em `plans/` e não escreve código; uma **sessão de build** (Opus, esta ou uma nova aberta com `/pipe-resume`) executa o plano.

- Depois que o plano for aprovado, rode todas as fases em ordem, sem pedir permissão para começar cada uma. As únicas paradas são uma escalação, um bloqueio de hook ou um critério falhando.
- Trabalhe direto na branch da feature indicada no `pipeline-state.md` (`branch_name`). Um commit por fase.
- Avise antes de começar qualquer fase com diff estimado acima de 500 linhas.
- A revisão por IA acontece uma vez por feature: a **revisão do PR** opcional oferecida pelo `/pipe-open-pr` (Opus, só leitura, diff inteiro). As fases são checadas pelo portão de fase, não por um revisor.

### Portão de fase (ao fim de cada fase, nesta ordem)

1. **Guardrail**: rode. Vermelho significa corrigir e rodar de novo; a fase não terminou.
2. **Critérios**: verifique cada critério binário e registre a evidência (saída de comando, nome do teste, resultado observado). Critério sem evidência não é PASS.
3. **Commit** na branch da feature: `phase N: <título>`.
4. **Atrito**: para cada tipo de problema que a fase teve (`retry`, `workaround`, `doc-wrong`, `missing-tool`, `check-weakened`), acrescente uma nota `{phase, kind, what, workaround}` em `friction`. Fase limpa não acrescenta nada.
5. **Estado**: acrescente os critérios em `criteria_status`, incremente `phase_index`, atualize `last_updated` e grave o `pipeline-state.md`.
6. Comece a próxima fase.

### Protocolo de escalação

Pare e mande uma mensagem de escalação antes de seguir sempre que qualquer item abaixo for verdade. Espere a resposta: não escreva código até o desenvolvedor responder.

**Formato da escalação:** `ESCALATION: <categoria> | <pergunta> | <contexto>`

| Gatilho | Escale quando | Siga sozinho quando |
|---|---|---|
| `new-dependency` | Precisar de qualquer pacote npm/pip novo ou serviço externo | Nunca — sempre pergunte |
| `new-table` | Precisar de uma tabela nova no banco | Acrescentar colunas/índices a tabelas existentes |
| `new-infrastructure` | Precisar de fila, cache, serviço novo ou camada de armazenamento | Escolher entre padrões dentro da stack atual |
| `out-of-scope` | Implementar a fase exigir mexer em arquivos fora do escopo declarado | — |
| `new-page-flow` | Precisar de página, rota ou fluxo de usuário de ponta a ponta novo | Mudanças dentro de componentes e páginas existentes |
| `spec-ambiguity` | A especificação deixar sem resposta uma pergunta que muda a implementação | Preencher detalhes mecânicos com uma única resposta óbvia |

Se você tiver um dev-profile (um arquivo que diz quando o agente para e pergunta, e quais são seus padrões de stack), cite-o aqui: ele vale acima desta tabela.

### Hooks ativos (aplicados na chamada de ferramenta — não dá para contornar)

1. Nada de escrever em `.env` ou arquivos de segredos
2. Nada de credenciais ou chaves de API no código gerado
3. Escalar antes de qualquer migration ou mudança de schema
4. Escalar antes de mexer em código de autenticação (`auth/`, `middleware/` com session/token)
5. Bloquear chamadas a APIs externas de produção (fora de localhost e sandbox)
6. Bloquear operações destrutivas (`rm -rf`, `DROP`, `git reset --hard`)

### Economia de ferramentas

- Nunca leia uma imagem acima de ~100 KB. Reduza antes, ou compare screenshots pelo caminho mais uma descrição em texto.
- Se você escrever o mesmo script inline (`python - <<EOF`, `node -e`) duas vezes, mova-o para `scripts/` e acrescente aqui uma linha apontando para ele.
- Mantenha este arquivo só com ponteiros de navegação: documentos principais, o glossário do domínio (`GLOSSARY.md`), onde ficam as migrations e a lógica de domínio. Regra que um linter consegue checar vai no linter, não aqui.
