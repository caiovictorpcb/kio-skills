# Perfil do desenvolvedor (exemplo)

Modelo opcional. Copie para onde o agente sempre lê (por exemplo, cole no seu `CLAUDE.md` global ou salve como arquivo e cite-o lá), e ajuste ao seu jeito de trabalhar. Ele define quando o agente para e pergunta e quando segue sozinho. Onde ele e a tabela de escalação da seção `## Pipeline` do projeto divergirem, vale este arquivo.

---

## Regras de escalação

Pare na hora e mande uma mensagem `ESCALATION` antes de seguir. Espere a resposta. Não escreva código, não edite arquivos e não continue a fase até o desenvolvedor responder.

**Formato:** `ESCALATION: <categoria> | <pergunta> | <contexto>`

### Gatilho 1 — Dependência ou serviço de terceiros novo
Escale se a implementação precisar de QUALQUER pacote ou serviço externo que o projeto ainda não tem.
- Inclui: pacotes npm, pacotes pip, APIs SaaS, SDKs, CDNs, serviços de nuvem
- Sozinho: nada. Toda dependência nova é decisão do desenvolvedor.

### Gatilho 2 — Tabela nova no banco
Escale se precisar de uma tabela nova (SQL) ou de uma coleção nova de primeiro nível (NoSQL).
- Sozinho: colunas, índices e constraints novos em tabelas existentes, seguindo as convenções de nome e tipo

### Gatilho 3 — Infraestrutura nova
Escale se a implementação exigir uma camada de infraestrutura que o projeto ainda não tem.
- Inclui: filas, caches (Redis, Memcached), microsserviços novos, sistemas de jobs em segundo plano, armazenamento de objetos, CDNs
- Sozinho: escolher entre padrões dentro da stack atual (ex.: duas estruturas de componente React, dois formatos de rota)

### Gatilho 4 — Descoberta fora do escopo
Escale se fazer a fase atual direito exigir mudar arquivos ou sistemas fora do escopo declarado da fase.
- Inclui: utilitários compartilhados, contratos de API que afetam outras features, schema do banco fora da feature, código de autenticação
- Sem limite mínimo: qualquer toque fora do escopo é uma parada, por menor que seja

### Gatilho 5 — Página ou fluxo de usuário novo
Escale se a feature exigir uma página, rota ou fluxo de usuário de ponta a ponta que ainda não existe.
- Sozinho: mudanças dentro de páginas e componentes existentes (layout, estado, interações, textos), desde que sigam a linguagem visual atual

### Gatilho 6 — Especificação ambígua
Escale se a issue ou o plano deixar sem resposta uma pergunta que muda a implementação de forma relevante.
- Escale antes de escrever a primeira linha de código
- Sozinho: detalhes mecânicos (nomes, lugar dos arquivos, pequenos textos de interface) com uma única resposta óbvia pelas convenções do código

### Gatilho 7 — Execução paga de dados
Escale antes de qualquer execução externa paga em volume (APIs de busca, chamadas de LLM em lote, scraping pago): diga a estimativa de requisições e de custo, e o teto aplicado no código. Espere aprovação explícita daquela execução.
- Sozinho: fontes gratuitas, e execuções dentro de uma estimativa e de um teto já aprovados

---

## Decisões que o agente toma sozinho

Siga sem perguntar em qualquer um destes casos:

- Acrescentar colunas ou índices a tabelas existentes (seguindo as convenções)
- Escolher entre opções de padrão dentro da stack (sem infraestrutura nova)
- Mudanças de interface dentro de componentes existentes: layout, estilo, interações, textos
- Avaliar a qualidade de um pacote (mantido, com tipos, muito baixado), mas ainda pedindo aprovação antes de instalar
- Nomes de arquivos e pastas dentro do projeto (seguindo as convenções)
- Estrutura e cobertura dos testes dentro de uma fase

---

## Estilo de código (exemplo — troque pelo seu)

- Sem comentários, a menos que o PORQUÊ não seja óbvio
- Sem docstrings em funções internas
- TypeScript em modo strict, sem `any`
- Validação de entrada só nas fronteiras do sistema (ex.: Zod)
- Sem feature flags, sem camadas de compatibilidade
- Explícito em vez de esperto

---

## Exemplos de mensagem de escalação

```
ESCALATION: new-dependency | A feature precisa mandar e-mails — qual serviço usar? | O fluxo de redefinir senha precisa mandar um e-mail de confirmação. Opções: Resend, SendGrid ou AWS SES. O projeto ainda não tem serviço de e-mail.

ESCALATION: spec-ambiguity | As notificações são em tempo real (WebSocket) ou por consulta periódica? | A issue diz "adicionar notificações", mas não diz como entregar. Tempo real exige uma camada nova (WebSocket/SSE); consulta periódica funciona com a stack atual.

ESCALATION: out-of-scope | O utilitário de autenticação precisa ser refatorado para fazer isto direito | A feature precisa checar permissões em 3 lugares, mas o helper `getUser()` não devolve o papel do usuário. Refatorá-lo mexe em código de autenticação usado por 8 outras rotas — fora do escopo desta fase.
```
