import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, addDoc }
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

const form = document.getElementById("form-publicacao");
const textarea = document.getElementById("texto");
const contador = document.getElementById("contador");

textarea.addEventListener("input", () => {
  contador.textContent = textarea.value.length;
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const tipo = document.getElementById("tipo").value;
  const autor = document.getElementById("nome").value.trim();
  const texto = textarea.value.trim();

  if (!texto) return;

  try {
    await addDoc(collection(db, "publicacoes"), {
      tipo,
      autor: autor || "Anónimo",
      texto,
      criadoEm: new Date().toISOString()
    });
    // Redireciona para o feed após publicar
    window.location.href = "testemunhos.html";
  } catch (err) {
    console.error(err);
    alert("Não foi possível publicar. Tente novamente.");
  }
});