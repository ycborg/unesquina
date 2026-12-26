// CT Unesquina — front-end da agenda de eventos
// Lista: GET /eventos · Cadastro: POST /eventos · Status: GET /health

// ---------- endereço da API ----------
// Rodando no próprio computador (localhost) usa a API local; publicado usa a URL pública.
// A API pública foi desligada depois da entrega do trabalho. Sem URL, o site entra no modo
// demonstração (demo.js). Para testar esse modo em localhost, abra com "?demo" no endereço.
const API_PRODUCAO = "";
const API_LOCAL = "http://localhost:3010";
const EM_LOCALHOST = ["localhost", "127.0.0.1"].includes(location.hostname);
const API_URL = EM_LOCALHOST ? API_LOCAL : API_PRODUCAO;
const MODO_DEMO = !API_URL || new URLSearchParams(location.search).has("demo");

let eventos = [];

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const DIA_MS = 86400000;

const lista = document.getElementById("lista-eventos");
const vazio = document.getElementById("vazio");
const proximo = document.getElementById("proximo");
const form = document.getElementById("form-evento");
const botaoEnviar = form.querySelector("button[type=submit]");
const erro = document.getElementById("erro");
const sucesso = document.getElementById("sucesso");
const jsonPrevia = document.getElementById("json-previa");
const status = document.getElementById("status-api");
const statusTexto = document.getElementById("status-texto");

let filtroAtual = "todos";
let idDestacado = null;
let timerContador = null;

// ---------- comunicação com a API ----------

async function api(caminho, opcoes = {}) {
  if (MODO_DEMO) return apiDemo(caminho, opcoes);
  const resposta = await fetch(API_URL + caminho, {
    ...opcoes,
    headers: { "Content-Type": "application/json", ...(opcoes.headers || {}) },
  });
  const corpo = await resposta.json().catch(() => ({}));
  if (!resposta.ok) {
    const falha = new Error(corpo.erro || `Erro ${resposta.status}`);
    falha.status = resposta.status;
    falha.campos = corpo.campos;
    throw falha;
  }
  return corpo;
}

function marcarStatus(online) {
  if (MODO_DEMO) {
    status.classList.add("status--demo");
    status.title = "A API foi desligada após a entrega do trabalho";
    statusTexto.textContent = "demonstração";
    return;
  }
  status.classList.toggle("status--online", online);
  status.classList.toggle("status--offline", !online);
  statusTexto.textContent = online ? "API online" : "API offline";
}

async function verificarSaude() {
  try {
    await api("/health");
    marcarStatus(true);
  } catch {
    marcarStatus(false);
  }
}

async function carregarEventos() {
  vazio.textContent = "Carregando eventos…";
  vazio.hidden = false;
  try {
    eventos = await api("/eventos");
    marcarStatus(true);
    renderizarLista();
    renderizarProximo();
  } catch {
    marcarStatus(false);
    lista.replaceChildren();
    vazio.textContent = "Não foi possível carregar os eventos. A API está fora do ar?";
    vazio.hidden = false;
    proximo.replaceChildren(
      el("div", "proximo__rotulo", "// próximo evento"),
      el("h3", "", "Sem conexão com a API"),
      el("p", "proximo__meta", "Tente recarregar a página em instantes.")
    );
  }
}

// ---------- datas ----------

// "dd/mm/aaaa" -> Date (meia-noite local)
function paraData(texto) {
  const [dia, mes, ano] = texto.split("/").map(Number);
  return new Date(ano, mes - 1, dia);
}

// "aaaa-mm-dd" (input date) -> "dd/mm/aaaa" (formato da tabela)
function paraTextoBR(iso) {
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

function hoje() {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function diasAte(data) {
  return Math.round((data - hoje()) / DIA_MS);
}

function tagDoEvento(data) {
  const d = diasAte(data);
  if (d < 0) return { texto: "encerrado", classe: "tag--fim" };
  if (d === 0) return { texto: "hoje", classe: "tag--breve" };
  if (d === 1) return { texto: "amanhã", classe: "tag--breve" };
  if (d <= 7) return { texto: `em ${d} dias`, classe: "tag--breve" };
  return { texto: "em breve", classe: "tag--futuro" };
}

// ---------- helpers de DOM (sempre textContent, nunca innerHTML com dados) ----------

function el(tag, classe, texto) {
  const n = document.createElement(tag);
  if (classe) n.className = classe;
  if (texto !== undefined) n.textContent = texto;
  return n;
}

// ---------- cards ----------

function criarIngresso(evento) {
  const data = paraData(evento.data_evento);
  const tag = tagDoEvento(data);

  const li = el("li", "ingresso");
  if (tag.classe === "tag--fim") li.classList.add("ingresso--encerrado");
  if (evento.id === idDestacado) li.classList.add("ingresso--novo");

  const canhoto = el("div", "ingresso__canhoto");
  canhoto.append(
    el("span", "ingresso__dia", String(data.getDate()).padStart(2, "0")),
    el("span", "ingresso__mes", `${MESES[data.getMonth()]} ${data.getFullYear()}`),
    el("span", "ingresso__semana", SEMANA[data.getDay()])
  );

  const corpo = el("div", "ingresso__corpo");
  corpo.append(
    el("span", `ingresso__tag ${tag.classe}`, tag.texto),
    el("h3", "", evento.titulo),
    el("p", "ingresso__descricao", evento.descricao || "Sem descrição."),
    el("p", "ingresso__local", evento.local)
  );

  li.append(canhoto, corpo);
  return li;
}

function ordenar(itens) {
  // próximos primeiro (mais perto no topo), encerrados depois (mais recente primeiro)
  const agora = hoje();
  return [...itens].sort((a, b) => {
    const da = paraData(a.data_evento), db = paraData(b.data_evento);
    const pa = da < agora, pb = db < agora;
    if (pa !== pb) return pa ? 1 : -1;
    return pa ? db - da : da - db;
  });
}

function renderizarLista() {
  const agora = hoje();
  const proximos = eventos.filter((e) => paraData(e.data_evento) >= agora);
  const encerrados = eventos.filter((e) => paraData(e.data_evento) < agora);

  document.getElementById("n-todos").textContent = eventos.length;
  document.getElementById("n-proximos").textContent = proximos.length;
  document.getElementById("n-encerrados").textContent = encerrados.length;

  const visiveis = { todos: eventos, proximos, encerrados }[filtroAtual];
  lista.replaceChildren(...ordenar(visiveis).map(criarIngresso));
  vazio.textContent = "Nenhum evento nesse filtro.";
  vazio.hidden = visiveis.length > 0;
}

// ---------- destaque "próximo evento" com contagem regressiva ----------

function renderizarProximo() {
  clearInterval(timerContador);
  const futuros = ordenar(eventos).filter((e) => paraData(e.data_evento) >= hoje());

  if (futuros.length === 0) {
    proximo.replaceChildren(
      el("div", "proximo__rotulo", "// próximo evento"),
      el("h3", "", "Nenhum evento marcado"),
      el("p", "proximo__meta", "Que tal cadastrar o primeiro?")
    );
    return;
  }

  const ev = futuros[0];
  const data = paraData(ev.data_evento);
  const tag = tagDoEvento(data);

  const rotulo = el("div", "proximo__rotulo");
  rotulo.append(el("span", "", "// próximo evento"), el("b", "", tag.texto));

  const contador = el("div", "contador");
  const partes = ["dias", "horas", "min"].map((nome) => {
    const caixa = el("div");
    const valor = el("strong", "", "00");
    caixa.append(valor, el("span", "", nome));
    contador.append(caixa);
    return valor;
  });

  proximo.replaceChildren(
    rotulo,
    el("h3", "", ev.titulo),
    el("p", "proximo__meta", `${ev.data_evento} · ${ev.local}`),
    contador
  );

  // no próprio dia não há o que contar: mostra um aviso no lugar dos zeros
  if (diasAte(data) === 0) {
    contador.replaceWith(el("p", "proximo__hoje", "> acontece hoje. Contamos com sua presença!"));
    return;
  }

  // conta até a meia-noite do dia do evento (a tabela não tem horário)
  const atualizar = () => {
    const resto = Math.max(0, data - new Date());
    const d = Math.floor(resto / DIA_MS);
    const h = Math.floor((resto % DIA_MS) / 3600000);
    const m = Math.floor((resto % 3600000) / 60000);
    [d, h, m].forEach((v, i) => (partes[i].textContent = String(v).padStart(2, "0")));
  };
  atualizar();
  timerContador = setInterval(atualizar, 30000);
}

// ---------- prévia do JSON que vai para a API ----------

function dadosDoFormulario() {
  const dados = Object.fromEntries(new FormData(form));
  return {
    titulo: dados.titulo.trim(),
    descricao: dados.descricao.trim(),
    data_evento: dados.data_evento ? paraTextoBR(dados.data_evento) : "",
    local: dados.local.trim(),
  };
}

function atualizarJson() {
  const corpo = dadosDoFormulario();
  const linhas = [el("span", "", "{\n")];
  const chaves = Object.keys(corpo);
  chaves.forEach((k, i) => {
    linhas.push(el("span", "", "  "), el("span", "k", `"${k}"`), el("span", "", ": "));
    linhas.push(corpo[k] ? el("span", "s", JSON.stringify(corpo[k])) : el("span", "v", '""'));
    linhas.push(el("span", "", i < chaves.length - 1 ? ",\n" : "\n"));
  });
  linhas.push(el("span", "", "}"));
  jsonPrevia.replaceChildren(...linhas);
}

// ---------- eventos da página ----------

document.querySelectorAll(".filtro").forEach((botao) => {
  botao.addEventListener("click", () => {
    filtroAtual = botao.dataset.filtro;
    document.querySelectorAll(".filtro").forEach((b) => {
      const ativo = b === botao;
      b.classList.toggle("ativo", ativo);
      b.setAttribute("aria-selected", String(ativo));
    });
    renderizarLista();
  });
});

form.addEventListener("input", atualizarJson);

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const corpo = dadosDoFormulario();
  sucesso.hidden = true;

  if (!corpo.titulo || !corpo.data_evento || !corpo.local) {
    erro.textContent = "Preencha título, data e local.";
    erro.hidden = false;
    return;
  }
  erro.hidden = true;

  botaoEnviar.disabled = true;
  botaoEnviar.textContent = "Enviando…";
  try {
    const novo = await api("/eventos", { method: "POST", body: JSON.stringify(corpo) });
    eventos.push(novo);
    idDestacado = novo.id;
    form.reset();
    atualizarJson();
    renderizarLista();
    renderizarProximo();
    marcarStatus(true);
    sucesso.textContent = MODO_DEMO
      ? `"${novo.titulo}" entrou na agenda, só neste navegador.`
      : `201 Created · "${novo.titulo}" entrou na agenda.`;
    sucesso.hidden = false;
  } catch (falha) {
    if (falha.campos) {
      erro.textContent = Object.values(falha.campos).join(" ");
    } else if (falha.status) {
      erro.textContent = falha.message;
    } else {
      marcarStatus(false);
      erro.textContent = "Sem conexão com a API. Tente de novo em instantes.";
    }
    erro.hidden = false;
  } finally {
    botaoEnviar.disabled = false;
    botaoEnviar.textContent = "Cadastrar evento";
  }
});

// ---------- início ----------

document.getElementById("ano").textContent = new Date().getFullYear();
document.getElementById("aviso-demo").hidden = !MODO_DEMO;
atualizarJson();
carregarEventos();
if (!MODO_DEMO) setInterval(verificarSaude, 60000);
