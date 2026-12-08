# Formato do GLOSSARY.md

## Estrutura

```md
# {Nome do contexto}

{Uma ou duas frases sobre o que é este contexto e por que ele existe.}

## Linguagem

**Pedido**:
{Uma ou duas frases descrevendo o termo}
_Evite_: Compra, transação

**Fatura**:
Um pedido de pagamento enviado ao cliente depois da entrega.
_Evite_: Conta, cobrança

**Cliente**:
Uma pessoa ou empresa que faz pedidos.
_Evite_: Comprador, conta
```

## Regras

- **Tenha opinião.** Quando houver várias palavras para o mesmo conceito, escolha a melhor e liste as outras em `_Evite_`.
- **Definições curtas.** Uma ou duas frases no máximo. Defina o que a coisa É, não o que ela faz.
- **Só termos específicos do contexto deste projeto.** Conceitos gerais de programação (timeouts, tipos de erro, padrões utilitários) não entram, mesmo que o projeto os use muito. Antes de acrescentar um termo, pergunte: este conceito é exclusivo deste contexto ou é um conceito geral de programação? Só o primeiro entra.
- **Agrupe os termos em subtítulos** quando surgirem grupos naturais. Se todos pertencem a uma área só, uma lista simples basta.

## Repos com um ou vários contextos

**Um contexto (a maioria dos repos):** um `GLOSSARY.md` na raiz do repo.

**Vários contextos:** um `GLOSSARY-MAP.md` na raiz lista os contextos, onde eles ficam e como se relacionam:

```md
# Mapa do glossário

## Contextos

- [Pedidos](./src/pedidos/GLOSSARY.md): recebe e acompanha os pedidos dos clientes
- [Cobrança](./src/cobranca/GLOSSARY.md): emite a fatura de cada pedido e processa pagamentos
- [Entrega](./src/entrega/GLOSSARY.md): cuida da separação no estoque e do envio

## Relações

- **Pedidos → Entrega**: Pedidos emite eventos `PedidoFeito`; Entrega os consome para começar a separação
- **Entrega → Cobrança**: Entrega emite eventos `EnvioDespachado`; Cobrança os consome para emitir a fatura
- **Pedidos ↔ Cobrança**: tipos compartilhados para `ClienteId` e `Dinheiro`
```

A skill deduz qual estrutura se aplica:

- Se existir `GLOSSARY-MAP.md`, leia-o para achar os contextos
- Se existir só um `GLOSSARY.md` na raiz, é um contexto só
- Se nenhum existir, crie um `GLOSSARY.md` na raiz quando o primeiro termo for resolvido

Quando houver vários contextos, deduza a qual o assunto atual pertence. Se não estiver claro, pergunte.
