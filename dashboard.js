import { initializeApp } from "https://www.gstatic.com/firebasejs/10.5.2/firebase-app.js";
import { getAuth, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.5.2/firebase-auth.js";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, getDoc } from "https://www.gstatic.com/firebasejs/10.5.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAeQZD8NwDNygOUQ5KZvhs4QhAa8Is8OLQ",
  authDomain: "wasiqali23-8328d.firebaseapp.com",
  projectId: "wasiqali23-8328d",
  storageBucket: "wasiqali23-8328d.appspot.com",
  messagingSenderId: "742547271334",
  appId: "1:742547271334:web:2337332fc8c4084bea8e67"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth();
const db = getFirestore(app);

const logoutBtn = document.querySelector("#logoutBtn");
const addForm = document.querySelector("#addForm");
const productList = document.querySelector("#productList");
const modalEl = document.querySelector("#addProductModal");
const addProductBtn = document.querySelector("#addProductBtn");

let currentUserId = null;
let userRole = null;

logoutBtn.addEventListener("click", () => {
  signOut(auth).then(() => (window.location = "login.html"));
});

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location = "login.html";
    return;
  }

  currentUserId = user.uid;
  const userDoc = await getDoc(doc(db, "users", currentUserId));

  if (!userDoc.exists()) {
    alert("User data missing. Logging out.");
    signOut(auth);
    return;
  }

  userRole = userDoc.data().role;

  if (userRole === "admin") {
    addProductBtn.classList.remove("d-none");
  }

  fetchProducts();
});

addForm?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const formData = new FormData(addForm);
  const product = {
    image: formData.get("image"),
    name: formData.get("name"),
    desc: formData.get("desc"),
    price: formData.get("price"),
    uid: currentUserId
  };

  await addDoc(collection(db, "products"), product);
  addForm.reset();
  const modal = bootstrap.Modal.getInstance(modalEl);
  modal.hide();

  fetchProducts();
});

const fetchProducts = async () => {
  productList.innerHTML = "";
  const querySnapshot = await getDocs(collection(db, "products"));

  querySnapshot.forEach((docItem) => {
    const product = docItem.data();
    const isOwner = product.uid === currentUserId;

    let actionBtn = "";
    if (userRole === "admin") {
      actionBtn = `<button class="btn btn-danger" onclick="deleteProduct('${docItem.id}')">Delete</button>`;
    } else if (!isOwner) {
      actionBtn = `<button class="btn btn-primary" onclick='addToCart(${JSON.stringify({ id: docItem.id, ...product })})'>Add to Cart</button>`;
    }

    const card = document.createElement("div");
    card.className = "col-md-4 mb-3";
    card.innerHTML = `
      <div class="card h-100">
        <img src="${product.image}" class="card-img-top" height="200" style="object-fit:cover">
        <div class="card-body">
          <h5 class="card-title">${product.name}</h5>
          <p class="card-text">${product.desc}</p>
          <p class="card-text fw-bold">Price: ${product.price}</p>
          ${actionBtn}
        </div>
      </div>
    `;
    productList.appendChild(card);
  });
};

window.deleteProduct = async (id) => {
  if (userRole !== "admin") return;
  await deleteDoc(doc(db, "products", id));
  fetchProducts();
};

window.addToCart = (product) => {
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  const alreadyInCart = cart.some(item => item.id === product.id);

  if (alreadyInCart) {
    Swal.fire("Info", "Product already in cart.", "info");
    return;
  }

  cart.push(product);
  localStorage.setItem("cart", JSON.stringify(cart));
  Swal.fire("Success", "Product added to cart!", "success");
};
