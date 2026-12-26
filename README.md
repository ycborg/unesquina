# CT Unesquina · Eventos (frontend)

Agenda de eventos acadêmicos do Centro de Tecnologia da Unesquina, uma universidade fictícia.
Trabalho final de Desenvolvimento Web, feito por Ycaro Gabriell Borges e Icaro Moura Siani.

- **Site:** https://ycborg.github.io/unesquina/
- **Backend:** [ycborg/unesquina-api](https://github.com/ycborg/unesquina-api) (Node.js, Express e PostgreSQL)

> **Modo demonstração.** A API ficou no ar durante a entrega e foi desligada depois da nota.
> O site publicado mostra eventos de exemplo, e o que você cadastrar fica salvo só no seu navegador.

![Página inicial, com o próximo evento e a contagem regressiva](docs/pagina-inicial.png)

![Cadastro de evento, com a prévia do JSON enviado](docs/cadastro.png)

As imagens são da versão entregue, ligada à API.

## O que faz

- Lista os eventos (`GET /eventos`), com filtros de próximos e encerrados e uma contagem regressiva até o próximo evento.
- Cadastra eventos (`POST /eventos`) e mostra ao lado o JSON que será enviado para a API.

## Arquivos

| Arquivo | Papel |
| --- | --- |
| `index.html` | Estrutura da página |
| `style.css` | Visual (tema escuro, ingressos, responsivo) |
| `script.js` | Integração com a API via `fetch` |
| `demo.js` | Modo demonstração: responde no lugar da API |
| `chuva.css`, `chuva.js` | Detalhe decorativo de binários no topo |
| `favicon.svg` | Ícone da aba |

## Rodar localmente

Sirva a pasta com qualquer servidor estático, por exemplo:

```bash
python -m http.server 5520
```

Em `localhost` o site usa a API local (`http://localhost:3010`), que sobe com o `docker compose` do [backend](https://github.com/ycborg/unesquina-api).
Sem o backend, abra `http://localhost:5520/?demo` para usar o modo demonstração.

Para ligar o site publicado a uma API, preencha `API_PRODUCAO` no `script.js`.
