---
name: grill
description: Uma entrevista implacável para afiar um plano ou design. Num projeto que já tem código, também escreve documentação (ADRs e GLOSSARY.md) conforme as decisões fecham. Use quando o usuário quiser pôr um plano à prova, ser questionado sobre o design, disser "me grelha", "grill me", ou descrever uma ideia ou feature nova.
---

Se a pasta atual for um projeto com código, chame a ferramenta Skill duas vezes, para "grilling" e "domain-modeling". Senão, chame uma vez, para "grilling". Se as skills vierem de um plugin, use o nome com o prefixo do plugin (ex.: `kio-pipeline:grilling`).

## Pesquisa antes de perguntar

Descobrir fatos é trabalho seu, não do usuário. Antes de perguntar algo que dá para descobrir, pesquise: primeiro no código e nos dados do projeto, depois na web.

- **Quando pesquisar na web:** antes de recomendar uma biblioteca ou API que você não conhece com certeza (a documentação muda entre versões), ao integrar um serviço de terceiros (busque a documentação atual, nunca adivinhe endpoints), ao comparar ferramentas ou abordagens, e para dados de mercado (preços, concorrentes, canais).
- **Quando não pesquisar:** fundamentos da linguagem, e o que já está no código do projeto (leia o código primeiro).
- **Ordem de confiança das fontes:** código-fonte da biblioteca, documentação oficial com versão, changelog oficial. Posts de autores desconhecidos só valem se confirmados em outra fonte.
- **Como avaliar:** algo que aparece em uma fonte só é não verificado; diga isso. Para tecnologia que muda rápido, desconfie de fontes com mais de 12 meses. Pule fontes vagas, sem exemplos e sem número de versão. Diga a versão a que o achado se aplica ("funciona no Next.js 14+", não "funciona no Next.js").
- **Como apresentar:** diga o que achou e onde (link ou nome da fonte), e o nível de confiança ("confirmado na documentação oficial" vs. "uma resposta no Stack Overflow de 2023"). Se não achou nada confiável, diga isso em vez de chutar.

## Ramo de go-to-market

Quando a ideia é algo para vender (um produto novo, uma feature paga, uma oferta de serviço), como e para quem vai ser vendida é uma raiz da árvore de decisões: ela decide onboarding, preço, features e o que não construir. Feche isso antes das perguntas sobre features.

O usuário muitas vezes não vai saber essas respostas, então pesquise antes de perguntar. Use a pesquisa na web (regras acima) e os dados do projeto para descobrir: onde o comprador já está, como produtos parecidos chegam até ele e cobram, preços típicos, e se quem compra é quem usa. Depois faça cada pergunta abaixo ao usuário com a sua resposta recomendada e as fontes por trás dela:

1. Quem usa é quem paga?
2. Em quanto tempo um usuário novo sente o valor (minutos, dias, semanas)?
3. Quanto vale um cliente por ano?
4. Onde esses clientes estão hoje (canais, comunidades, plataformas, indicações)?
5. Existe uma audiência para vender, ou vai ser preciso construir uma?

A partir das respostas, diga o modelo principal: product-led (cadastro sozinho, paga no cartão), sales-led (uma pessoa vende, o ticket justifica reuniões), founder-led (o fundador é o canal), marketing-led, parceiros/marketplace, ou product-led sales. Depois aponte o que no plano briga com esse modelo. Desencontros comuns: um produto que não dá para usar sozinho vendido em self-service; um produto de ticket baixo vendido com reuniões; um produto self-service sem analytics de funil. Um plano gratuito só faz sentido se o uso grátis traz usuários novos e alguém consegue identificar as contas que vale a pena abordar para vender.
