import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, getDoc }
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

const meses = ["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];

function formatarData(iso) {
  if (!iso) return "";
  const [ano, mes, dia] = iso.split("-");
  return `${parseInt(dia)} de ${meses[parseInt(mes) - 1]} de ${ano}`;
}

function urlDownload(id) {
  return `https://drive.google.com/uc?export=download&id=${id}`;
}

async function carregarDestaques() {
  const elBoletim = document.getElementById("destaque-boletim");
  const elSlides = document.getElementById("destaque-slides");

  // Boletim
  try {
    const snap = await getDoc(doc(db, "materiais", "boletim_atual"));
    if (snap.exists()) {
      const d = snap.data();
      elBoletim.innerHTML = `
        <span class="destaque__etiqueta">Boletim Atual</span>
        <h4 class="destaque__titulo">${d.titulo}</h4>
        <p class="destaque__meta"><span>${formatarData(d.data)}</span></p>
        <div class="destaque__acoes">
          <a href="${urlDownload(d.driveId)}" download="boletim-${d.data}.pdf" class="botao-primario">
            <svg class="icone" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Baixar o boletim
          </a>
        </div>
      `;
    } else {
      elBoletim.innerHTML = `<p class="secao-subtitulo">Ainda não há boletim publicado.</p>`;
    }
  } catch {
    elBoletim.innerHTML = `<p class="secao-subtitulo">Não foi possível carregar o boletim.</p>`;
  }

  // Slides
  try {
    const snap = await getDoc(doc(db, "materiais", "slides_atual"));
    if (snap.exists()) {
      const d = snap.data();
      let botoes = "";
      if (d.driveIdPdf) {
        botoes += `
          <a href="${urlDownload(d.driveIdPdf)}" download="slides-${d.data}.pdf" class="botao-primario">
            <svg class="icone" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Baixar o Material
          </a>
        `;
      }
      if (d.driveIdPptx) {
        botoes += `
          <a href="${urlDownload(d.driveIdPptx)}" download="slides-${d.data}.pptx" class="botao-primario botao-primario--verde">
            PowerPoint
          </a>
        `;
      }
      elSlides.innerHTML = `
        <span class="destaque__etiqueta">Slides Atuais</span>
        <h4 class="destaque__titulo">${d.titulo}</h4>
        <p class="destaque__meta"><span>${formatarData(d.data)}</span></p>
        <div class="destaque__acoes">${botoes}</div>
      `;
    } else {
      elSlides.innerHTML = `<p class="secao-subtitulo">Ainda não há slides publicados.</p>`;
    }
  } catch {
    elSlides.innerHTML = `<p class="secao-subtitulo">Não foi possível carregar os slides.</p>`;
  }
}

carregarDestaques();