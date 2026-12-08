> **Prefer English? [Read the English version](README.en.md).**

# site-audit-br

Um plugin do Claude Code que audita o site e a presença digital de um **negócio local brasileiro** (psicóloga, cerimonialista, clínica, qualquer serviço vendido por confiança e indicação): SEO, GEO (prontidão para as respostas do ChatGPT, Gemini, Perplexity e do Modo IA do Google), desempenho e o Perfil da Empresa no Google. Ele escreve um backlog priorizado no projeto, aplica as correções no site depois que você aprova e mede o antes e depois.

Feito para quem constrói o site do cliente: dev, freelancer ou pequeno estúdio.

![Seu site no Google e nas IAs: o que ele confere (o site, Google, busca por IA, Perfil da Empresa) e como trabalha (medir, priorizar, corrigir com sua aprovação, medir de novo)](assets/fluxo.png)

## O que ele confere

- **`audit.mjs`** (Node 18+, sem dependências, só leitura):
  - cada página do sitemap (até 20 por padrão): título, descrição, canonical, conteúdo visível sem JavaScript, hreflang, Open Graph, entidades do JSON-LD e `sameAs`;
  - entre páginas: títulos e descrições repetidos, telefone diferente de uma página para outra, URLs do sitemap que redirecionam ou dão erro;
  - robots.txt por robô, separando robôs de *busca* das IAs (OAI-SearchBot, Claude-SearchBot, PerplexityBot…) dos de *treino*, e bloqueios de CDN/firewall contra robôs de IA;
  - limites de snippet que tiram a página dos AI Overviews, ícones, CSS/JS bloqueante, fontes que deslocam o layout, peso das imagens, analytics e sinais de LGPD;
  - PageSpeed (celular e desktop) e Core Web Vitals de usuários reais (CrUX).
  - `--json` guarda o relatório; `audit.mjs diff antes.json depois.json` mostra o que foi corrigido, o que é novo e como as notas mudaram.
- **`presence.mjs`** (opcional, pago, com teto de custo e `--dry-run`):
  - `--gbp`: lê o Perfil da Empresa no Google do cliente (categoria, telefone, site, horário, fotos, avaliações recentes) e compara nome, telefone e cidade com o JSON-LD do site, nos formatos brasileiros (+55, DDD, nono dígito).
  - sem `--gbp`: resultados reais da Brave para o nome, a categoria, o Instagram e o domínio, e quem aparece no mapa do Google com quantas avaliações.
- **Checklist fora do site** para o Brasil: Search Console, Bing + IndexNow, Perfil do Google, avaliações, diretórios do nicho (Casamentos.com.br, Doctoralia…), Instagram como busca, NAP igual em todo lugar, LGPD e LBI.
- **Sites em WordPress ou Wix**: as correções vêm como passos nas configurações, não em código.

## Instalação

No Claude Code:

```
/plugin marketplace add caiovictorpcb/kio-skills
/plugin install site-audit-br@kio-skills
```

Depois, num projeto, peça "audita o site do cliente" ou digite `/site-audit-br:site-audit-br`.

## Chaves (opcionais)

| Chave | Para quê | Custo |
|---|---|---|
| `PAGESPEED_API_KEY` | PageSpeed + CrUX. Google Cloud → ative *PageSpeed Insights API* e *Chrome UX Report API* → Credenciais → Chave de API | grátis |
| `GOOGLE_PLACES_API_KEY` | conferência do Perfil do Google e resultados do mapa | ≈ US$ 0,04 por Perfil; o uso gratuito mensal do Google costuma cobrir |
| `BRAVE_API_KEY` | resultados de busca na checagem de presença | crédito grátis mensal, depois ≈ US$ 0,005/busca |

Sem chaves a skill ainda faz a auditoria do site e transforma as checagens pagas em passos manuais. Toda chamada paga mostra a estimativa antes e para no `COST_CAP_USD`.

## Desenvolvimento

```
node --test skills/site-audit-br/scripts/lib/*.test.mjs
```

Sem dependências. Os testes cobrem o que é fácil errar: regras do robots.txt, leitura do sitemap, checagens entre páginas, diff antes/depois e comparação de telefone/nome/cidade no formato brasileiro.

## Autor

Feito por [Caio Victor](https://caiovictor.com.br).

Licença MIT.
