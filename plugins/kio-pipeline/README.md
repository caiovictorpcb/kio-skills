> **Prefer English? [Read the English version](README.en.md).**

# kio-pipeline

Um plugin do Claude Code com um fluxo de desenvolvimento com IA, do começo ao PR. Você descreve a ideia; o agente te entrevista até as decisões fecharem, escreve o PRD com uma decisão explícita de go/no-go, quebra em fases verificáveis, constrói fase por fase com critérios de pronto e hooks de segurança, e abre o PR. Tudo em português.

Feito para qualquer dev que quer usar IA para construir sem perder o controle do que está sendo construído.

![Da ideia ao merge, com IA: sua ideia, entrevista, PRD, plano em fases, implementação, PR e merge](assets/fluxo.png)

## O fluxo

| Etapa | Comando | O que acontece |
|---|---|---|
| 1. Entrevista | `/grill` | Perguntas em rodadas, sempre com uma resposta recomendada, até não sobrar decisão em aberto. O agente pesquisa no código e na web antes de te perguntar o que dá para descobrir. Num projeto com código, registra ADRs e um `GLOSSARY.md`. |
| 2. PRD | `/write-a-prd` | Problema, solução, histórias de usuário, decisões de implementação e de teste, e uma seção obrigatória de **go/no-go**. Publica como issue no GitHub. |
| 3. Plano | `/prd-to-plan` | Fases em fatias verticais (cada uma funciona de ponta a ponta sozinha), com critérios de sucesso binários escritos antes do código. Cria a branch da feature. |
| 4. Ativar | `/pipe-init` | Uma vez por projeto: 6 hooks de segurança, guardrail no pre-commit e no CI (typecheck/lint/testes do próprio projeto), `pipeline-state.md` e uma seção no `CLAUDE.md`. |
| 5. Build | `/pipe-resume` | Roda as fases em ordem. Cada fase passa pelo portão: guardrail verde, cada critério verificado com evidência, um commit, estado atualizado. Para sozinho e pergunta quando precisa de você. |
| 6. PR | `/pipe-open-pr` | Confere que tudo passou, procura documentação desatualizada e checagens enfraquecidas, oferece uma revisão adversária opcional do diff inteiro e abre o PR. |

A qualquer momento, `/pipe-status` mostra em que fase você está.

Skills de apoio: `grilling` (o método de entrevista) e `domain-modeling` (glossário e ADRs), chamadas pelo `/grill`. Agente: `reviewer` (a revisão opcional do PR).

## Os hooks de segurança

Instalados por projeto pelo `/pipe-init`, rodam antes de cada ferramenta e bloqueiam:

1. escrita em `.env` e arquivos de segredos;
2. credenciais e chaves de API no código;
3. migrations e mudanças de schema (pergunta antes);
4. mudanças em código de autenticação (pergunta antes);
5. chamadas a APIs externas de produção (fora de localhost e sandbox);
6. operações destrutivas (`rm -rf`, `Remove-Item -Recurse -Force`, `DROP`, `git reset --hard`, `git push --force`).

Valem para comandos no Bash e no PowerShell. Protegem contra engano, não contra alguém tentando burlar de propósito.

Já ativou uma versão antiga? Rode `/kio-pipeline:pipe-init --upgrade` em cada projeto para atualizar os hooks.

Precisam de Python 3.

## Instalação

No Claude Code:

```
/plugin marketplace add caiovictorpcb/kio-skills
/plugin install kio-pipeline@kio-skills
```

Depois, descreva uma ideia ou digite `/kio-pipeline:grill`. Num projeto onde vai construir, rode `/kio-pipeline:pipe-init` uma vez.

Requisitos: `git`, [GitHub CLI](https://cli.github.com/) (`gh`) autenticado para as issues e o PR, e Python 3 para os hooks.

## Quando o agente para e pergunta (opcional)

O plugin traz um [`dev-profile.example.md`](dev-profile.example.md): um modelo das regras de escalação (dependência nova, tabela nova, infraestrutura nova, algo fora do escopo, página nova, especificação ambígua, execução paga) e do que o agente decide sozinho. Copie, ajuste ao seu jeito e cite no seu `CLAUDE.md`. Sem ele, vale a tabela de escalação que o `/pipe-init` coloca no projeto.

## Créditos

As skills `grill`, `grilling` e `domain-modeling` foram traduzidas e adaptadas de [mattpocock/skills](https://github.com/mattpocock/skills) (MIT).

## Autor

Feito por [Caio Victor](https://caiovictor.com.br).

Licença MIT.
