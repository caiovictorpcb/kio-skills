# Formato de ADR

As ADRs ficam em `docs/adr/` com numeração sequencial: `0001-slug.md`, `0002-slug.md` etc.

Crie a pasta `docs/adr/` só quando a primeira ADR for necessária.

## Template

```md
# {Título curto da decisão}

{1 a 3 frases: qual é o contexto, o que decidimos e por quê.}
```

Só isso. Uma ADR pode ser um parágrafo só. O valor está em registrar *que* uma decisão foi tomada e *por quê*, não em preencher seções.

## Seções opcionais

Inclua só quando acrescentarem valor de verdade. A maioria das ADRs não vai precisar.

- **Status** no frontmatter (`proposed | accepted | deprecated | superseded by ADR-NNNN`): útil quando decisões são revistas
- **Opções consideradas**: só quando vale lembrar as alternativas rejeitadas
- **Consequências**: só quando efeitos não óbvios mais adiante precisam ser apontados

## Numeração

Veja o maior número que já existe em `docs/adr/` e some um.

## Quando oferecer uma ADR

As três coisas precisam ser verdade:

1. **Difícil de reverter**: mudar de ideia depois custa caro
2. **Surpreendente sem contexto**: um leitor futuro vai olhar o código e pensar "por que raios fizeram assim?"
3. **Resultado de um trade-off real**: havia alternativas de verdade e você escolheu uma por motivos específicos

Se a decisão for fácil de reverter, pule: você simplesmente reverte. Se não surpreende, ninguém vai se perguntar por quê. Se não havia alternativa real, não há nada a registrar além de "fizemos o óbvio".

### O que vale registrar

- **Forma da arquitetura.** "Usamos um monorepo." "O modelo de escrita usa event sourcing; o de leitura é projetado no Postgres."
- **Padrões de integração entre contextos.** "Pedidos e Cobrança se comunicam por eventos de domínio, não por HTTP síncrono."
- **Escolhas de tecnologia com lock-in.** Banco, barramento de mensagens, provedor de autenticação, onde o deploy roda. Não toda biblioteca: só as que levariam um trimestre para trocar.
- **Decisões de fronteira e escopo.** "Os dados de cliente pertencem ao contexto Cliente; os outros contextos só os referenciam por ID." Os nãos explícitos valem tanto quanto os sins.
- **Desvios deliberados do caminho óbvio.** "Usamos SQL na mão em vez de um ORM por causa de X." Qualquer coisa em que um leitor razoável suporia o contrário. Isso impede o próximo engenheiro de "consertar" algo que foi de propósito.
- **Restrições que não aparecem no código.** "Não podemos usar AWS por exigência de compliance." "As respostas precisam ficar abaixo de 200 ms por causa do contrato com a API do parceiro."
- **Alternativas rejeitadas quando a rejeição não é óbvia.** Se você considerou GraphQL e escolheu REST por motivos sutis, registre; senão alguém vai sugerir GraphQL de novo daqui a seis meses.
