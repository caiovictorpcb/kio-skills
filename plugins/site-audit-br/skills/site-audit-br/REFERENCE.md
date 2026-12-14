# Referência da auditoria

Consultada nas etapas 2–5 do `SKILL.md`. Seções: alcance do público · jornada no Brasil · como a busca por IA encontra um site · regras de triagem · receitas no site · sites de plataforma · migração de domínio · fora do site · conformidade (LGPD e LBI) · modelo de backlog. Fatos conferidos em dezembro de 2026; o campo muda rápido, então confira de novo o que tiver data antes de repassar ao cliente.

## Alcance do público

A maioria dos estudos de busca local e por IA usa dados dos EUA: trate os números como direção, não como referência para o Brasil.

| | **Local** (uma cidade + região) | **Nacional / global** (muitas vezes pt-BR + en) |
|---|---|---|
| Descoberta que importa | Busca pelo nome depois de uma indicação; "<serviço> <cidade>"; mapa/Modo IA; Instagram | Busca pelo nome; "<serviço> sob medida/freelancer" no Brasil todo; LinkedIn; respostas das IAs em cada idioma |
| Perfil da Empresa no Google | `P0` (área de atendimento se não houver endereço público) | Opcional; só com base real, nunca a alavanca principal |
| Diretórios | Do nicho + locais (lista abaixo) | Plataformas profissionais onde o comprador procura (LinkedIn, GitHub, Behance/Dribbble, Workana, 99Freelas) |
| Menções | Imprensa e blogs locais, listas "melhores … em <cidade>", fornecedores, espaços | Artigos nacionais, podcasts, comunidades, cases nos sites dos clientes |
| `areaServed` no schema | Cidade + estado | País (+ outros países atendidos) |
| Título/descrição | Serviço + cidade/região | Serviço + especialidade; cidade só como prova de base real |
| Idioma | pt-BR | Cada idioma com `hreflang` e `x-default`; checagem nas IAs em cada um |
| Avaliações | Perfil do Google, ritmo constante | Depoimentos com nome no site, recomendações no LinkedIn, notas em marketplaces |

## Jornada no Brasil

Google, Instagram e WhatsApp carregam a jornada: indicação → busca pelo nome ou Instagram → WhatsApp. O botão de contato é um link `wa.me/55<DDD><número>` com mensagem pronta; conte os cliques ("Analytics" abaixo). Telefone no schema e no NAP como `+55 <DDD> <número>`, os mesmos dígitos em todo lugar (o `--gbp` aponta quando falta o nono dígito em um dos lados).

Busca da categoria em português, do jeito que o cliente digita: "cerimonialista Teresina", "psicóloga online", "melhores <serviço> em <cidade>". Perguntas para a checagem nas IAs: "<nome>", "melhor <serviço> em <cidade>", "quem faz <serviço> em <cidade> com <diferencial>"; alcance nacional: "no Brasil", e repita em inglês se houver versão em inglês.

## Como a busca por IA encontra um site (dez/2026)

- **Robôs vêm em dois tipos.** Robôs de *busca/resposta* decidem se o site pode ser citado: Googlebot (também AI Overviews/Modo IA), Bingbot (Copilot, e uma das fontes do ChatGPT), OAI-SearchBot e ChatGPT-User (OpenAI), Claude-SearchBot e Claude-User (Anthropic), PerplexityBot e Perplexity-User, Applebot, DuckAssistBot. Robôs de *treino* (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot, meta-externalagent) só alimentam o treino de modelos; cada empresa documenta que bloqueá-los não tira o site das respostas de busca. Bloquear robô de busca é ❌; bloquear robô de treino é escolha do dono. Robôs acionados pelo usuário (ChatGPT-User, Perplexity-User) podem nem seguir o robots.txt. Fontes: [OpenAI](https://developers.openai.com/api/docs/bots), [Anthropic](https://support.claude.com/en/articles/8896518), [Perplexity](https://docs.perplexity.ai/guides/perplexitybot).
- **A CDN pode bloquear o que o robots.txt libera.** As configurações de robôs de IA da Cloudflare bloqueiam robôs de treino e de agente por padrão em sites novos (desde 15/09/2026, em páginas com anúncio) e podem acrescentar regras ao robots.txt ([Cloudflare](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/)). O `audit.mjs` busca a página com o user agent dos robôs de IA; recusa ali = conferir o painel da CDN.
- **O Google não pede marcação especial para os recursos de IA.** A orientação: ser indexável e elegível a snippet, com dados estruturados iguais ao texto visível; `nosnippet`, `data-nosnippet` e `max-snippet` limitam o que AI Overviews/Modo IA podem usar ([Google](https://developers.google.com/search/docs/appearance/ai-features)).
- **A busca do ChatGPT usa vários índices, o Bing entre eles** (a OpenAI não publicou a mistura). Estar no Bing é necessário, não suficiente; o acesso do OAI-SearchBot é a outra metade. O relatório **AI Performance** do Bing Webmaster Tools (fev/2026) mostra citações no Copilot e superfícies da Microsoft, não no ChatGPT, e ainda não tem API (só exportação CSV).
- **Respostas locais das IAs se apoiam em dados de fora do site.** O Local Search Ranking Factors 2026 da Whitespark (pesquisa com especialistas, nov/2025) pontuou visibilidade em IA pela primeira vez: conteúdo do site primeiro, depois citações e listas "melhores…", avaliações com **recência** pesando mais que quantidade. Uma amostra de junho/2026 achou ~28% dos negócios do mapa fora do Modo IA para a mesma busca: estar no mapa não garante a resposta da IA. Menções sem link se correlacionam com visibilidade em AI Overviews bem mais que backlinks (Ahrefs, 0,66 vs 0,22).
- **Citações mudam rápido.** Rastreadores relatam a maior parte das citações trocando em meses e pouca sobreposição entre IAs (um estudo: ~11% dos domínios citados por ChatGPT e Perplexity ao mesmo tempo). Uma checagem nas IAs é uma foto; repita a cada poucos meses.

## Regras de triagem

**Descartar (motivo em uma linha no backlog):**
- `/.well-known/ai.txt`, `/ai/summary.json`, `/ai/faq.json`, `/ai/service.json`, `SearchAction`, atributos WebMCP, RSS sem blog (sugestões do GEO Optimizer): sem padrão ou efeito comprovado num site de uma página.
- `llms.txt`: o Google diz que arquivos de IA não são necessários para seus recursos de IA, e estudos de log de 2026 (Ahrefs, 137 mil sites) acharam ~97% desses arquivos nunca requisitados, a maioria por agentes de código e não por robôs de busca. Só se pedirem.
- `sameAs` para Wikipedia/Wikidata/Crunchbase: não se aplica a profissional local. Use Instagram, Perfil do Google e perfis de diretório. LinkedIn (e GitHub) **se aplicam** quando o cliente é uma pessoa com perfil profissional real lá.
- "Keyword stuffing" numa palavra que é o produto ou nome de seção.
- PageSpeed "imagem maior que o necessário" / "Improve image delivery" quando o arquivo servido ≈ largura CSS × 1,75–2,6: a ferramenta compara com uma densidade de pixels emulada. Diminuir borra a foto no celular de verdade.
- "h1 vazio" quando o h1 é um `<img>` de logo com bom `alt`: o Google lê o alt. Correção só opcional.
- Categoria "Agentic Browsing" do Lighthouse e WebMCP: diagnóstico experimental, sem efeito declarado em ranking. O que recompensam e importa (árvore de acessibilidade, controles rotulados, layout estável) já entra em acessibilidade e CLS.
- Acrescentar `FAQPage` atrás de rich result: o Google parou de mostrar rich results de FAQ em 07/05/2026 ([atualizações da documentação](https://developers.google.com/search/updates)). Marcação existente não atrapalha e outras IAs podem ler; mantenha só se repetir um FAQ visível palavra por palavra.

**Manter, prioridade baixa:** FAQ visível (pede as respostas do próprio cliente e uma seção nova): é texto citável por qualquer IA, com ou sem marcação.

**Sempre real:** conteúdo injetado só por JavaScript, HTML cru com menos de ~300 palavras, sem robots.txt/sitemap, robô de busca/IA bloqueado (robots ou CDN), JSON-LD sem entidade de negócio, sem `sameAs`, título sem cidade/região (alcance local), favicon só em `data:`, Google Fonts bloqueando a renderização, fonte web trocando sem reserva ajustada (CLS), imagem do LCP pesada ou preguiçosa, pôster de vídeo abaixo da dobra carregando na abertura, alvos de toque < 24px, NAP diferente entre canais ou entre páginas, título repetido em várias páginas.

**Laboratório vs campo.** O PageSpeed de laboratório é um carregamento simulado; o CrUX (p75 de 28 dias de usuários reais do Chrome) é o que a experiência de página do Google usa. Site pequeno quase nunca tem dado de campo: diga isso e use o laboratório + as métricas reais do host. CLS de laboratório perto de 0,1 vira de uma rodada para outra: meça duas vezes antes de dizer que corrigiu ou quebrou.

**Search Console "Não foi possível ler o sitemap" em propriedade nova:** quase sempre passageiro. Confirme o arquivo com `curl -A Googlebot` (200, xml, válido), confira se a propriedade é o host do canonical, use Inspeção de URL → "Testar URL publicado", espere 1–2 dias e reenvie.

## Receitas no site (site editável)

**robots.txt** (libera tudo, robôs de IA inclusive):
```
User-agent: *
Allow: /

Sitemap: https://www.<domínio>/sitemap.xml
```
Se o dono quiser ficar fora do treino de IA, acrescente grupos só para os robôs de treino (`User-agent: GPTBot` … `Disallow: /`), nunca para os de busca/resposta.

**sitemap.xml**: home (e cada página) com `<lastmod>`, mais `<image:image><image:loc>` para cada foto real (hero, sobre, galeria). Namespace `xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"`. Valide com um parser; atualize `lastmod` quando o conteúdo mudar. Liste só URLs finais (o `audit.mjs` aponta as que redirecionam ou dão 404).

**JSON-LD**: um `<script type="application/ld+json">` com `@graph`, ids como `https://www.<domínio>/#nome`:
- `WebSite` (name = nome oficial, `publisher` → negócio) e `WebPage` (`about`, `author`, `dateModified`).
- O negócio: o tipo mais específico (`Psychologist`, `Physician`, `Dentist`, `Attorney`, senão `ProfessionalService`/`LocalBusiness`), `name` exatamente o nome oficial, `logo` (PNG quadrado legível no branco: logo branco em fundo transparente precisa de versão com fundo na cor da marca), `image`, `telephone` (`+55 <DDD> <número>`), `address` só com `addressLocality`/`addressRegion`/`addressCountry` quando não há endereço público, `areaServed`, `sameAs` (Instagram, LinkedIn, perfis de diretório, Perfil do Google quando existir), `founder` → Person, `hasOfferCatalog` com um `Service` por pacote (descrição tirada da página).
- `Person` para o profissional (`jobTitle`, `image`, `worksFor`, `sameAs`) com o registro do conselho quando a profissão tem: CRP (psicologia), CRM (medicina), CRO (odontologia), OAB (advocacia), CREFITO (fisioterapia), CRN (nutrição). Conselhos de saúde e a OAB restringem publicidade (sem foto de antes/depois, sem promessa de resultado ou preço, sem "o melhor"): confira o código do conselho antes de sugerir texto.
- `VideoObject` por vídeo (`name`, `description`, `thumbnailUrl`, `contentUrl`, `uploadDate`, `duration` ISO). `uploadDate` com hora e fuso (`"2026-11-01T12:00:00-03:00"`): só a data (`"2026-11-01"`) o Search Console marca como inválida e sem fuso. O `audit.mjs` avisa (`jsonld.uploadDate`). Só o que se sabe: nada de cidade ou espaço que o projeto não confirme.
- Valide depois de editar (`node -e` com `JSON.parse`) e sugira o Schema Markup Validator / Teste de pesquisa aprimorada na URL publicada.

**Head**: título "<Nome oficial> · <Serviço> em <Cidade e região>" (≈ 60–70 caracteres, o essencial na frente); `og:site_name`, `og:image:width/height/type/alt` (JPEG 1200×630), `twitter:title/description/image/image:alt`.

**Ícones**: a partir do SVG da marca, com ImageMagick:
```bash
magick -background none -density 1200 favicon.svg -resize 48x48 -define icon:auto-resize=48,32,16 favicon.ico
magick -background none -density 1200 favicon.svg -resize 180x180 -background '<cor da marca>' -flatten apple-touch-icon.png
```
`<link rel="icon" href="/favicon.ico" sizes="48x48">`, `<link rel="icon" href="/favicon.svg" type="image/svg+xml">`, `<link rel="apple-touch-icon" href="/apple-touch-icon.png">`.

**Imagem do LCP**: sem lazy, `fetchpriority="high"`, `srcset` com uma versão de ~600w para celular e a original para desktop, `sizes` igual à largura CSS (ex.: `min(480px, 82vw)`). Mantenha a transparência quando houver (`magick identify -format '%[channels]'`). WebP pelo ffmpeg pede `-q:v 80–85 -compression_level 6`: a qualidade padrão serrilha.

**Pôsteres de vídeo**: cópias de 600px de largura (nome novo em CDN imutável). Abaixo da dobra, use `data-poster` e defina `poster` num `IntersectionObserver` (`rootMargin: "800px 0px"`); em trilhos horizontais carregue o trilho inteiro de uma vez para o deslizar nunca mostrar quadro preto.

**Fontes**: no próprio site em vez do CSS do Google Fonts. Baixe o CSS com user agent de Chrome desktop, pegue o woff2 `latin` (cobre o português; em geral um arquivo variável por família), coloque em `fonts/`, declare `@font-face` inline com a faixa de peso (`font-weight:100 700`) e `font-display:swap`, faça `preload` de cada arquivo com `crossorigin`, remova os preconnects e o link da folha de estilo.

**Fonte reserva ajustada** (a correção de CLS quando o texto reflui ao chegar a fonte web; o PageSpeed chama a causa de "Web font loaded"): dê a cada família uma face reserva com as medidas dela e coloque logo depois da fonte web na pilha.
```css
@font-face{font-family:"Marca Sans Fallback";src:local("Arial"),local("Liberation Sans"),local("Roboto");size-adjust:94.17%;ascent-override:108.84%;descent-override:23.89%;line-gap-override:0%}
--sans:"Marca Sans","Marca Sans Fallback",system-ui,sans-serif;
```
Calcule os números a partir dos arquivos com fontTools (`pip install fonttools brotli` num venv descartável): `size-adjust` = largura média dos glifos da fonte web ÷ da reserva (ambas por em, numa frase de exemplo em português); `ascent-override` = ascent do hhea ÷ unitsPerEm ÷ size-adjust; idem descent e line gap. Serifadas pareiam com `Times New Roman`/`Liberation Serif`, sem serifa com `Arial`/`Liberation Sans` (o Lighthouse roda em Linux, onde a Liberation substitui). Confira: posições dos elementos numa tela de celular iguais com os woff2 bloqueados e liberados (Playwright `page.route`), depois o CLS de laboratório no ar, duas vezes.

**Alvos de toque**: pontos/ícones clicáveis ganham botão de ≥ 24×24px; desenhe o visual pequeno num `::before` para o visual não mudar.

**Conteúdo injetado por JS** (ex.: lista de portfólio num `dados.js`): a primeira passada dos robôs e a maioria das IAs leem só o HTML cru. Mantenha o JS e acrescente o que ele esconde: um `VideoObject` por vídeo no JSON-LD (gerado da mesma lista, para não divergir), mais um texto visível curto por peça (cliente, lugar, tipo de trabalho) no HTML ou num `<noscript>`. Página fina (< 300 palavras): um parágrafo "sobre" de verdade e como o serviço funciona, nas palavras do cliente.

**Site de marca pessoal / freelancer**: `Person` + `ProfessionalService` com `sameAs` LinkedIn, GitHub, Instagram; o mesmo nome e a mesma linha de descrição em todo perfil, para os buscadores juntarem tudo numa entidade só e separarem de homônimos.

**Vários idiomas**: cada versão lista todas as alternativas **e** `hreflang="x-default"` (em geral o idioma principal); o sitemap ganha `<xhtml:link rel="alternate" hreflang>` por URL e `<lastmod>`.

**Analytics**: ferramenta sem cookies (Vercel Web Analytics, Plausible, Umami) dispensa banner de consentimento. Na Vercel, ligar no painel não basta para site HTML puro: ponha o snippet no `<head>`; `/_vercel/insights/script.js` só existe depois do **próximo deploy** (404 antes):
```html
<script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>
<script defer src="/_vercel/insights/script.js"></script>
```
Sites com framework usam o pacote `@vercel/analytics`. Confira com `curl` → 200 depois do deploy. Cliques no WhatsApp como eventos customizados pedem Vercel Pro; no plano grátis, conte com um endpoint pequeno chamado por `fetch(url, {keepalive: true})` no clique do link, mantendo o `href` `wa.me` (sem página de redirecionamento; `sendBeacon` é bloqueado por extensões de privacidade). Confira que um clique real chega e apague a linha de teste.

## Sites de plataforma

Quando o site é montado numa plataforma, a correção é um passo nas configurações. Entregue a lista ao usuário; os nomes de menu mudam com as versões (conferidos em dez/2026), então descreva o objetivo junto com o caminho.

**WordPress (Yoast SEO ou Rank Math; use um só)**
- Título e descrição por página: caixa do plugin no editor da página/post (Yoast: "SEO title"/"Meta description"; Rank Math: "Edit Snippet").
- robots.txt: Yoast → Ferramentas → Editor de arquivos; Rank Math → Configurações gerais → Editar robots.txt (aparece só no Modo Avançado). Se existir um `robots.txt` físico na raiz, ele vence o plugin: apague-o ou edite por FTP ([Yoast](https://yoast.com/help/how-to-edit-robots-txt-through-yoast/), [Rank Math](https://rankmath.com/kb/how-to-edit-robots-txt/)).
- Sitemap: os dois geram `/sitemap_index.xml` e já o declaram no robots.txt; o `audit.mjs` lê índices de sitemap.
- Schema do negócio: Yoast → Aparência na pesquisa / Configurações do site (organização ou pessoa, logo, perfis sociais = `sameAs`); Rank Math → Título e Meta → SEO Local (tipo de negócio, telefone, endereço/área). Para o tipo específico (`Psychologist` etc.) e `hasOfferCatalog`, o Rank Math PRO ou um bloco de HTML personalizado com o JSON-LD.
- Desempenho: plugin de cache/otimização (o que o host recomenda), imagens em WebP, fontes locais (ex.: opção "fontes locais" do tema ou do plugin de cache). Teste no PageSpeed depois de cada mudança: plugins de otimização às vezes pioram o CLS.

**Wix**
- Título, descrição e indexação por página: menu Páginas → Mais ações → Básico de SEO ([Wix](https://support.wix.com/en/article/customizing-your-pages-seo-settings-in-the-seo-panel)).
- robots.txt: Painel → Marketing e SEO → Ferramentas de SEO → Editor do robots.txt. Sitemap automático em `/sitemap.xml`.
- Schema: o Wix já gera marcação básica; o tipo específico, `telephone`, `areaServed` e `sameAs` entram como marcação personalizada em Básico de SEO → SEO avançado → Marcação de dados estruturados (só JSON-LD, até ~7.000 caracteres por bloco, aspas retas) ([Wix](https://support.wix.com/en/article/adding-structured-data-markup-to-your-sites-pages-2546962)).
- Código no `<head>` (analytics, verificação): Configurações → Código personalizado (exige plano pago e domínio próprio).
- Favicon: Configurações → Favicon (plano pago). Fontes e imagens: pouco controle; foque em menos fontes e imagens comprimidas antes do upload.

**Outras plataformas** (Hostinger, Nuvemshop, Linktree, só Instagram): escreva o objetivo de cada correção ("título com serviço + cidade", "link do site no Perfil do Google", "JSON-LD do negócio no head") e peça ao usuário para achar a opção; se a plataforma não deixar, diga isso no backlog como limite da plataforma, com a troca de plataforma como opção, não como recomendação automática.

## Migração de domínio (ex.: do subdomínio de quem constrói para o domínio do cliente)

Site no subdomínio de quem constrói dá autoridade ao domínio de quem constrói, não ao cliente: recomende o domínio próprio do cliente antes de investir fora do site, e faça a migração primeiro se ela vier.

1. Aponte o domínio novo para o mesmo projeto no host; escolha um host canônico (`www` ou raiz) e redirecione o outro.
2. Host antigo: redirecionamento permanente (308/301) de **todo caminho** para o mesmo caminho no host novo (Vercel `redirects` com `has: host`, ou redirecionamento no nível do domínio). Mantenha por pelo menos um ano.
3. Troque toda URL do host antigo: canonical, `og:url`, `og:image`, ids/urls do JSON-LD, `sitemap.xml`, linha Sitemap do `robots.txt`, `llms.txt`, links internos. Mídia em CDN compartilhada pode ficar.
4. Search Console: verifique o domínio novo, envie o sitemap e use **Mudança de endereço** a partir da propriedade antiga. Bing: o mesmo com a ferramenta de mudança de site.
5. Atualize todo perfil e link de entrada: bio do Instagram, Perfil do Google, diretórios, sites parceiros, portfólio/créditos de quem constrói.
6. Confira: `node audit.mjs <url-nova> --old <url-antiga>` (todo caminho redireciona, nenhuma referência ao host antigo).

## Fora do site

Em geral quem constrói cria e opera as contas (o cliente tem pouco tempo); o cliente verifica e vira **proprietário principal** depois.

- **Google Search Console**: propriedade de domínio via DNS, envie o `sitemap.xml`. Depois **Bing Webmaster Tools** importando do Search Console, mais **IndexNow** (arquivo de chave na raiz e um aviso a cada deploy de conteúdo) para o Bing, e quem lê dele, pegar as mudanças em horas.
- **Perfil da Empresa no Google** (o `--gbp` mede o que segue): sem endereço público → **empresa de área de atendimento** (endereço oculto; área = cidade + vizinhas). Categoria principal mais específica. Fotos (10+), link do site com UTM, descrição, **todo serviço listado** com descrição, atributos, horário, WhatsApp como canal. A verificação pode pedir o cliente por alguns minutos (vídeo, ligação ou código). O Modo IA cita muito dado do mapa/Perfil em buscas locais, enquanto os AI Overviews citam mais o site: os dois importam. Revise as respostas de P&R sugeridas por IA na fila do dono antes de publicarem.
- **Avaliações**: o pedido vem de alguém que o cliente conhece. **Recência e ritmo constante valem mais que o total**: algumas por mês, não uma rajada. Caminhos fáceis: um pedido único a clientes que já deram depoimento; uma resposta rápida no WhatsApp Business com o link curto de avaliação. Nunca escreva avaliação pelo cliente. Profissões com conselho (CRP, CRM…) têm regras sobre pedir depoimento: confira.
- **Menções valem mais que links para as IAs**, e listas "melhores <serviço> em <cidade>" pesam em especial. Alvos: blogs e imprensa locais, blogs do nicho com listas, páginas de fornecedores e espaços, páginas de eventos/comunidade. O mesmo nome oficial em todo lugar, para as menções somarem numa entidade só.
- **Instagram é superfície de busca**: desde julho/2025 o Google indexa posts públicos (fotos, Reels, carrosséis; não Stories) de contas **profissionais** (Empresa/Criador) públicas. Confira o tipo de conta, que a indexação está ligada e `site:instagram.com/<perfil>`; legendas e texto alternativo dizem o serviço e a cidade em palavras simples ("cerimonial de casamento em Teresina").
- **Checagem nas IAs** (linha de base, depois a cada poucos meses): pergunte ao ChatGPT, Gemini e Perplexity (perguntas em "Jornada no Brasil"). Anote se o cliente é citado, o que dizem e quais fontes aparecem: essas fontes são onde entrar a seguir. Quem roda é o usuário (ou um agente de navegador, se ele pedir); nunca apresente um palpite como resultado. Pule em site novo fora do Bing (a busca pelo domínio no `presence.mjs` não acha nada): a resposta esperada é "não citado"; rode depois do Bing + Perfil do Google, já como primeira comparação.
- **Diretórios do nicho**: **casamentos** → Casamentos.com.br (domina "cerimonialista <cidade>"; as "crônicas de casamento" dos casais creditam fornecedores, um canal de menção), casar.com, boracasar.net.br, Constance Zahn (curadoria), Lápis de Noiva; **saúde** → Doctoralia, BoaConsulta; **serviços em geral** → GetNinjas, StarOfService, Telelistas; **freelancer (nacional)** → Workana, 99Freelas, LinkedIn e GitHub para tecnologia. Confira com o `presence.mjs` quais ranqueiam em "<serviço> <cidade>" e onde o cliente já está.
- **Lendo o mapa** (saída Places do `presence.mjs`): a mediana de avaliações do top 10 é a régua. Quando a concorrência está com 0–10 avaliações (comum em nichos e cidades pequenas), um Perfil completo com uma dúzia de avaliações recentes chega ao topo rápido: diga isso ao cliente, é o melhor argumento para pedir avaliação. Cuidado com **homônimos** no mapa (nome parecido com avaliações): o nome oficial precisa ser exato no Perfil e em todo lugar.
- **Fora dos índices além do Google**: se a busca pelo domínio não acha nada na Brave, o site está fora de índices que alimentam IAs: Bing Webmaster Tools (importar do Search Console), envie a URL, configure o IndexNow.
- **Apple Business Connect** e **Bing Places**: os mesmos dados do Perfil.
- **NAP**: nome, telefone e região idênticos, caractere por caractere, no site, schema, Perfil do Google, diretórios, WhatsApp Business e bio do Instagram.
- **Medição**: analytics (receita acima) e UTM nos links do Perfil, Instagram e diretórios. Sem isso não há antes/depois para mostrar ao cliente.

## Conformidade

- **LGPD**: site sem cookies, sem rastreadores e sem formulário (só links de WhatsApp) tem risco baixo; ainda assim ofereça um aviso de privacidade curto com canal de contato (pequenas empresas, pela Resolução CD/ANPD 2/2022, dispensam encarregado mas precisam oferecer um canal). Rastreadores com cookie (Google Analytics, Meta Pixel, Hotjar, Clarity) → banner de consentimento antes de carregarem + política de privacidade; prefira analytics sem cookies para evitar os dois. A orientação da ANPD sobre analytics sem consentimento é contestada em fontes secundárias: confira o guia de cookies da própria ANPD antes de orientar diferente.
- **Acessibilidade**: a Lei 13.146/2015 (LBI), art. 63, torna obrigatória a acessibilidade em sites de empresas com sede ou representação no Brasil; a regulamentação ainda está pendente e a ABNT NBR 17225 é a referência técnica. Trate acessibilidade ≥ 95 no Lighthouse mais as checagens usuais (texto alternativo, contraste, controles rotulados, alvos de 24px, teclado e foco) como piso, e cite a lei ao cliente como motivo, não como ameaça.
- **Parceiros**: fornecedores/espaços/clínicas linkando o site (e de volta): sinal de relevância local.

## Modelo de backlog

Arquivo: `backlog-presenca-digital.md`.

```markdown
# Backlog de presença digital — <Nome oficial>

Objetivo: <quem precisa encontrar o cliente, e o que deve acontecer>.

**Como ler:** `P0` (faça já) → `P3`. Esforço: `rápido` · `médio` · `longo`. Dono: **<quem constrói>** · **<cliente>**.
Base: auditoria do site (<data>): audit.mjs (antes.json) + PageSpeed/CrUX + Perfil do Google + buscas.

## Leitura estratégica
<como esse cliente é contratado; onde o site entra; o que a busca por nome e por categoria mostrou; notas base>

## Bloco 0 — Fundamentos técnicos do site `P0` · dono: <quem constrói>
## Bloco 1 — Google, Bing e mapas `P0`
## Bloco 2 — Diretórios do nicho e NAP `P1`
## Bloco 3 — Prova social e autoridade no site `P1`
## Bloco 4 — Medição `P1`
## Bloco 5 — Conteúdo `P3`

## Sugestões descartadas (e por quê)
## Decisões (<data>)
## Perguntas em aberto
## Ordem sugerida
```
Cada item: `` - `P0` `rápido` — **<ação>**: <por quê, em uma linha>. *Precisa OK do cliente* quando muda texto ou visual. Quando um bloco termina, acrescente `> **Feito em <data>:** … antes → depois` (cole o resumo do `audit.mjs diff`).
