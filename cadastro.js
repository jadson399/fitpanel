import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";

import {
  getFirestore,
  doc,
  setDoc
} from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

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

const btn = document.getElementById("btnCriarConta");

btn.addEventListener("click", async () => {
  const email = document.getElementById("emailCadastro").value;
  const senha = document.getElementById("senhaCadastro").value;
  const confirmar = document.getElementById("confirmarSenha").value;

  if (!email || !senha || !confirmar) {
    alert("Preencha todos os campos");
    return;
  }

  if (senha !== confirmar) {
    alert("As senhas não coincidem");
    return;
  }

  try {
    const cred = await createUserWithEmailAndPassword(auth, email, senha);

    await setDoc(doc(db, "users", cred.user.uid), {
      email: cred.user.email,
      plano: "inativo",
      validade: null
    });

    window.location.href = "bloqueado.html";

  } catch (err) {
    alert(err.message);
  }
});

// 👁 mostrar senha
function toggle(id, inputId) {
  document.getElementById(id).addEventListener("click", () => {
    const input = document.getElementById(inputId);
    input.type = input.type === "password" ? "text" : "password";
  });
}

toggle("toggleSenha", "senhaCadastro");
toggle("toggleConfirmar", "confirmarSenha");
