import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

import {
  getFirestore,
  doc,
  setDoc,
  addDoc,
  collection,
  getDocs,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";


// ================= CONFIG =================
const firebaseConfig = {
  apiKey: "AIzaSyBV0J-l1XPdpdSHe8SKBZO8Y5laSecAzUQ",
  authDomain: "personal-dashboard-cbd27.firebaseapp.com",
  projectId: "personal-dashboard-cbd27",
  storageBucket: "personal-dashboard-cbd27.firebasestorage.app",
  messagingSenderId: "203899292172",
  appId: "1:203899292172:web:f86982cf861fb47190fc29"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);


// ================= VARS =================
let alunoSelecionado = null;
let dadosAlunoSelecionado = null;
let grafico = null;


// ================= PROTEÇÃO =================
onAuthStateChanged(auth, (user) => {

  const isDashboard = document.getElementById("grafico");

  if (!user && isDashboard) {
    window.location.href = "index.html";
  }

  if (user && isDashboard) {
    carregarAlunos();
    resetCards();
  }

});


// ================= LOGIN =================
const btnLogin = document.getElementById("btnLogin");

if (btnLogin) {
  btnLogin.addEventListener("click", () => {

    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;

    signInWithEmailAndPassword(auth, email, senha)
      .then(() => window.location.href = "dashboard.html")
      .catch(err => alert(err.message));
  });
}


// ================= CADASTRO =================
const btnCadastro = document.getElementById("btnCadastro");

if (btnCadastro) {
  btnCadastro.addEventListener("click", () => {

    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;

    createUserWithEmailAndPassword(auth, email, senha)
      .then(() => {
        alert("Conta criada!");
        window.location.href = "dashboard.html";
      })
      .catch(err => alert(err.message));
  });
}


// ================= LOGOUT =================
const btnLogout = document.getElementById("btnLogout");

if (btnLogout) {
  btnLogout.addEventListener("click", () => {
    signOut(auth).then(() => {
      window.location.href = "index.html";
    });
  });
}


// ================= SALVAR =================
const btnSalvar = document.getElementById("btnSalvar");

if (btnSalvar) {
  btnSalvar.addEventListener("click", salvarAluno);
}

function salvarAluno() {

  const userId = auth.currentUser.uid;

  const nome = document.getElementById("nome").value.trim();
  const peso = document.getElementById("peso").value;
  const cintura = document.getElementById("cintura").value;
  const massa = document.getElementById("massa").value;
  const objetivo = document.getElementById("objetivo").value;
  const nivel = document.getElementById("nivel").value;
  const altura = document.getElementById("altura").value;
  const gordura = document.getElementById("gordura").value;

  if (!nome) return alert("Nome obrigatório");

  const alunoRef = doc(db, "users", userId, "alunos", nome);

  setDoc(alunoRef, {
    nome,
    objetivo,
    nivel,
    altura: Number(altura) || null
  }, { merge: true });

  addDoc(collection(alunoRef, "registros"), {
    peso: Number(peso),
    cintura: Number(cintura),
    massaMagra: Number(massa),
    gordura: Number(gordura),
    data: new Date()
  }).then(() => {
    carregarAlunos();
    limparFormulario();
  });
}

function limparFormulario(){
  ["nome","peso","cintura","massa","objetivo","nivel","altura","gordura"]
    .forEach(id => document.getElementById(id).value = "");
}


// ================= LISTA =================
function carregarAlunos() {

  const userId = auth.currentUser.uid;

  getDocs(collection(db, "users", userId, "alunos")).then(snapshot => {

    const lista = document.getElementById("listaAlunos");
    if (!lista) return;

    lista.innerHTML = "";

    snapshot.forEach(docSnap => {

      const aluno = docSnap.data();

      const div = document.createElement("div");
      div.classList.add("aluno-card");

      div.innerHTML = `
        <span>${aluno.nome}</span>
        <div>
          <button class="btn-ver">Ver</button>
          <button class="btn-excluir">Excluir</button>
        </div>
      `;

      div.querySelector(".btn-ver").addEventListener("click", () => {

        alunoSelecionado = aluno.nome;
        dadosAlunoSelecionado = aluno;

        document.querySelectorAll(".aluno-card")
          .forEach(c => c.classList.remove("ativo"));

        div.classList.add("ativo");

        atualizarCardsAluno(aluno);
        carregarRegistros(aluno.nome);
      });

      div.querySelector(".btn-excluir").addEventListener("click", () => {
        excluirAluno(aluno.nome);
      });

      lista.appendChild(div);
    });
  });
}


// ================= EXCLUIR =================
function excluirAluno(nome){

  const userId = auth.currentUser.uid;

  if(!confirm(`Excluir ${nome}?`)) return;

  const registrosRef = collection(db, "users", userId, "alunos", nome, "registros");

  getDocs(registrosRef).then(snapshot => {

    const promises = [];

    snapshot.forEach(docItem => {
      promises.push(deleteDoc(docItem.ref));
    });

    Promise.all(promises).then(() => {

      deleteDoc(doc(db, "users", userId, "alunos", nome)).then(() => {

        if(alunoSelecionado === nome){
          alunoSelecionado = null;
          dadosAlunoSelecionado = null;
          resetCards();
          if(grafico) grafico.destroy();
        }

        carregarAlunos();
      });

    });

  });
}


// ================= CARDS =================
function atualizarCardsAluno(aluno){
  document.getElementById("cardAlunoSelecionado").textContent = aluno.nome || "--";
  document.getElementById("cardObjetivo").textContent = aluno.objetivo || "--";
  document.getElementById("cardNivel").textContent = aluno.nivel || "--";
}

function resetCards(){
  document.getElementById("cardAlunoSelecionado").textContent = "Nenhum";
  document.getElementById("cardIMC").textContent = "--";
  document.getElementById("cardPeso").textContent = "--";
  document.getElementById("cardGordura").textContent = "--";
  document.getElementById("cardMassa").textContent = "--";
  document.getElementById("cardTendencia").textContent = "--";
}


// ================= REGISTROS =================
function carregarRegistros(nome) {

  const userId = auth.currentUser.uid;

  const registrosRef = collection(db, "users", userId, "alunos", nome, "registros");

  getDocs(registrosRef).then(snapshot => {

    let labels = [];
    let pesos = [];
    let massas = [];
    let gorduras = [];

    snapshot.forEach(doc => {
      const d = doc.data();
      const data = new Date(d.data.seconds * 1000);

      labels.push(data.toLocaleDateString());
      pesos.push(d.peso);
      massas.push(d.massaMagra);
      gorduras.push(d.gordura);
    });

    const ultimoPeso = pesos.at(-1);
    const ultimaGordura = gorduras.at(-1);
    const ultimaMassa = massas.at(-1);

    atualizarIMC(ultimoPeso);
    atualizarDashboard(ultimoPeso, ultimaGordura, ultimaMassa, pesos);

    desenharGrafico(labels, pesos, massas);

  });
}


// ================= DASHBOARD =================
function atualizarDashboard(peso, gordura, massa, pesos){

  document.getElementById("cardPeso").textContent = peso ? peso + " kg" : "--";
  document.getElementById("cardGordura").textContent = gordura ? gordura + "%" : "--";
  document.getElementById("cardMassa").textContent = massa ? massa + " kg" : "--";

  if(pesos.length >= 2){
    const diff = pesos.at(-1) - pesos.at(-2);

    if(diff > 0){
      document.getElementById("cardTendencia").textContent = "↑ Subindo";
    } else if(diff < 0){
      document.getElementById("cardTendencia").textContent = "↓ Descendo";
    } else {
      document.getElementById("cardTendencia").textContent = "→ Estável";
    }
  }
}


// ================= IMC =================
function atualizarIMC(peso){

  const altura = dadosAlunoSelecionado?.altura;

  if(!peso || !altura){
    document.getElementById("cardIMC").textContent = "--";
    return;
  }

  const imc = peso / ((altura/100) ** 2);
  document.getElementById("cardIMC").textContent = imc.toFixed(1);
}


// ================= FILTRO =================
const btnFiltrar = document.getElementById("btnFiltrar");

if(btnFiltrar){
  btnFiltrar.addEventListener("click", () => {

    if(!alunoSelecionado){
      alert("Selecione um aluno");
      return;
    }

    const inicio = new Date(document.getElementById("dataInicio").value + "T00:00:00");
    const fim = new Date(document.getElementById("dataFim").value + "T23:59:59");

    const userId = auth.currentUser.uid;

    const registrosRef = collection(db, "users", userId, "alunos", alunoSelecionado, "registros");

    getDocs(registrosRef).then(snapshot => {

      let labels = [];
      let pesos = [];
      let massas = [];
      let gorduras = [];

      snapshot.forEach(doc => {
        const d = doc.data();
        const data = new Date(d.data.seconds * 1000);

        if(data >= inicio && data <= fim){
          labels.push(data.toLocaleDateString());
          pesos.push(d.peso);
          massas.push(d.massaMagra);
          gorduras.push(d.gordura);
        }
      });

      atualizarIMC(pesos.at(-1));
      atualizarDashboard(pesos.at(-1), gorduras.at(-1), massas.at(-1), pesos);

      desenharGrafico(labels, pesos, massas);

    });

  });
}


// ================= GRÁFICO =================
function desenharGrafico(labels, pesos, massas) {

  const ctx = document.getElementById("grafico");
  if (!ctx) return;

  if (grafico) grafico.destroy();

  grafico = new Chart(ctx, {
    type: "line",
    data: {
      labels,
      datasets: [
        {
          label: "Peso (kg)",
          data: pesos,
          borderWidth: 3,
          tension: 0.35
        },
        {
          label: "Massa Magra (kg)",
          data: massas,
          borderWidth: 3,
          tension: 0.35
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: "#fff" } }
      },
      scales: {
        x: { ticks: { color: "#cbd5e1" } },
        y: { ticks: { color: "#cbd5e1" } }
      }
    }
  });
}


// ================= DOWNLOAD =================
const btnDownload = document.getElementById("btnDownload");

if(btnDownload){
  btnDownload.addEventListener("click", () => {

    const canvas = document.getElementById("grafico");

    if(!canvas) return;

    const link = document.createElement("a");
    link.download = "grafico.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  });
}
