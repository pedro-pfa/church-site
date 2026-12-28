// Lê o documento "boletim_atual" do Firestore e renderiza
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, doc, getDoc, collection, getDocs, query, orderBy }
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

function urlDownload(driveId) {
  return `https://drive.google.com/uc?export=download&id=${driveId}`;
}

async function carregar() {
  const containerAtual = document.getElementById("boletim-atual");
  const containerArquivo = document.getElementById("boletins-arquivo");

  try {
    const snap = await getDoc(doc(db, "materiais", "boletim_atual"));
    if (snap.exists()) {
      const d = snap.data();
      containerAtual.innerHTML = `
        <span class="destaque__etiqueta">Boletim Atual</span>
        <h2 class="destaque__titulo">${d.titulo}</h2>
        <p class="destaque__meta"><span>Data: <strong>${formatarData(d.data)}</strong></span></p>
        <div class="destaque__acoes">
          <a href="${urlDownload(d.driveId)}" download="boletim-${d.data}.pdf" class="botao-primario">
            <svg class="icone" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="7 10 12 15 17 10"/>
              <line x1="12" y1="15" x2="12" y2="3"/>
            </svg>
            Baixar Boletim (PDF)
          </a>
        </div>
      `;
    } else {
      containerAtual.innerHTML = `<p class="secao-subtitulo">Ainda não há boletim publicado.</p>`;
    }

    // Arquivo: documentos na coleção "boletins_arquivo", ordenados por data desc
    const q = query(collection(db, "boletins_arquivo"), orderBy("data", "desc"));
    const snapArq = await getDocs(q);
    if (snapArq.empty) {
      containerArquivo.innerHTML = `<p class="secao-subtitulo">Ainda não há boletins no arquivo.</p>`;
    } else {
      containerArquivo.innerHTML = snapArq.docs.map(docSnap => {
        const item = docSnap.data();
        return `
          <article class="cartao">
            <h4 class="cartao__titulo">${item.titulo}</h4>
            <p class="cartao__descricao">Data: ${formatarData(item.data)}</p>
            <div style="margin-top: 1rem;">
              <a href="${urlDownload(item.driveId)}" download="boletim-${item.data}.pdf" class="botao-primario botao-primario--verde">Baixar PDF</a>
            </div>
          </article>
        `;
      }).join("");
    }
  } catch (err) {
    console.error(err);
    containerAtual.innerHTML = `<p class="secao-subtitulo">Não foi possível carregar o boletim.</p>`;
  }
}

carregar();