import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";

import {
  getAuth,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

import {
  getFirestore,
  collection,
  getDocs,
  doc,
  updateDoc,
  getDoc
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

// CONFIG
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

// ================= PROTEÇÃO ADMIN =================
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "index.html";
    return;
  }

  const userRef = doc(db, "users", user.uid);
  const snap = await getDoc(userRef);

  if (!snap.exists() || !snap.data().admin) {
    alert("Acesso negado");
    window.location.href = "dashboard.html";
    return;
  }

  carregarUsuarios();
});

// ================= LOGOUT =================
const btnLogout = document.getElementById("btnLogout");

if (btnLogout) {
  btnLogout.addEventListener("click", () => {
    signOut(auth).then(() => {
      window.location.href = "index.html";
    });
  });
}

// ================= LISTAR USUÁRIOS =================
async function carregarUsuarios() {
  const lista = document.getElementById("listaUsuarios");
  lista.innerHTML = "";

  const snapshot = await getDocs(collection(db, "users"));

  snapshot.forEach(docSnap => {
    const user = docSnap.data();
    const uid = docSnap.id;

    const div = document.createElement("div");
    div.classList.add("aluno-card");

    div.innerHTML = `
      <span>${user.email || "Sem email"}</span>
      <small>${user.plano || "inativo"}</small>
    `;

    // 🔥 clique preenche UID automático
    div.addEventListener("click", () => {
      document.getElementById("uidInput").value = uid;
    });

    lista.appendChild(div);
  });
}

// ================= ATIVAR PLANO =================
const btnAtivarPlano = document.getElementById("btnAtivarPlano");

if (btnAtivarPlano) {
  btnAtivarPlano.addEventListener("click", async () => {
    const uid = document.getElementById("uidInput").value;
    const meses = Number(document.getElementById("planoSelect").value);

    if (!uid) {
      alert("Informe o UID");
      return;
    }

    const validade = new Date();
    validade.setMonth(validade.getMonth() + meses);

    try {
      const userRef = doc(db, "users", uid);

      await updateDoc(userRef, {
        plano: "ativo",
        validade: validade.toISOString()
      });

      alert("Plano ativado com sucesso!");
      carregarUsuarios();
    } catch (err) {
      alert("Erro: " + err.message);
    }
  });
}
