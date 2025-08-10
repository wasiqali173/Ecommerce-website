import { initializeApp } from "https://www.gstatic.com/firebasejs/10.5.2/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.5.2/firebase-auth.js";
import { getFirestore, setDoc, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.5.2/firebase-firestore.js";

// Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyAeQZD8NwDNygOUQ5KZvhs4QhAa8Is8OLQ",
  authDomain: "wasiqali23-8328d.firebaseapp.com",
  projectId: "wasiqali23-8328d",
  storageBucket: "wasiqali23-8328d.appspot.com",
  messagingSenderId: "742547271334",
  appId: "1:742547271334:web:2337332fc8c4084bea8e67"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Signup
const sbtn = document.getElementById("sbtn");
if (sbtn) {
  sbtn.addEventListener("click", async () => {
    const email = document.getElementById("semail").value;
    const password = document.getElementById("spass").value;
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email,
        role: "user"
      });
      Swal.fire("Success", "Signup successful!", "success");
      window.location.href = "dashboard.html";
    } catch (error) {
      Swal.fire("Error", error.message, "error");
    }
  });
}

// Login
const lbtn = document.getElementById("lbtn");
if (lbtn) {
  lbtn.addEventListener("click", async () => {
    const email = document.getElementById("lemail").value;
    const password = document.getElementById("lpass").value;
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      const docRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        localStorage.setItem("userRole", docSnap.data().role);
        window.location.href = "dashboard.html";
      }
    } catch (error) {
      Swal.fire("Error", error.message, "error");
    }
  });
}
