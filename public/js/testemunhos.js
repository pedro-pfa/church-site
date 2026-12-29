import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, onSnapshot, query, orderBy }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCDMqq4TV2SR71hg7Re6V227qnRZkTcNsw",
  authDomain: "tibl-feed.firebaseapp.com",
  projectId: "tibl-feed",
  storageBucket: "tibl-feed.firebasestorage.app",
  messagingSenderId: "48534716200",
  appId: "1:48534716200:web:3f5e0d98feda70781d5a1d"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const feedLista = document.getElementById("feed-lista");
const filtros = document.querySelectorAll(".feed-filtro");

let filtroAtual = "todos";
let publicacoes = [];

function formatarDataHora(iso) {
  if (!iso) return "";
  const data = new Date(iso);
  if (isNaN(data)) return "";
  const dia = String(data.getDate()).padStart(2, "0");
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const ano = data.getFullYear();
  const hora = String(data.getHours()).padStart(2, "0");
  const min = String(data.getMinutes()).padStart(2, "0");
  return `${dia}/${mes}/${ano} às ${hora}:${min}`;
}

function renderizar() {
  const listaFiltrada = filtroAtual === "todos"
    ? publicacoes
    : publicacoes.filter(p => p.tipo === filtroAtual);

  if (listaFiltrada.length === 0) {
    feedLista.innerHTML = `<p class="secao-subtitulo">Ainda não há publicações${filtroAtual !== "todos" ? " deste tipo" : ""}.</p>`;
    return;
  }

  feedLista.innerHTML = listaFiltrada.map(p => {
    const ehTestemunho = p.tipo === "testemunho";
    const badgeClasse = ehTestemunho ? "badge--testemunho" : "badge--oracao";
    const badgeTexto = ehTestemunho ? "Testemunho" : "Pedido de Oração";
    const autor = p.autor && p.autor.trim() ? p.autor.trim() : "Anónimo";

    return `
      <article class="feed-post">
        <div class="feed-post__topo">
          <span class="badge ${badgeClasse}">${badgeTexto}</span>
          <span class="feed-post__data">${formatarDataHora(p.criadoEm)}</span>
        </div>
        <p class="feed-post__autor">${autor}</p>
        <p class="feed-post__texto">${p.texto}</p>
      </article>
    `;
  }).join("");
}

const q = query(collection(db, "publicacoes"), orderBy("criadoEm", "desc"));
onSnapshot(q, (snap) => {
  publicacoes = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  renderizar();
}, (err) => {
  console.error(err);
  feedLista.innerHTML = `<p class="secao-subtitulo">Não foi possível carregar as publicações.</p>`;
});

filtros.forEach(btn => {
  btn.addEventListener("click", () => {
    filtroAtual = btn.dataset.filtro;
    filtros.forEach(b => {
      b.classList.toggle("feed-filtro--ativo", b === btn);
      b.setAttribute("aria-selected", b === btn ? "true" : "false");
    });
    renderizar();
  });
});