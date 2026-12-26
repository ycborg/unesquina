// Modo demonstração: responde no lugar da API, sem servidor nem banco.
// Usado quando não há API publicada (veja API_PRODUCAO no script.js).
// Os eventos de exemplo têm data relativa a hoje, para sempre haver próximos e encerrados.
// O que o visitante cadastra fica só no localStorage do navegador dele.

const apiDemo = (() => {
  const CHAVE = "unesquina:eventos";

  const EXEMPLOS = [
    { dias: -13, titulo: "Semana da Engenharia", descricao: "Evento com palestras e atividades sobre inovação e tecnologia na engenharia.", local: "Auditório Central" },
    { dias: -6, titulo: "Workshop de Inteligência Artificial", descricao: "Workshop introdutório sobre aplicações de inteligência artificial.", local: "Laboratório 3" },
    { dias: 4, titulo: "Jornada de Desenvolvimento Web", descricao: "Apresentação de tecnologias e ferramentas para desenvolvimento de aplicações Web.", local: "Bloco B" },
    { dias: 11, titulo: "Hackathon Unesquina", descricao: "48 horas de desenvolvimento em equipes, com mentoria de professores do CT.", local: "Laboratório 1" },
    { dias: 18, titulo: "Minicurso de Docker e Containers", descricao: "Introdução prática a containers, imagens e Docker Compose para projetos Web.", local: "Laboratório 2" },
  ];

  // hoje + n dias em "dd/mm/aaaa" (o formato da tabela); domingo passa para segunda
  function dataEm(dias) {
    const d = new Date();
    d.setDate(d.getDate() + dias);
    if (d.getDay() === 0) d.setDate(d.getDate() + 1);
    return [d.getDate(), d.getMonth() + 1].map((n) => String(n).padStart(2, "0")).join("/") + `/${d.getFullYear()}`;
  }

  // O navegador pode bloquear o localStorage: aí os cadastros valem só até recarregar a página.
  function ler() {
    try {
      const salvos = JSON.parse(localStorage.getItem(CHAVE));
      return Array.isArray(salvos)
        ? salvos.filter((e) => e && typeof e.titulo === "string" && /^\d{2}\/\d{2}\/\d{4}$/.test(e.data_evento))
        : [];
    } catch {
      return [];
    }
  }

  const cadastrados = ler();

  function gravar() {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(cadastrados));
    } catch { /* segue só em memória */ }
  }

  // Mesmas rotas e respostas da API de verdade
  return async function (caminho, { method = "GET", body } = {}) {
    if (caminho === "/eventos" && method === "POST") {
      const novo = { id: Date.now(), ...JSON.parse(body) };
      cadastrados.push(novo);
      gravar();
      return novo;
    }
    if (caminho === "/eventos") {
      const exemplos = EXEMPLOS.map(({ dias, ...evento }, i) => ({ id: i + 1, ...evento, data_evento: dataEm(dias) }));
      return [...exemplos, ...cadastrados];
    }
    return { status: "demo" };
  };
})();
