// Chuva de binários: poucas colunas paradas no topo, alinhadas ao quadriculado, só decorativas.
// Para desfazer, basta tirar o <link> e o <script> da chuva no index.html.
(() => {
  const CELULA = 48; // largura da célula do quadriculado (style.css)
  const COLUNAS = 4;

  const area = document.querySelector(".hero");
  if (!area) return;

  const bit = () => (Math.random() < 0.5 ? "0" : "1");

  const camada = document.createElement("div");
  camada.className = "chuva";
  camada.setAttribute("aria-hidden", "true");

  // células distintas, com pelo menos 2 células de distância entre si
  const total = Math.floor(area.clientWidth / CELULA);
  const quantas = Math.min(COLUNAS, Math.floor(total / 4));
  const usadas = [];
  for (let tentativa = 0; usadas.length < quantas && tentativa < 100; tentativa++) {
    const c = Math.floor(Math.random() * total);
    if (usadas.every((u) => Math.abs(u - c) > 2)) usadas.push(c);
  }

  for (const c of usadas) {
    const coluna = document.createElement("span");
    coluna.className = "chuva__coluna";
    coluna.textContent = Array.from({ length: 10 + Math.floor(Math.random() * 10) }, bit).join("\n");
    coluna.style.left = `${c * CELULA}px`;
    coluna.style.top = `${Math.round(Math.random() * 35)}%`; // altura variada, parada
    camada.append(coluna);
  }

  area.prepend(camada);
})();
