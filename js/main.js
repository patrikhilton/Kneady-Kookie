// KneadyKookie – small helpers shared by every page

/* ==========================================================
   SETTINGS – change these
   ========================================================== */
// Where orders are sent. Paste your Formspree form address here,
// e.g. "https://formspree.io/f/abcdwxyz". See README, step 2.
const ORDER_FORM_ENDPOINT = "";

// How many days ahead customers must order (0 = same day allowed).
const MIN_DAYS_AHEAD = 2;

/* ========================================================== */

// 1. Mobile menu toggle
const toggle = document.querySelector(".nav-toggle");
const navList = document.querySelector(".nav ul");
if (toggle && navList) {
  toggle.addEventListener("click", () => {
    const open = navList.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
}

// 2. Highlight the current page in the navigation
const here = location.pathname.split("/").pop() || "index.html";
document.querySelectorAll(".nav ul a").forEach((a) => {
  if (a.getAttribute("href") === here) a.classList.add("active");
});

// 3. Current year in the footer
document.querySelectorAll(".year").forEach((el) => (el.textContent = new Date().getFullYear()));

// 4. Menu filter buttons (only on menu.html)
const filterButtons = document.querySelectorAll(".filters button");
const cards = document.querySelectorAll(".product-card");
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const cat = btn.dataset.filter;
    cards.forEach((card) => {
      card.hidden = cat !== "all" && card.dataset.category !== cat;
    });
  });
});

// 5. Basket and order form (only on menu.html)
const checkout = document.querySelector("#checkout");
if (checkout) setUpBasket();

// 6. Thank-you page: show the order number
const orderNumberEl = document.querySelector(".order-number");
if (orderNumberEl) {
  const params = new URLSearchParams(location.search);
  const num = params.get("order");
  if (num) {
    orderNumberEl.textContent = num;
    orderNumberEl.closest(".order-ref").hidden = false;
  }
}

/* ---------- Basket ---------- */
function setUpBasket() {
  const STORAGE_KEY = "kk-basket";
  const euro = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });

  // Products come from the cards on the page (data-id, data-name, data-price)
  const products = {};
  cards.forEach((card) => {
    const price = parseFloat(card.dataset.price) || 0;
    products[card.dataset.id] = {
      name: card.dataset.name,
      price,
      flavours: card.dataset.flavours === "yes",
      soldOut: card.classList.contains("sold-out"),
      card,
    };
    card.querySelector(".price").textContent = euro.format(price);
  });

  // Basket = { productId: quantity }, remembered in this browser if possible
  let basket = {};
  try {
    basket = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch (e) { basket = {}; }
  for (const id in basket) {
    if (!products[id] || products[id].soldOut || !(basket[id] > 0)) delete basket[id];
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(basket)); } catch (e) { /* storage blocked: basket still works until page closes */ }
  }

  function change(id, delta) {
    const next = (basket[id] || 0) + delta;
    if (next <= 0) delete basket[id];
    else basket[id] = Math.min(next, 50);
    save();
    render();
  }

  function itemCount() {
    return Object.values(basket).reduce((sum, q) => sum + q, 0);
  }
  function total() {
    return Object.entries(basket).reduce((sum, [id, q]) => sum + products[id].price * q, 0);
  }

  // Draw the Add / − 1 + buttons on each card
  function renderCard(id) {
    const p = products[id];
    const box = p.card.querySelector(".qty-control");
    const q = basket[id] || 0;
    if (p.soldOut) {
      box.innerHTML = '<button class="btn" disabled>Sold out</button>';
    } else if (q === 0) {
      box.innerHTML = `<button class="btn add-btn" data-id="${id}" data-delta="1">Add</button>`;
    } else {
      box.innerHTML = `
        <div class="stepper">
          <button data-id="${id}" data-delta="-1" aria-label="One less ${p.name}">−</button>
          <span aria-live="polite">${q}</span>
          <button data-id="${id}" data-delta="1" aria-label="One more ${p.name}">+</button>
        </div>`;
    }
  }

  const list = checkout.querySelector(".basket-list");
  const emptyMsg = checkout.querySelector(".basket-empty");
  const filled = checkout.querySelector(".basket-filled");
  const flavoursField = checkout.querySelector(".flavours-field");
  const bar = document.querySelector(".basket-bar");

  // Hide the basket bar while the order form itself is on screen
  let checkoutOnScreen = false;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      checkoutOnScreen = entry.isIntersecting;
      bar.hidden = itemCount() === 0 || checkoutOnScreen;
    }).observe(checkout);
  }

  function render() {
    Object.keys(products).forEach(renderCard);

    const count = itemCount();
    emptyMsg.hidden = count > 0;
    filled.hidden = count === 0;
    bar.hidden = count === 0 || checkoutOnScreen;

    list.innerHTML = Object.entries(basket).map(([id, q]) => {
      const p = products[id];
      return `
        <li>
          <span class="b-name">${p.name}</span>
          <span class="stepper small">
            <button type="button" data-id="${id}" data-delta="-1" aria-label="One less ${p.name}">−</button>
            <span>${q}</span>
            <button type="button" data-id="${id}" data-delta="1" aria-label="One more ${p.name}">+</button>
          </span>
          <span class="b-price">${euro.format(p.price * q)}</span>
        </li>`;
    }).join("");

    const sum = euro.format(total());
    checkout.querySelector(".total-amount").textContent = sum;
    bar.querySelector(".bar-total").textContent = sum;
    bar.querySelector(".bar-count").textContent = count === 1 ? "1 item" : `${count} items`;

    // Show the flavours box only when a mixed box is in the basket
    const needsFlavours = Object.keys(basket).some((id) => products[id].flavours);
    flavoursField.hidden = !needsFlavours;
    flavoursField.querySelector("textarea").required = needsFlavours;
  }

  // One click handler for all + / − / Add buttons
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-delta]");
    if (!btn) return;
    change(btn.dataset.id, parseInt(btn.dataset.delta, 10));
  });

  // Earliest pickup date
  const dateInput = checkout.querySelector('input[name="pickup_date"]');
  const earliest = new Date();
  earliest.setDate(earliest.getDate() + MIN_DAYS_AHEAD);
  const pad = (n) => String(n).padStart(2, "0");
  const minDate = `${earliest.getFullYear()}-${pad(earliest.getMonth() + 1)}-${pad(earliest.getDate())}`;
  dateInput.min = minDate;

  // Sending the order
  const form = checkout.querySelector("#order-form");
  const errorBox = form.querySelector(".form-error");
  const submitBtn = form.querySelector(".submit-btn");

  function showError(msg) {
    errorBox.textContent = msg;
    errorBox.hidden = false;
    errorBox.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  form.addEventListener("input", () => { errorBox.hidden = true; });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorBox.hidden = true;

    if (itemCount() === 0) return showError("Your basket is empty.");
    if (!form.checkValidity()) {
      form.classList.add("tried");
      const firstBad = form.querySelector(":invalid");
      if (firstBad) firstBad.focus();
      return showError("Please fill in the fields marked with *.");
    }
    if (dateInput.value < minDate) {
      dateInput.focus();
      return showError(`Please choose a pickup date from ${new Date(minDate).toLocaleDateString("de-DE")} onwards.`);
    }
    if (!ORDER_FORM_ENDPOINT) {
      return showError("The order form isn't connected yet. (Site owner: add your Formspree address at the top of js/main.js.)");
    }

    // Build the order summary that lands in her inbox
    const orderNumber = "KK-" + Date.now().toString(36).toUpperCase().slice(-6);
    const lines = Object.entries(basket).map(([id, q]) =>
      `${q} × ${products[id].name} – ${euro.format(products[id].price * q)}`);

    const data = new FormData(form);
    data.append("order_number", orderNumber);
    data.append("order", lines.join("\n"));
    data.append("order_total", euro.format(total()));
    data.append("_subject", `New cookie order ${orderNumber} – ${euro.format(total())}`);

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";
    try {
      const res = await fetch(ORDER_FORM_ENDPOINT, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error("Server said " + res.status);
      basket = {};
      save();
      location.href = "thank-you.html?order=" + encodeURIComponent(orderNumber);
    } catch (err) {
      submitBtn.disabled = false;
      submitBtn.textContent = "Send order";
      showError("Sorry, your order couldn't be sent. Please try again, or message me on Instagram.");
    }
  });

  render();
}
