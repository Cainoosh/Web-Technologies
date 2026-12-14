const CART_STORAGE_KEY = "oils_and_butters_cart";

let cart = loadCartFromStorage();
let productsCatalog = [];

/* 1. Storage & Formatting Helpers */
function loadCartFromStorage() {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (err) {
    console.error("Failed to read cart from storage:", err);
    return [];
  }
}

function saveCartToStorage() {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  } catch (err) {
    console.error("Failed to save cart to storage:", err);
  }
}

function formatPKR(amount) {
  return `Rs.${Number(amount).toLocaleString("en-PK", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/* 2. Header Cart Count */
function updateCartCount() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const desktopBadge = document.getElementById("cart-count");
  if (desktopBadge) {
    desktopBadge.textContent = totalItems;
  }

  const mobileBadges = document.querySelectorAll(".mobile-cart-count");
  mobileBadges.forEach((badge) => {
    badge.textContent = totalItems;
  });
}

/* 3. Cart Operations (map, filter, reduce, find) */
function syncAllCartViews() {
  saveCartToStorage();
  updateCartCount();
  renderCartDrawer();
  renderCartPage();
  renderCheckoutSummary();
}

function addToCart(product, option = "Standard", quantity = 1) {
  const cartKey = `${product.id}__${option}`;
  const existingItem = cart.find((item) => item.cartKey === cartKey);

  if (existingItem) {
    cart = cart.map((item) =>
      item.cartKey === cartKey
        ? { ...item, quantity: item.quantity + quantity }
        : item
    );
  } else {
    cart = [
      ...cart,
      {
        cartKey,
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        option,
        quantity,
      },
    ];
  }

  syncAllCartViews();
}

function changeItemQuantity(cartKey, delta) {
  cart = cart
    .map((item) =>
      item.cartKey === cartKey
        ? { ...item, quantity: item.quantity + delta }
        : item
    )
    .filter((item) => item.quantity > 0);

  syncAllCartViews();
}

function removeCartItem(cartKey) {
  cart = cart.filter((item) => item.cartKey !== cartKey);
  syncAllCartViews();
}

function calculateCartTotals() {
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return { totalQuantity, total };
}

/* 4. Slide-Out Quick-View Cart Sidebar */
function initCartDrawer() {
  if (!document.getElementById("cart-drawer")) {
    const drawerMarkup = `
      <div id="cart-drawer-overlay" class="cart-drawer-overlay"></div>
      <aside id="cart-drawer" class="cart-drawer" aria-label="Quick Cart">
        <div class="cart-drawer-header">
          <h2 class="cart-drawer-title">Your Cart (<span id="drawer-item-count">0</span>)</h2>
          <button type="button" id="close-cart-drawer" class="close-sidebar-btn" aria-label="Close Cart">&times;</button>
        </div>
        <div id="cart-drawer-body" class="cart-drawer-body"></div>
        <div class="cart-drawer-footer">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <span class="fw-bold text-uppercase fs-7">Total</span>
            <span id="drawer-cart-total" class="fw-bold fs-5">Rs.0.00</span>
          </div>
          <div class="d-grid gap-2">
            <a href="cart.html" class="btn-outline">VIEW CART</a>
            <a href="checkout.html" id="drawer-checkout-btn" class="btn btn-dark rounded-0 py-2 fs-7 fw-bold text-uppercase add-to-cart-btn">Checkout</a>
          </div>
        </div>
      </aside>
    `;
    document.body.insertAdjacentHTML("beforeend", drawerMarkup);
  }

  const overlay = document.getElementById("cart-drawer-overlay");
  const closeBtn = document.getElementById("close-cart-drawer");
  const drawerBody = document.getElementById("cart-drawer-body");

  document.querySelectorAll(".js-open-cart").forEach((btn) => {
    btn.addEventListener("click", () => {
      openCartDrawer();
    });
  });

  if (overlay) overlay.addEventListener("click", closeCartDrawer);
  if (closeBtn) closeBtn.addEventListener("click", closeCartDrawer);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeCartDrawer();
    }
  });

  if (drawerBody) {
    drawerBody.addEventListener("click", (event) => {
      const actionBtn = event.target.closest("[data-action]");
      if (!actionBtn) return;

      const { action, cartKey } = actionBtn.dataset;
      if (action === "increase") {
        changeItemQuantity(cartKey, 1);
      } else if (action === "decrease") {
        changeItemQuantity(cartKey, -1);
      } else if (action === "remove") {
        removeCartItem(cartKey);
      }
    });
  }

  renderCartDrawer();
}

function openCartDrawer() {
  renderCartDrawer();
  const drawer = document.getElementById("cart-drawer");
  const overlay = document.getElementById("cart-drawer-overlay");
  if (drawer) drawer.classList.add("open");
  if (overlay) overlay.classList.add("open");
}

function closeCartDrawer() {
  const drawer = document.getElementById("cart-drawer");
  const overlay = document.getElementById("cart-drawer-overlay");
  if (drawer) drawer.classList.remove("open");
  if (overlay) overlay.classList.remove("open");
}

function renderCartDrawer() {
  const drawerBody = document.getElementById("cart-drawer-body");
  if (!drawerBody) return;

  const { totalQuantity, total } = calculateCartTotals();
  const countEl = document.getElementById("drawer-item-count");
  const totalEl = document.getElementById("drawer-cart-total");
  const checkoutBtn = document.getElementById("drawer-checkout-btn");

  if (countEl) countEl.textContent = totalQuantity;
  if (totalEl) totalEl.textContent = formatPKR(total);

  if (checkoutBtn) {
    if (cart.length === 0) {
      checkoutBtn.classList.add("disabled");
      checkoutBtn.setAttribute("aria-disabled", "true");
    } else {
      checkoutBtn.classList.remove("disabled");
      checkoutBtn.removeAttribute("aria-disabled");
    }
  }

  if (cart.length === 0) {
    drawerBody.innerHTML = `
      <div class="text-center py-5">
        <p class="fw-semibold mb-1">Your cart is empty</p>
        <p class="fs-7 text-muted mb-3">Add your favorite oils or butters to get started.</p>
        <a href="home.html#shop" class="btn btn-dark rounded-0 px-3 py-2 fs-7 fw-bold text-uppercase">Shop Now</a>
      </div>
    `;
    return;
  }

  drawerBody.innerHTML = cart
    .map(
      (item) => `
      <div class="drawer-item">
        <div
          class="drawer-item-thumb"
          style="background-image: url('${item.image}')"
        ></div>
        <div class="flex-grow-1">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <div>
              <h3 class="fs-7 fw-bold mb-0">${item.name}</h3>
              <p class="text-muted mb-1" style="font-size: 12px;">${item.option}</p>
            </div>
            <span class="fw-bold fs-7">${formatPKR(item.price * item.quantity)}</span>
          </div>
          <div class="d-flex justify-content-between align-items-center mt-1">
            <div class="qty-stepper">
              <button
                type="button"
                class="qty-stepper-btn"
                data-action="decrease"
                data-cart-key="${item.cartKey}"
                aria-label="Decrease quantity"
              >−</button>
              <span class="qty-stepper-value">${item.quantity}</span>
              <button
                type="button"
                class="qty-stepper-btn"
                data-action="increase"
                data-cart-key="${item.cartKey}"
                aria-label="Increase quantity"
              >+</button>
            </div>
            <button
              type="button"
              class="remove-item-btn"
              data-action="remove"
              data-cart-key="${item.cartKey}"
            >Remove</button>
          </div>
        </div>
      </div>
    `
    )
    .join("");
}

/* 5. Fetch API Product Loader (products.json) */
async function fetchProducts() {
  try {
    const response = await fetch("products.json");
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    const data = await response.json();
    productsCatalog = data;
    return data;
  } catch (error) {
    console.error("Error loading products.json:", error);
    return [];
  }
}

/* 6. Product Grid on home.html */
function renderProductGrid(products) {
  const gridContainer = document.getElementById("product-grid");
  if (!gridContainer) return;

  if (products.length === 0) {
    gridContainer.innerHTML = `
      <div class="col-12 text-center py-4">
        <p class="text-muted">Unable to load products. Please open the site using a local HTTP server (e.g., VS Code Live Server).</p>
      </div>
    `;
    return;
  }

  gridContainer.innerHTML = products
    .map(
      (product) => `
      <div class="col-12 col-sm-6 col-lg-3">
        <article class="product-card h-100">
          <a href="product.html?id=${encodeURIComponent(product.id)}" class="d-block text-decoration-none">
            <div
              class="product-img-box"
              style="background-image: url('${product.image}')"
            ></div>
          </a>
          <div class="product-info">
            <span class="product-brand">${product.brand}</span>
            <h3 class="product-title">
              <a
                href="product.html?id=${encodeURIComponent(product.id)}"
                class="text-decoration-none text-dark"
              >${product.name}</a>
            </h3>
            <p class="product-price">${product.priceDisplay}</p>
            <button
              type="button"
              class="btn-outline mt-auto add-to-cart-grid-btn"
              data-product-id="${product.id}"
            >
              ADD TO CART
            </button>
          </div>
        </article>
      </div>
    `
    )
    .join("");

  gridContainer.addEventListener("click", (event) => {
    const btn = event.target.closest(".add-to-cart-grid-btn");
    if (!btn) return;

    const productId = btn.dataset.productId;
    const selectedProduct = productsCatalog.find((p) => p.id === productId);
    if (selectedProduct) {
      const defaultOption =
        selectedProduct.options && selectedProduct.options.length > 0
          ? selectedProduct.options[0]
          : "Standard";
      addToCart(selectedProduct, defaultOption, 1);
    }
  });
}

/* 7. Product Detail Page (product.html) */
function initProductDetailPage(products) {
  const detailMain = document.getElementById("product-detail-main");
  if (!detailMain || products.length === 0) return;

  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get("id");
  const currentProduct =
    products.find((p) => p.id === requestedId) || products[0];

  document.title = `${currentProduct.name} | The Oils & Butters`;

  const breadcrumbEl = document.getElementById("breadcrumb-product-name");
  const imageEl = document.getElementById("product-detail-image");
  const brandEl = document.getElementById("product-detail-brand");
  const titleEl = document.getElementById("product-detail-title");
  const priceEl = document.getElementById("product-detail-price");
  const descEl = document.getElementById("product-detail-description");
  const optionsEl = document.getElementById("product-options-container");
  const ingredientsEl = document.getElementById("product-detail-ingredients");
  const usageEl = document.getElementById("product-detail-usage");

  if (breadcrumbEl) breadcrumbEl.textContent = currentProduct.name;
  if (imageEl) {
    imageEl.style.backgroundImage = `url('${currentProduct.image}')`;
  }
  if (brandEl) brandEl.textContent = currentProduct.brand;
  if (titleEl) titleEl.textContent = currentProduct.name;
  if (priceEl) priceEl.textContent = formatPKR(currentProduct.price);
  if (descEl) descEl.textContent = currentProduct.description;
  if (ingredientsEl) ingredientsEl.textContent = currentProduct.ingredients;
  if (usageEl) usageEl.textContent = currentProduct.howToUse;

  if (optionsEl && Array.isArray(currentProduct.options)) {
    optionsEl.innerHTML = currentProduct.options
      .map(
        (opt, index) => `
        <input
          type="radio"
          class="btn-check"
          name="scent-option"
          id="option-${index}"
          value="${opt}"
          autocomplete="off"
          ${index === 0 ? "checked" : ""}
        />
        <label class="btn btn-outline-dark option-btn" for="option-${index}">
          ${opt}
        </label>
      `
      )
      .join("");
  }

  const addBtn = document.getElementById("detail-add-to-cart");
  if (addBtn) {
    addBtn.addEventListener("click", () => {
      const checkedRadio = document.querySelector(
        'input[name="scent-option"]:checked'
      );
      const selectedOption = checkedRadio ? checkedRadio.value : "Standard";
      const qtyInput = document.getElementById("product-qty");
      const qty = Math.max(1, parseInt(qtyInput ? qtyInput.value : "1", 10) || 1);

      addToCart(currentProduct, selectedOption, qty);
    });
  }
}

/* 8. Full Cart Page (cart.html) */
function renderCartPage() {
  const container = document.getElementById("cart-items-container");
  if (!container) return;

  const { totalQuantity, total } = calculateCartTotals();

  const summaryCountEl = document.getElementById("summary-item-count");
  const subtotalEl = document.getElementById("cart-subtotal");
  const totalEl = document.getElementById("cart-total");
  const checkoutLink = document.getElementById("proceed-to-checkout-btn");

  if (summaryCountEl) summaryCountEl.textContent = totalQuantity;
  if (subtotalEl) subtotalEl.textContent = formatPKR(total);
  if (totalEl) totalEl.textContent = formatPKR(total);

  if (checkoutLink) {
    if (cart.length === 0) {
      checkoutLink.classList.add("disabled");
      checkoutLink.setAttribute("aria-disabled", "true");
    } else {
      checkoutLink.classList.remove("disabled");
      checkoutLink.removeAttribute("aria-disabled");
    }
  }

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="checkout-panel p-5 text-center">
        <h3 class="fs-5 fw-bold mb-2">Your cart is currently empty</h3>
        <p class="text-secondary fs-7 mb-4">
          Explore our handcrafted skincare oils, butters, and balms to get started.
        </p>
        <a href="home.html#shop" class="btn btn-dark rounded-0 px-4 py-2 fs-7 fw-bold text-uppercase">
          Browse Products
        </a>
      </div>
    `;
    return;
  }

  container.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item-card" data-cart-key="${item.cartKey}">
        <div
          class="cart-item-thumb"
          style="background-image: url('${item.image}')"
        ></div>
        <div class="flex-grow-1">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <div>
              <h3 class="fs-6 fw-bold mb-1">${item.name}</h3>
              <p class="fs-7 text-muted mb-1">Option: ${item.option}</p>
              <p class="fs-7 fw-semibold mb-2">${formatPKR(item.price)} each</p>
            </div>
            <div class="text-end">
              <span class="fw-bold fs-6">${formatPKR(
                item.price * item.quantity
              )}</span>
            </div>
          </div>

          <div class="d-flex justify-content-between align-items-center mt-2">
            <div class="qty-stepper">
              <button
                type="button"
                class="qty-stepper-btn"
                data-action="decrease"
                data-cart-key="${item.cartKey}"
                aria-label="Decrease quantity"
              >−</button>
              <span class="qty-stepper-value">${item.quantity}</span>
              <button
                type="button"
                class="qty-stepper-btn"
                data-action="increase"
                data-cart-key="${item.cartKey}"
                aria-label="Increase quantity"
              >+</button>
            </div>

            <button
              type="button"
              class="remove-item-btn"
              data-action="remove"
              data-cart-key="${item.cartKey}"
            >
              Remove
            </button>
          </div>
        </div>
      </div>
    `
    )
    .join("");
}

function initCartInteractions() {
  const container = document.getElementById("cart-items-container");
  if (!container) return;

  container.addEventListener("click", (event) => {
    const actionBtn = event.target.closest("[data-action]");
    if (!actionBtn) return;

    const { action, cartKey } = actionBtn.dataset;
    if (action === "increase") {
      changeItemQuantity(cartKey, 1);
    } else if (action === "decrease") {
      changeItemQuantity(cartKey, -1);
    } else if (action === "remove") {
      removeCartItem(cartKey);
    }
  });
}

/* 9. Separate Checkout Page (checkout.html) & Regex Validation */
function renderCheckoutSummary() {
  const listEl = document.getElementById("checkout-items-list");
  if (!listEl) return;

  const { totalQuantity, total } = calculateCartTotals();
  const countEl = document.getElementById("checkout-item-count");
  const subtotalEl = document.getElementById("checkout-subtotal");
  const totalEl = document.getElementById("checkout-total");

  if (countEl) countEl.textContent = totalQuantity;
  if (subtotalEl) subtotalEl.textContent = formatPKR(total);
  if (totalEl) totalEl.textContent = formatPKR(total);

  if (cart.length === 0) {
    listEl.innerHTML = `<p class="fs-7 text-muted mb-0">No items in your cart.</p>`;
    return;
  }

  listEl.innerHTML = cart
    .map(
      (item) => `
      <div class="d-flex justify-content-between align-items-center py-2 border-bottom fs-7">
        <div>
          <span class="fw-semibold">${item.name}</span>
          <span class="text-muted"> (${item.option}) &times; ${item.quantity}</span>
        </div>
        <span class="fw-semibold">${formatPKR(item.price * item.quantity)}</span>
      </div>
    `
    )
    .join("");
}

function initCheckoutValidation() {
  const form = document.getElementById("checkout-form");
  if (!form) return;

  const patterns = {
    name: /^[a-zA-Z\s'-]{3,50}$/,
    email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    phone: /^(?:\+92[-\s]?|0)?3\d{2}[-\s]?\d{7}$/,
    address: /^[a-zA-Z0-9\s,.'#/-]{10,200}$/,
  };

  const errorMessages = {
    name: "Please enter a valid full name (at least 3 letters).",
    email: "Please enter a valid email address (e.g., name@example.com).",
    phone:
      "Please enter a valid Pakistani mobile number (e.g., 0300-1234567 or +92 300 1234567).",
    address: "Please enter a complete address (minimum 10 characters).",
  };

  const fields = [
    { inputId: "customer-name", errorId: "error-name", key: "name" },
    { inputId: "customer-email", errorId: "error-email", key: "email" },
    { inputId: "customer-phone", errorId: "error-phone", key: "phone" },
    { inputId: "customer-address", errorId: "error-address", key: "address" },
  ];

  function validateField({ inputId, errorId, key }) {
    const inputEl = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (!inputEl || !errorEl) return true;

    const value = inputEl.value.trim();
    const isValid = patterns[key].test(value);

    if (!isValid) {
      inputEl.classList.add("is-invalid");
      inputEl.classList.remove("is-valid");
      errorEl.textContent = errorMessages[key];
      return false;
    }

    inputEl.classList.remove("is-invalid");
    inputEl.classList.add("is-valid");
    errorEl.textContent = "";
    return true;
  }

  fields.forEach((field) => {
    const inputEl = document.getElementById(field.inputId);
    if (inputEl) {
      inputEl.addEventListener("blur", () => validateField(field));
      inputEl.addEventListener("input", () => {
        if (inputEl.classList.contains("is-invalid")) {
          validateField(field);
        }
      });
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const confirmationBox = document.getElementById("order-confirmation");
    if (confirmationBox) {
      confirmationBox.classList.add("d-none");
    }

    const results = fields.map((field) => validateField(field));
    const isFormValid = results.every(Boolean);

    if (!isFormValid) {
      return;
    }

    if (cart.length === 0) {
      if (confirmationBox) {
        confirmationBox.className = "alert alert-warning rounded-0 fs-7";
        confirmationBox.textContent =
          "Your cart is empty. Add items before placing an order.";
      }
      return;
    }

    const customerName = document.getElementById("customer-name").value.trim();
    const { total } = calculateCartTotals();

    cart = [];
    syncAllCartViews();

    form.reset();
    fields.forEach(({ inputId }) => {
      const el = document.getElementById(inputId);
      if (el) el.classList.remove("is-valid", "is-invalid");
    });

    if (confirmationBox) {
      confirmationBox.className = "alert alert-success rounded-0 fs-7";
      confirmationBox.innerHTML = `
        <strong>Order Confirmed!</strong> Thank you, ${customerName}. Your order of
        <strong>${formatPKR(total)}</strong> has been placed.
        <a href="home.html#shop" class="fw-bold text-decoration-underline ms-1">Continue Shopping</a>
      `;
    }
  });
}

/* 10. Initialize App */
document.addEventListener("DOMContentLoaded", async () => {
  updateCartCount();
  initCartDrawer();

  renderCartPage();
  initCartInteractions();

  renderCheckoutSummary();
  initCheckoutValidation();

  const needsCatalog =
    document.getElementById("product-grid") ||
    document.getElementById("product-detail-main");

  if (needsCatalog) {
    const products = await fetchProducts();
    renderProductGrid(products);
    initProductDetailPage(products);
  }
});