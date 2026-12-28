// public/js/carrossel.js
// Carrossel de versículos bíblicos com rotação automática suave

const versiculos = [
  {
    texto: "Porque Deus amou o mundo de tal maneira que deu o seu Filho unigénito, para que todo aquele que nele crê não pereça, mas tenha a vida eterna.",
    ref: "João 3:16"
  },
  {
    texto: "Tudo quanto fizerdes, fazei-o de todo o coração, como para o Senhor e não para homens.",
    ref: "Colossenses 3:23"
  },
  {
    texto: "Lâmpada para os meus pés é tua palavra, e luz para o meu caminho.",
    ref: "Salmo 119:105"
  },
  {
    texto: "Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei.",
    ref: "Mateus 11:28"
  },
  {
    texto: "Confia no Senhor de todo o teu coração, e não te estribes no teu próprio entendimento.",
    ref: "Provérbios 3:5"
  }
];

let indiceAtual = 0;
const elTexto = document.getElementById("versiculo-texto");
const elRef = document.getElementById("versiculo-ref");

function mostrarVersiculo(indice) {
  if (!elTexto || !elRef) return;

  // Remove a classe "visivel" para iniciar a transição de saída
  elTexto.classList.remove("visivel");
  elRef.classList.remove("visivel");

  setTimeout(() => {
    elTexto.textContent = `“${versiculos[indice].texto}”`;
    elRef.textContent = `— ${versiculos[indice].ref}`;
    // Adiciona "visivel" para a transição de entrada
    elTexto.classList.add("visivel");
    elRef.classList.add("visivel");
  }, 450);
}

function proximoVersiculo() {
  indiceAtual = (indiceAtual + 1) % versiculos.length;
  mostrarVersiculo(indiceAtual);
}

// Inicia com o primeiro versículo
mostrarVersiculo(indiceAtual);

// Rotação a cada 8 segundos (respeitando quem prefere menos animações)
const prefereMenosMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!prefereMenosMovimento) {
  setInterval(proximoVersiculo, 8000);
}