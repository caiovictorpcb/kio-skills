> **Prefer English? [Click here](README.en.md).**

# kio-skills

Plugins para o Claude Code, para qualquer dev que quer construir com IA. Cada plugin é separado: instale só o que quiser. As instruções das skills são em português.

## Plugins

| Plugin | Para que serve |
|---|---|
| [kio-pipeline](plugins/kio-pipeline/) | Fluxo de desenvolvimento com IA, do começo ao PR: entrevista sobre a ideia, PRD com go/no-go, plano em fatias verticais, build por fases com critérios de pronto e hooks de segurança, e PR. |
| [site-audit-br](plugins/site-audit-br/) | Audita e corrige o site de um negócio local: SEO, GEO (busca por IA), desempenho e Perfil da Empresa no Google. Escreve um backlog priorizado e mede antes/depois. |

## Instalação

No Claude Code:

```
/plugin marketplace add caiovictorpcb/kio-skills
/plugin install kio-pipeline@kio-skills
/plugin install site-audit-br@kio-skills
```

Instale só os que quiser.

Para atualizar depois: `/plugin marketplace update kio-skills`.

## Autor

Feito por [Caio Victor](https://caiovictor.com.br).

Licença MIT.
