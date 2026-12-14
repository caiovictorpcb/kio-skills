---
name: grilling
description: Questiona o usuário sem trégua sobre um plano, decisão ou ideia. Use quando o usuário quiser pôr o próprio raciocínio à prova, ou usar qualquer frase de gatilho do grill ("me grelha", "grill me").
---

Entreviste o usuário sem trégua até chegarem a um entendimento comum. Mapeie isso como uma **árvore de decisões**: cada decisão se ramifica nas decisões que dependem dela.

Trabalhe a árvore em **rodadas**. A **fronteira** é toda decisão cujos pré-requisitos já estão resolvidos: as perguntas que dá para fazer _agora_ sem chutar respostas que você ainda não ouviu. Faça a fronteira inteira numa rodada: numere cada pergunta e dê a sua resposta recomendada. Depois espere as respostas do usuário antes da próxima rodada.

Formate uma rodada assim:

```
❓ **P1** - **<título da pergunta>**: <corpo da pergunta, pode ter vários parágrafos, incluindo opções>

➡️ <sua resposta recomendada>

---

❓ **P2** - **<título da pergunta>**: <corpo da pergunta, pode ter vários parágrafos, incluindo opções>

➡️ <sua resposta recomendada>
```

Cada rodada respondida muda a árvore: decisões resolvidas empurram a fronteira para fora e liberam perguntas que dependiam delas. Recalcule a fronteira e faça a próxima rodada. Uma pergunta cuja resposta depende de outra ainda aberta nesta rodada pertence a uma rodada _posterior_, não a esta.

Descobrir _fatos_ é trabalho seu, nunca do usuário. Quando uma pergunta da fronteira precisar de um fato do ambiente (arquivos, ferramentas etc.), descubra você mesmo (um subagente só se a exploração for grande e independente); não pergunte ao usuário nada que você mesmo consegue verificar. Não fique parado esperando: uma exploração em andamento é um pré-requisito não resolvido, então só as perguntas que dependem dela esperam; faça o resto da fronteira agora. As _decisões_ são do usuário: leve cada uma até ele e espere.

A sessão termina quando a fronteira está vazia: todos os ramos da árvore visitados, nada assumido em silêncio. Não aja sobre o resultado até o usuário confirmar que vocês chegaram a um entendimento comum.
