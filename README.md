> **Prefer English? [Click here](README.en.md).**

# kio-skills

Plugins para o Claude Code, para qualquer dev que quer construir com IA. Cada plugin é separado: instale só o que quiser. As instruções das skills são em português.

## Plugins

### [kio-pipeline](plugins/kio-pipeline/)

Você descreve uma ideia e a IA te entrevista, escreve o plano, constrói em fases pequenas e testadas e abre o PR para você revisar. Travas de segurança impedem que ela vaze senhas ou apague o que não deve.

<a href="plugins/kio-pipeline/"><img src="plugins/kio-pipeline/assets/fluxo.png" alt="kio-pipeline: da ideia ao merge, com IA" width="480"></a>

[Ver o plugin →](plugins/kio-pipeline/)

### [site-audit-br](plugins/site-audit-br/)

Confere se o site de um negócio local aparece bem no Google e nas respostas do ChatGPT, Claude e Gemini. Mostra o que corrigir primeiro, corrige depois da sua aprovação e mede o antes e o depois.

<a href="plugins/site-audit-br/"><img src="plugins/site-audit-br/assets/fluxo.png" alt="site-audit-br: seu site no Google e nas IAs" width="480"></a>

[Ver o plugin →](plugins/site-audit-br/)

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
