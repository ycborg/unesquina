# CT Unesquina · Eventos (frontend)

Agenda de eventos acadêmicos do Centro de Tecnologia da Unesquina, uma universidade fictícia.
Trabalho final de Desenvolvimento Web, feito por Ycaro Gabriell Borges e Icaro Moura Siani.

- **Site:** https://ycborg.github.io/unesquina/
- **API:** https://api-unesquina.duckdns.org ([repositório do backend](https://github.com/ycborg/unesquina-api))

## O que faz

- Lista os eventos (`GET /eventos`), com filtros de próximos e encerrados e uma contagem regressiva até o próximo evento.
- Cadastra eventos (`POST /eventos`) e mostra ao lado o JSON que será enviado para a API.

## Arquivos

| Arquivo | Papel |
| --- | --- |
| `index.html` | Estrutura da página |
| `style.css` | Visual (tema escuro, ingressos, responsivo) |
| `script.js` | Integração com a API via `fetch` |
| `chuva.css`, `chuva.js` | Detalhe decorativo de binários no topo |
| `favicon.svg` | Ícone da aba |

## Rodar localmente

Sirva a pasta com qualquer servidor estático, por exemplo:

```bash
python -m http.server 5520
```

Em `localhost` o `script.js` usa a API local (`http://localhost:3010`); em qualquer outro endereço, usa a API pública.
