---
name: write-a-prd
description: Cria um PRD com entrevista ao usuário, exploração do código e desenho de módulos, e publica como issue no GitHub. Use quando o usuário quiser escrever um PRD, um documento de requisitos de produto, ou planejar uma feature nova.
---

Esta skill é usada quando o usuário quer criar um PRD. Pule passos que não forem necessários.

1. Peça ao usuário uma descrição longa e detalhada do problema que ele quer resolver e de ideias de solução.

2. Explore o repo para conferir o que ele afirmou e entender o estado atual do código.

3. Entreviste o usuário sem trégua sobre cada aspecto do plano até chegarem a um entendimento comum. Percorra cada ramo da árvore de design, resolvendo as dependências entre decisões uma a uma.

4. Esboce os principais módulos que precisam ser construídos ou modificados. Procure ativamente oportunidades de extrair módulos profundos que possam ser testados isoladamente.

Um módulo profundo (ao contrário de um raso) é um que encapsula muita funcionalidade atrás de uma interface simples, testável e que raramente muda.

Antes de mostrar ao usuário, revise o recorte com estas perguntas e corrija o que falhar:

1. **Uma tarefa por módulo, e o nome diz qual.** Dois nomes que se confundem (ex.: `config.ts` que não lê o `config.json`) → renomeie.
2. **Sem módulo de uso único.** Poucas linhas e um só consumidor → fica dentro do consumidor.
3. **Um caminho por tarefa.** Duas formas de fazer a mesma coisa (um script que copia parte de um módulo) → junte num só.
4. **Cada conceito ainda se paga no escopo novo.** Se o motivo de existir sumiu com a mudança de escopo, o conceito sai junto (arquivo, comando, regra).
5. **Nada contradiz uma restrição.** Confira cada módulo contra as restrições combinadas (ex.: um teste que "protege dados pessoais" listando esses dados num repo público).
6. **Navegável.** Um dev novo acha onde mudar X pelo nome do arquivo; estrutura plana antes de pastas.

Mostre só o recorte final. Cite uma mudança apenas quando ela remove ou junta algo que o usuário pediu ou já conhece (um comando, um arquivo, um conceito do glossário), com o motivo em uma linha.

Confirme com o usuário se esses módulos batem com o que ele espera, e para quais módulos ele quer testes.

5. Antes de escrever o PRD, pergunte direto: **"Isto é go ou no-go?"** Torne a decisão explícita. Se for no-go, pare e não escreva o PRD: registre o raciocínio numa nota curta. Se for go, siga para o template. A seção de go/no-go é obrigatória em todo PRD e precisa refletir a decisão tomada aqui, não um texto de exemplo.

6. Publique o PRD como issue no GitHub (`gh issue create`) e mostre a URL: o `/prd-to-plan` usa o número da issue para criar a branch. Se o `gh` não estiver disponível, salve o PRD como arquivo e avise.

<prd-template>

## Problema

O problema que o usuário enfrenta, do ponto de vista dele.

## Solução

A solução, do ponto de vista do usuário.

## Histórias de usuário

Uma lista numerada só com as histórias que mudam uma decisão (de escopo, de módulo, de dados ou de teste), cada uma neste formato:

1. Como <ator>, quero <funcionalidade>, para <benefício>

<exemplo-de-historia>

1. Como cliente de um banco no celular, quero ver o saldo das minhas contas, para decidir melhor como gastar

</exemplo-de-historia>

Teste de cada história: se ela sumisse, algo no plano mudaria? Se não, corte. Casos de borda que mudam uma decisão entram.

## Decisões de implementação

Uma lista das decisões de implementação tomadas. Pode incluir:

- Os módulos que serão construídos/modificados
- As interfaces desses módulos que vão mudar
- Esclarecimentos técnicos do desenvolvedor
- Decisões de arquitetura
- Mudanças de schema
- Contratos de API
- Interações específicas

NÃO inclua caminhos de arquivo nem trechos de código: eles ficam desatualizados rápido.

## Decisões de teste

Uma lista das decisões de teste tomadas. Inclua:

- O que faz um bom teste (testar só o comportamento externo, não detalhes de implementação)
- Quais módulos serão testados
- Referências de testes parecidos que já existem no código

## Fora do escopo

O que fica de fora deste PRD.

## Notas

Qualquer outra observação sobre a feature.

## Go/No-Go

**Decisão:** Go / No-Go

**Motivo:** Por que vale construir isto agora (ou por que não). Inclua as condições que precisam ser verdade para ser go (ex.: "go, desde que X seja viável" ou "no-go até Y ser resolvido").

</prd-template>
