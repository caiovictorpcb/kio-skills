---
name: prd-to-plan
description: Transforma um PRD num plano de implementação em várias fases, em fatias verticais (tracer bullets), salvo como Markdown em ./plans/. Use quando o usuário quiser quebrar um PRD, criar um plano de implementação, planejar fases a partir de um PRD, ou falar em "tracer bullets" ou "fatias verticais".
---

# Do PRD ao plano

Quebre um PRD num plano de implementação em fases, usando fatias verticais (tracer bullets). O resultado é um arquivo Markdown em `./plans/`. Isto roda na **sessão de plano**; o plano é executado depois por uma **sessão de build**.

## Processo

### 1. Confirmar que o PRD está no contexto

O PRD já deve estar na conversa. Se não estiver, peça ao usuário para colar o texto ou apontar o arquivo (ou a issue).

### 2. Explorar o código

Se você ainda não explorou o código, explore para entender a arquitetura atual, os padrões que já existem e as camadas de integração.

### 3. Identificar as decisões de arquitetura duráveis

Antes de fatiar, identifique as decisões de alto nível que dificilmente vão mudar durante a implementação:

- Estrutura de rotas / padrões de URL
- Forma do schema do banco
- Modelos de dados principais
- Abordagem de autenticação / autorização
- Fronteiras com serviços de terceiros

Elas vão no cabeçalho do plano, para toda fase poder consultá-las.

### 4. Rascunhar as fatias verticais

Quebre o PRD em fases **tracer bullet**. Cada fase é uma fatia vertical fina que atravessa TODAS as camadas de integração de ponta a ponta, NÃO uma fatia horizontal de uma camada só.

<regras-de-fatia-vertical>
- Cada fatia entrega um caminho estreito mas COMPLETO por todas as camadas (schema, API, interface, testes)
- Uma fatia concluída pode ser demonstrada ou verificada sozinha
- Prefira muitas fatias finas a poucas grossas
- NÃO inclua nomes de arquivo, nomes de função ou detalhes de implementação que provavelmente vão mudar conforme as fases seguintes forem construídas
- INCLUA as decisões duráveis: caminhos de rota, formas de schema, nomes de modelos de dados
</regras-de-fatia-vertical>

### 5. Escrever o arquivo do plano

Crie `./plans/` se não existir. Escreva o plano em Markdown com o nome da feature (ex.: `./plans/onboarding-de-usuario.md`). Use o template abaixo.

### 6. Criar a branch da feature

Depois de escrever o plano, crie a branch da feature e atualize o `pipeline-state.md`:

1. Pegue o número da issue no contexto (a URL da issue foi mostrada pelo `/write-a-prd`). Se não houver número de issue, pule este passo com um aviso visível.
2. Derive um slug do título do PRD: minúsculas, espaços viram hífens, sem caracteres especiais, no máximo 40 caracteres.
3. Rode `gh issue view {N}` para confirmar que a issue existe. Se o comando falhar, pule com um aviso.
4. Rode `git checkout -b feat/issue-{N}-{slug}`
5. Rode `git -C . push -u origin feat/issue-{N}-{slug}`
6. Grave `issue_number`, `branch_name`, `total_phases`, `go_nogo` e `track: "build"` no `pipeline-state.md`. Se ele ainda não existir, crie a partir do template `templates/pipeline-state.md` da skill `pipe-init` (na pasta vizinha a esta skill) com esses campos preenchidos.

Se `git` ou `gh` não estiverem disponíveis, ou qualquer comando falhar, mostre um aviso claro e continue: não impeça o plano de ser escrito.

### 7. Passar adiante

Quando o desenvolvedor aprovar o plano, diga:

> "Plano pronto. Comece o build aqui, ou numa sessão nova neste projeto com `/pipe-resume`."

É só uma sugestão: se o desenvolvedor quiser construir nesta sessão, siga em frente.

<template-do-plano>
# Plano: <Nome da feature>

> PRD de origem: <identificador curto ou link>

## Decisões de arquitetura

Decisões duráveis que valem para todas as fases:

- **Rotas**: ...
- **Schema**: ...
- **Modelos principais**: ...
- (acrescente/remova seções conforme fizer sentido)

---

## Fase 1: <Título>

**Histórias de usuário**: <lista do PRD>
**Modo de implementação**: Agente sozinho | Em par com humano | TDD
**Diff estimado**: ~N linhas (avise se passar de 500)

### O que construir

Uma descrição curta desta fatia vertical. Descreva o comportamento de ponta a ponta, não a implementação camada por camada.

### Critérios de sucesso binários

Cada critério precisa ser uma afirmação de sim/não, verificável rodando um comando ou observando uma saída. Escreva antes de a implementação começar.

- [ ] Critério 1 — <como verificar>
- [ ] Critério 2 — <como verificar>

### Critérios de escalação

Situações em que a sessão de build precisa parar e perguntar ao desenvolvedor (além das regras fixas dos hooks):

- <situação>

---

<!-- Repita para cada fase -->
</template-do-plano>
