---
name: domain-modeling
description: Constrói e afia o modelo de domínio de um projeto. Use ao discutir a terminologia do código, escrever ou editar um GLOSSARY.md, ou registrar ou editar uma ADR.
---

# Modelagem de domínio

Construa e afie ativamente o modelo de domínio do projeto enquanto o design acontece. Esta é a disciplina *ativa*: questionar termos, inventar cenários de borda e escrever o glossário e as decisões no momento em que eles se firmam. (Apenas *ler* o `GLOSSARY.md` para usar o vocabulário não é esta skill: isso é um hábito de uma linha que qualquer skill pode ter. Esta skill é para quando você está mudando o modelo, não só usando.)

## Estrutura de arquivos

A maioria dos repos tem um contexto só:

```
/
├── GLOSSARY.md
├── docs/
│   └── adr/
│       ├── 0001-pedidos-com-event-sourcing.md
│       └── 0002-postgres-no-modelo-de-escrita.md
└── src/
```

Se existir um `GLOSSARY-MAP.md` na raiz, o repo tem vários contextos. O mapa aponta onde cada um fica:

```
/
├── GLOSSARY-MAP.md
├── docs/
│   └── adr/                          ← decisões do sistema todo
├── src/
│   ├── pedidos/
│   │   ├── GLOSSARY.md
│   │   └── docs/adr/                 ← decisões do contexto
│   └── cobranca/
│       ├── GLOSSARY.md
│       └── docs/adr/
```

Crie os arquivos só quando tiver algo para escrever. Se não existir `GLOSSARY.md`, crie quando o primeiro termo for resolvido. Se não existir `docs/adr/`, crie quando a primeira ADR for necessária.

## Durante a sessão

### Confronte com o glossário

Quando o usuário usar um termo que conflita com a linguagem do `GLOSSARY.md`, aponte na hora. "Seu glossário define 'cancelamento' como X, mas você parece querer dizer Y. Qual é?"

### Afie a linguagem vaga

Quando o usuário usar termos vagos ou sobrecarregados, proponha um termo canônico preciso. "Você está dizendo 'conta': é o Cliente ou o Usuário? São coisas diferentes."

### Discuta cenários concretos

Quando as relações do domínio estiverem em discussão, ponha-as à prova com cenários específicos. Invente cenários que testem os casos de borda e obriguem o usuário a ser preciso sobre os limites entre os conceitos.

### Confira com o código

Quando o usuário disser como algo funciona, veja se o código concorda. Se achar uma contradição, mostre: "Seu código cancela Pedidos inteiros, mas você acabou de dizer que dá para cancelar em parte. Qual está certo?"

### Atualize o GLOSSARY.md na hora

Quando um termo for resolvido, atualize o `GLOSSARY.md` ali mesmo. Não acumule: registre conforme acontece. Use o formato do [GLOSSARY-FORMAT.md](./GLOSSARY-FORMAT.md).

O `GLOSSARY.md` não deve ter nenhum detalhe de implementação. Não trate o `GLOSSARY.md` como especificação, rascunho ou lugar de decisões de implementação. Ele é um glossário e nada mais.

### Ofereça ADRs com parcimônia

Só ofereça criar uma ADR quando as três coisas forem verdade:

1. **Difícil de reverter**: mudar de ideia depois custa caro
2. **Surpreendente sem contexto**: um leitor futuro vai se perguntar "por que fizeram assim?"
3. **Resultado de um trade-off real**: havia alternativas de verdade e você escolheu uma por motivos específicos

Se faltar qualquer uma das três, pule a ADR. Use o formato do [ADR-FORMAT.md](./ADR-FORMAT.md).
