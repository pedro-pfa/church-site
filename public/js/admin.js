import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged }
  from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getFirestore, doc, setDoc, getDoc, addDoc, collection }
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
const auth = getAuth(app);
const db = getFirestore(app);

// === GOOGLE DRIVE ===
const GOOGLE_CLIENT_ID = "669410157862-rbgd5l4sf6c4qhqf5m8jg6adt9etsequ.apps.googleusercontent.com";
const DRIVE_FOLDER_ID = "1UiuIMIrm6HfLJsNa4dMs3YmP9_g9bBGF";

const script = document.createElement("script");
script.src = "https://accounts.google.com/gsi/client";
script.async = true;
script.defer = true;
document.head.appendChild(script);

let tokenClient = null;
let accessToken = null;

window.addEventListener("load", () => {
  if (window.google && google.accounts) {
    tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: "https://www.googleapis.com/auth/drive.file",
      callback: (response) => {
        if (response.access_token) {
          accessToken = response.access_token;
        }
      },
    });
  }
});

function obterToken() {
  return new Promise((resolve, reject) => {
    if (accessToken) return resolve(accessToken);
    if (!tokenClient) return reject(new Error("Google Identity ainda não carregou. Recarrega a página."));
    tokenClient.callback = (response) => {
      if (response.access_token) {
        accessToken = response.access_token;
        resolve(accessToken);
      } else {
        reject(new Error("Falha na autenticação Google (popup fechado ou negado)."));
      }
    };
    tokenClient.requestAccessToken({ prompt: "consent" });
  });
}

async function uploadParaDrive(file, nome) {
  const token = await obterToken();
  const boundary = "-------TIBLBoundary" + Date.now();
  const metadata = JSON.stringify({
    name: nome,
    parents: [DRIVE_FOLDER_ID],
  });

  const body = new Blob([
    `--${boundary}\r\n`,
    "Content-Type: application/json; charset=UTF-8\r\n\r\n",
    metadata + "\r\n",
    `--${boundary}\r\n`,
    `Content-Type: ${file.type || "application/pdf"}\r\n\r\n`,
    file,
    `\r\n--${boundary}--\r\n`,
  ]);

  const res = await fetch(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": `multipart/related; boundary=${boundary}`,
      },
      body,
    }
  );

  if (!res.ok) {
    const err = await res.text();
    throw new Error("Erro no upload: " + err);
  }
  const data = await res.json();
  return data.id;
}

// === INTERFACE ===
const ecraLogin = document.getElementById("ecra-login");
const ecraAdmin = document.getElementById("ecra-admin");
const loginStatus = document.getElementById("login-status");
const adminStatus = document.getElementById("admin-status");

function mostrarErro(el, msg) {
  el.textContent = msg;
  el.classList.remove("admin-oculto");
}
function mostrarOk(el, msg) {
  el.textContent = msg;
  el.classList.remove("admin-oculto");
  setTimeout(() => el.classList.add("admin-oculto"), 5000);
}

document.getElementById("form-login").addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    await signInWithEmailAndPassword(auth, document.getElementById("email").value, document.getElementById("password").value);
  } catch {
    mostrarErro(loginStatus, "Credenciais inválidas.");
  }
});

document.getElementById("btn-logout").addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, (user) => {
  ecraLogin.classList.toggle("admin-oculto", !!user);
  ecraAdmin.classList.toggle("admin-oculto", !user);
});

// Publicar Boletim
document.getElementById("form-boletim").addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    const ficheiro = document.getElementById("boletim-ficheiro").files[0];
    if (!ficheiro) throw new Error("Escolhe um PDF.");

    const titulo = document.getElementById("boletim-titulo").value;
    const data = document.getElementById("boletim-data").value;

    const driveId = await uploadParaDrive(ficheiro, `boletim-${data}.pdf`);

    const atualRef = doc(db, "materiais", "boletim_atual");
    const atualSnap = await getDoc(atualRef);
    if (atualSnap.exists()) {
      const antigo = atualSnap.data();
      await addDoc(collection(db, "boletins_arquivo"), {
        titulo: antigo.titulo,
        data: antigo.data,
        driveId: antigo.driveId,
        arquivadoEm: new Date().toISOString(),
      });
    }

    await setDoc(atualRef, {
      titulo,
      data,
      driveId,
      atualizadoEm: new Date().toISOString(),
    });

    mostrarOk(adminStatus, "Boletim publicado! O anterior foi para o arquivo.");
    e.target.reset();
  } catch (err) {
    console.error(err);
    mostrarErro(adminStatus, err.message);
  }
});

// Publicar Slides
// Publicar Slides
document.getElementById("form-slides").addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    const ficheiroPdf = document.getElementById("slides-ficheiro-pdf").files[0] || null;
    const ficheiroPptx = document.getElementById("slides-ficheiro-pptx").files[0] || null;

    if (!ficheiroPdf && !ficheiroPptx) {
      throw new Error("Escolhe pelo menos um ficheiro (PDF ou PowerPoint).");
    }

    const titulo = document.getElementById("slides-titulo").value;
    const data = document.getElementById("slides-data").value;

    let driveIdPdf = null;
    let driveIdPptx = null;

    if (ficheiroPdf) {
      driveIdPdf = await uploadParaDrive(ficheiroPdf, `slides-${data}.pdf`);
    }
    if (ficheiroPptx) {
      driveIdPptx = await uploadParaDrive(ficheiroPptx, `slides-${data}.pptx`);
    }

    const atualRef = doc(db, "materiais", "slides_atual");
    const atualSnap = await getDoc(atualRef);
    if (atualSnap.exists()) {
      const antigo = atualSnap.data();
      await addDoc(collection(db, "slides_arquivo"), {
        titulo: antigo.titulo,
        data: antigo.data,
        driveIdPdf: antigo.driveIdPdf || null,
        driveIdPptx: antigo.driveIdPptx || null,
        arquivadoEm: new Date().toISOString(),
      });
    }

    await setDoc(atualRef, {
      titulo,
      data,
      driveIdPdf,
      driveIdPptx,
      atualizadoEm: new Date().toISOString(),
    });

    mostrarOk(adminStatus, "Slides publicados! Os anteriores foram para o arquivo.");
    e.target.reset();
  } catch (err) {
    console.error(err);
    mostrarErro(adminStatus, err.message);
  }
});

// Atualizar o texto do nome do ficheiro selecionado
function atualizarNomeFicheiro(inputId, textoId) {
  const input = document.getElementById(inputId);
  const texto = document.getElementById(textoId);
  if (!input || !texto) return;
  input.addEventListener("change", () => {
    texto.textContent = input.files.length > 0 ? input.files[0].name : "Nenhum ficheiro selecionado";
  });
}

atualizarNomeFicheiro("boletim-ficheiro", "boletim-ficheiro-nome");
atualizarNomeFicheiro("slides-ficheiro-pdf", "slides-ficheiro-pdf-nome");
atualizarNomeFicheiro("slides-ficheiro-pptx", "slides-ficheiro-pptx-nome");