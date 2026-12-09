/*products list */
const products = [
  { id: 1, name:"72 Headlamp RH", category: "Electrical", price: 119.99, description:"Headlamp Assembly RH 1972." },
  { id: 2, name:"72 4spd Transmission", category: "Powertrain", price: 900.29, description:"Transmission Assembly 4 speed 1972." },
  { id: 3, name:"72 2.6l Engine", category: "Powertrain", price: 1200.00, description:"Engine Assembly 2.6L 1972." },
  { id: 4, name:"71-72 Seat LH", category: "Body", price: 139.99, image:"./images/240SeatRBLH.JPG" , description:"Left Seat 71-72 red and black" }
]
/* Clean up data */
function formatPrice(n) {
  return "$" + n.toFixed(2);
}



/* Product section */
function createProducts(containerId, list) {
  const container = document.getElementById(containerId);
  container.innerHTML = "";

  list.forEach(p => {
    const card = document.createElement("article");
    card.className = "productCard";
    card.innerHTML = `
      <a class="cardLink" href="productdetail.html#${p.id}">
        ${p.image
          ? `<img class="productImage" src="${p.image}" alt="${p.name}">`
          : `<div class="productImage">No image</div>`}
        <h3>${p.name}</h3>
      </a>
      <p class="category">${p.category}</p>
      <p>${p.description}</p>
      <p class="price">${formatPrice(p.price)}</p>
      <button class="button" data-id="${p.id}">Add to cart</button>
    `;
    container.appendChild(card);
  });

  container.querySelectorAll("button[data-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      addToCart(Number(btn.dataset.id));
      btn.textContent = "Added";
      setTimeout(() => btn.textContent = "Add to cart", 1000);
    });
  });
}

/* Product page creation */
function createProductspage() {
  const select = document.getElementById("category");
  const search = document.getElementById("search");
  const noResults = document.getElementById("noResults");

  [...new Set(products.map(p => p.category))].forEach(cat => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    select.appendChild(opt);
  });

  function update() {
    const term = search.value.trim().toLowerCase();
    const filtered = products.filter(p =>
      (select.value === "all" || p.category === select.value) &&
      (p.name.toLowerCase().includes(term) || p.description.toLowerCase().includes(term))
    );
    createProducts("productList", filtered);
    noResults.hidden = filtered.length > 0;
  }

  select.addEventListener("change", update);
  search.addEventListener("input", update);
  update();
}

/*Cart Page Creation*/
function createCartpage() {
  const body = document.getElementById("cartBody");
  const table = document.getElementById("cartTable");
  const summary = document.getElementById("cartSummary");
  const empty = document.getElementById("emptyCart");
  const form = document.getElementById("userInfoForm");

  function render() {
    const cart = getCart();
    body.innerHTML = "";
    empty.hidden = cart.length > 0;
    table.hidden = cart.length === 0;
    summary.hidden = cart.length === 0;
    form.hidden = cart.length === 0;

    let total = 0;
    cart.forEach(item => {
      const p = products.find(prod => prod.id === item.id);
      if (!p) return;
      const subtotal = p.price * item.qty;
      total += subtotal;

      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${p.name}</td>
        <td>${formatPrice(p.price)}</td>
        <td>
          <button class="qtyBtn" data-action="minus" data-id="${p.id}" aria-label="Decrease quantity">-</button>
          <span class="qty">${item.qty}</span>
          <button class="qtyBtn" data-action="plus" data-id="${p.id}" aria-label="Increase quantity">+</button>
        </td>
        <td>${formatPrice(subtotal)}</td>
        <td><button class="linkBtn" data-action="remove" data-id="${p.id}">Remove</button></td>
      `;
      body.appendChild(row);
    });

    document.getElementById("cartTotal").textContent = formatPrice(total);
  }

  body.addEventListener("click", e => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    let cart = getCart();
    const item = cart.find(i => i.id === id);

    if (btn.dataset.action === "plus") item.qty += 1;
    if (btn.dataset.action === "minus") item.qty -= 1;
    if (btn.dataset.action === "remove" || item.qty <= 0) {
      cart = cart.filter(i => i.id !== id);
    }
    saveCart(cart);
    render();
  });

  document.getElementById("clearBtn").addEventListener("click", () => {
    saveCart([]);
    render();
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    alert("Checkout not available at this time.");
  });

  render();
}

/* Local cart */
function getCart() {
  try {
    return JSON.parse(localStorage.getItem("cart")) || [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
}

function addToCart(id) {
  const cart = getCart();
  const item = cart.find(i => i.id === id);
  if (item) {
    item.qty += 1;
  } else {
    cart.push({ id: id, qty: 1 });
  }
  saveCart(cart);
}

function updateCartCount() {
  const total = getCart().reduce((sum, i) => sum + i.qty, 0);
  document.querySelectorAll(".cartCount").forEach(el => el.textContent = total);
}

document.addEventListener("DOMContentLoaded", updateCartCount);



/* Product detail page */

function createProductDetailpage() {
  const id = Number(window.location.hash.slice(1));
  const p = products.find(prod => prod.id === id);
  const detail = document.getElementById("productDetail");
  const notFound = document.getElementById("notFound");

  if (!p) {
    notFound.hidden = false;
    return;
  }

  document.title = "240 Store | " + p.name;
  detail.hidden = false;
  detail.innerHTML = `
    ${p.image
      ? `<img class="productImage" src="${p.image}" alt="${p.name}">`
      : `<div class="productImage">No image</div>`}
    <div>
      <h1>${p.name}</h1>
      <p class="detailPrice"><strong>${formatPrice(p.price)}</strong></p>
      <p>${p.description}</p>
      <dl class="specs">
        <div><dt>Category</dt><dd>${p.category}</dd></div>
        <div><dt>Part number</dt><dd>240-${String(p.id).padStart(4, "0")}</dd></div>
      </dl>
      <button class="button" id="detailAddBtn">Add to cart</button>
    </div>
  `;

  const btn = document.getElementById("detailAddBtn");
  btn.addEventListener("click", () => {
    addToCart(p.id);
    btn.textContent = "Added";
    setTimeout(() => btn.textContent = "Add to cart", 1000);
  });
}
