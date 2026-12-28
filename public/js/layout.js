// public/js/layout.js
// Injeta o cabeçalho e o rodapé institucional em todas as páginas

document.addEventListener("DOMContentLoaded", () => {
  const cabecalhoContainer = document.getElementById("cabecalho-site");
  const rodapeContainer = document.getElementById("rodape-site");

  // Descobrir a página atual para ativar o link certo no menu
  const caminho = window.location.pathname;
  const paginaAtual = caminho.split("/").pop() || "index.html";

  const linksNavegacao = [
    { href: "index.html", texto: "Início" },
    { href: "bulletins.html", texto: "Boletins" },
    { href: "slides.html", texto: "Slides" },
    { href: "testemunhos.html", texto: "Testemunhos & Oração" },
    { href: "info.html", texto: "Informações" }
  ];

  const linksHtml = linksNavegacao
    .map(link => {
      const ativo = paginaAtual === link.href ? "ativo" : "";
      return `<a href="${link.href}" class="navegacao__link ${ativo}">${link.texto}</a>`;
    })
    .join("");

  if (cabecalhoContainer) {
    cabecalhoContainer.innerHTML = `
      <header class="cabecalho">
        <div class="cabecalho__conteudo">
          <a href="index.html" class="cabecalho__marca">
            <img src="imagens/logo-terceira-igreja.png" alt="Logo TIBL" class="cabecalho__logo" />
            <div>
              <h1 class="cabecalho__titulo">Terceira Igreja Batista de Luanda</h1>
              <p class="cabecalho__subtitulo">Central de Materiais de Pregação</p>
            </div>
          </a>
          <nav class="navegacao" aria-label="Navegação principal">
            ${linksHtml}
          </nav>
        </div>
      </header>
    `;
  }

  if (rodapeContainer) {
    const ano = new Date().getFullYear();
    rodapeContainer.innerHTML = `
      <footer class="rodape">
        <div class="rodape__conteudo">
          <p class="rodape__texto">&copy; ${ano} Terceira Igreja Batista de Luanda — Central de Materiais de Pregação</p>
          <p class="rodape__subtexto">"Tudo quanto fizerdes, fazei-o de todo o coração, como para o Senhor." — Colossenses 3:23</p>
        </div>
      </footer>
    `;
  }
});