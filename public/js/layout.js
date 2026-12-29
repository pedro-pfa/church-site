// public/js/layout.js
document.addEventListener("DOMContentLoaded", () => {
  const cabecalhoContainer = document.getElementById("cabecalho-site");
  const rodapeContainer = document.getElementById("rodape-site");

  const caminho = window.location.pathname;
  const paginaAtual = caminho.split("/").pop() || "index.html";

  const linksNavegacao = [
    { href: "index.html", texto: "Início" },
    { href: "bulletins.html", texto: "Boletins" },
    { href: "slides.html", texto: "Slides" },
    { href: "testemunhos.html", texto: "Testemunhos & Oração" },
    { href: "info.html", texto: "Informações" },
    { href: "admin.html", texto: "Entrar" }
  ];

  const linksHtml = linksNavegacao
    .map(link => {
      const ativo = paginaAtual === link.href ? "ativo" : "";
      const especial = link.href === "admin.html" ? "navegacao__link--entrar" : "";
      return `<a href="${link.href}" class="navegacao__link ${ativo} ${especial}">${link.texto}</a>`;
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

          <button class="navegacao__toggle" id="menu-toggle" aria-label="Abrir menu" aria-expanded="false">
            <span></span>
            <span></span>
            <span></span>
          </button>

          <nav class="navegacao" id="menu-principal" aria-label="Navegação principal">
            ${linksHtml}
          </nav>
        </div>
      </header>
    `;

    // Lógica do menu hambúrguer
    const toggle = document.getElementById("menu-toggle");
    const menu = document.getElementById("menu-principal");

    if (toggle && menu) {
      toggle.addEventListener("click", () => {
        const aberto = menu.classList.toggle("navegacao--aberta");
        toggle.classList.toggle("navegacao__toggle--ativo", aberto);
        toggle.setAttribute("aria-expanded", aberto ? "true" : "false");
      });
    }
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