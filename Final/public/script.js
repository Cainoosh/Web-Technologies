const CART_STORAGE_KEY = "oils_and_butters_cart";
const AUTH_TOKEN_KEY = "oils_and_butters_token";
const AUTH_USER_KEY = "oils_and_butters_user";

let cart = loadCartFromStorage();
let productsCatalog = [];

/* 1. Storage, Auth Session & Currency Formatting Helpers */
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function normalizeCartItem(item) {
  const id = item.id || item.productId || item._id || "item";
  const option = item.option || "Standard";
  const cartKey = item.cartKey ? String(item.cartKey) : `${id}__${option}`;

  return {
    ...item,
    id,
    option,
    cartKey,
    price: Number(item.price) || 0,
    quantity: Math.max(1, Number(item.quantity) || 1),
  };
}

function loadCartFromStorage() {
  try {
    const saved = localStorage.getItem(CART_STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed.map(normalizeCartItem) : [];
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

function getAuthToken() {
  return localStorage.getItem(AUTH_TOKEN_KEY);
}

function getAuthUser() {
  try {
    const saved = localStorage.getItem(AUTH_USER_KEY);
    return saved ? JSON.parse(saved) : null;
  } catch (err) {
    console.error("Failed to read user session:", err);
    return null;
  }
}

function saveAuthSession(token, user) {
  localStorage.setItem(AUTH_TOKEN_KEY, token);
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
}

function clearAuthSession() {
  localStorage.removeItem(AUTH_TOKEN_KEY);
  localStorage.removeItem(AUTH_USER_KEY);
}

function updateAuthNavbar() {
  const slot = document.getElementById("nav-auth-slot");
  const mobileSidebarLink = document.getElementById("mobile-sidebar-auth-link");
  const mobileBottomLink = document.getElementById(
    "mobile-bottom-account-link",
  );

  const user = getAuthUser();
  const token = getAuthToken();
  const isLoggedIn = Boolean(user && token);

  if (slot) {
    if (isLoggedIn) {
      const firstName = user.name ? user.name.trim().split(" ")[0] : "ACCOUNT";
      slot.innerHTML = `
        <span class="nav-link d-none d-sm-inline">HI, ${escapeHtml(firstName)}</span>
        <button
          type="button"
          id="logout-btn"
          class="nav-link bg-transparent border-0 p-0"
          style="cursor: pointer;"
        >LOGOUT</button>
      `;
      const logoutBtn = document.getElementById("logout-btn");
      if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
          clearAuthSession();
          window.location.href = "/login.html";
        });
      }
    } else {
      slot.innerHTML = `<a href="/login.html" class="nav-link">LOGIN</a>`;
    }
  }

  if (mobileSidebarLink) {
    if (isLoggedIn) {
      mobileSidebarLink.textContent = "LOGOUT";
      mobileSidebarLink.href = "#";
      mobileSidebarLink.onclick = (e) => {
        e.preventDefault();
        clearAuthSession();
        window.location.href = "/login.html";
      };
    } else {
      mobileSidebarLink.textContent = "LOGIN";
      mobileSidebarLink.href = "/login.html";
      mobileSidebarLink.onclick = null;
    }
  }

  if (mobileBottomLink) {
    const labelSpan = mobileBottomLink.querySelector("span");
    if (isLoggedIn) {
      mobileBottomLink.href = "/checkout.html";
      if (labelSpan) labelSpan.textContent = user.name.trim().split(" ")[0];
    } else {
      mobileBottomLink.href = "/login.html";
      if (labelSpan) labelSpan.textContent = "Login";
    }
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

/* 3. Cart Operations */
function syncAllCartViews() {
  saveCartToStorage();
  updateCartCount();
  renderCartDrawer();
  renderCartPage();
  renderCheckoutSummary();
}

function addToCart(product, option = "Standard", quantity = 1) {
  const productId = product.id || product._id;
  const cartKey = `${productId}__${option}`;
  const existingItem = cart.find((item) => String(item.cartKey) === cartKey);

  if (existingItem) {
    cart = cart.map((item) =>
      String(item.cartKey) === cartKey
        ? { ...item, quantity: item.quantity + quantity }
        : item,
    );
  } else {
    cart = [
      ...cart,
      {
        cartKey,
        id: productId,
        name: product.name,
        price: Number(product.price),
        image: product.image,
        option,
        quantity,
      },
    ];
  }

  syncAllCartViews();
}

function changeItemQuantity(cartKey, delta) {
  const targetKey = String(cartKey);
  cart = cart
    .map((item) =>
      String(item.cartKey) === targetKey
        ? { ...item, quantity: item.quantity + delta }
        : item,
    )
    .filter((item) => item.quantity > 0);

  syncAllCartViews();
}

function removeCartItem(cartKey) {
  const targetKey = String(cartKey);
  cart = cart.filter((item) => String(item.cartKey) !== targetKey);
  syncAllCartViews();
}

function calculateCartTotals() {
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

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
            <a href="/cart.html" class="btn-outline">VIEW CART</a>
            <a href="/checkout.html" id="drawer-checkout-btn" class="btn btn-dark rounded-0 py-2 fs-7 fw-bold text-uppercase add-to-cart-btn">Checkout</a>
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

  if (drawerBody && !drawerBody.dataset.listenerBound) {
    drawerBody.dataset.listenerBound = "true";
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
        <a href="/home.html#shop" class="btn btn-dark rounded-0 px-3 py-2 fs-7 fw-bold text-uppercase">Shop Now</a>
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
          style="background-image: url('${escapeHtml(item.image)}')"
        ></div>
        <div class="flex-grow-1">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <div>
              <h3 class="fs-7 fw-bold mb-0">${escapeHtml(item.name)}</h3>
              <p class="text-muted mb-1" style="font-size: 12px;">${escapeHtml(item.option)}</p>
            </div>
            <span class="fw-bold fs-7">${formatPKR(item.price * item.quantity)}</span>
          </div>
          <div class="d-flex justify-content-between align-items-center mt-1">
            <div class="qty-stepper">
              <button
                type="button"
                class="qty-stepper-btn"
                data-action="decrease"
                data-cart-key="${escapeHtml(item.cartKey)}"
                aria-label="Decrease quantity"
              >−</button>
              <span class="qty-stepper-value">${item.quantity}</span>
              <button
                type="button"
                class="qty-stepper-btn"
                data-action="increase"
                data-cart-key="${escapeHtml(item.cartKey)}"
                aria-label="Increase quantity"
              >+</button>
            </div>
            <button
              type="button"
              class="remove-item-btn"
              data-action="remove"
              data-cart-key="${escapeHtml(item.cartKey)}"
            >Remove</button>
          </div>
        </div>
      </div>
    `,
    )
    .join("");
}

/* 5. Load Products from MongoDB REST API */
async function fetchProducts() {
  try {
    const response = await fetch("/api/products");
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    const data = await response.json();
    productsCatalog = data;
    return data;
  } catch (error) {
    console.error("Error loading products:", error);
    return [];
  }
}

async function fetchSingleProduct(productId) {
  try {
    const response = await fetch(
      `/api/products/${encodeURIComponent(productId)}`,
    );
    if (!response.ok) {
      return null;
    }
    return await response.json();
  } catch (error) {
    console.error("Error loading product details:", error);
    return null;
  }
}

/* 6. Product Grid on home.ejs */
function renderProductGrid(products) {
  const gridContainer = document.getElementById("product-grid");
  if (!gridContainer) return;

  if (products.length === 0) {
    gridContainer.innerHTML = `
      <div class="col-12 text-center py-4">
        <p class="text-muted">Unable to load products right now.</p>
      </div>
    `;
    return;
  }

  gridContainer.innerHTML = products
    .map(
      (product) => `
      <div class="col-12 col-sm-6 col-lg-3">
        <article class="product-card h-100">
          <a href="/product.html?id=${encodeURIComponent(product.id)}" class="d-block text-decoration-none">
            <div
              class="product-img-box"
              style="background-image: url('${escapeHtml(product.image)}')"
            ></div>
          </a>
          <div class="product-info">
            <span class="product-brand">${escapeHtml(product.brand)}</span>
            <h3 class="product-title">
              <a
                href="/product.html?id=${encodeURIComponent(product.id)}"
                class="text-decoration-none text-dark"
              >${escapeHtml(product.name)}</a>
            </h3>
            <p class="product-price">${escapeHtml(product.priceDisplay)}</p>
            <button
              type="button"
              class="btn-outline mt-auto add-to-cart-grid-btn"
              data-product-id="${escapeHtml(product.id)}"
            >
              ADD TO CART
            </button>
          </div>
        </article>
      </div>
    `,
    )
    .join("");

  if (!gridContainer.dataset.listenerBound) {
    gridContainer.dataset.listenerBound = "true";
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
}

/* 7. Product Detail Page (product.ejs -> GET /api/products/:id) */
async function initProductDetailPage() {
  const detailMain = document.getElementById("product-detail-main");
  if (!detailMain) return;

  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get("id") || "rosehip-face-butter";

  const currentProduct = await fetchSingleProduct(requestedId);
  if (!currentProduct) {
    const titleEl = document.getElementById("product-detail-title");
    if (titleEl) titleEl.textContent = "Product Not Found";
    return;
  }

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
          value="${escapeHtml(opt)}"
          autocomplete="off"
          ${index === 0 ? "checked" : ""}
        />
        <label class="btn btn-outline-dark option-btn" for="option-${index}">
          ${escapeHtml(opt)}
        </label>
      `,
      )
      .join("");
  }

  const addBtn = document.getElementById("detail-add-to-cart");
  if (addBtn) {
    addBtn.addEventListener("click", () => {
      const checkedRadio = document.querySelector(
        'input[name="scent-option"]:checked',
      );
      const selectedOption = checkedRadio ? checkedRadio.value : "Standard";
      const qtyInput = document.getElementById("product-qty");
      const qty = Math.max(
        1,
        parseInt(qtyInput ? qtyInput.value : "1", 10) || 1,
      );

      addToCart(currentProduct, selectedOption, qty);
    });
  }
}

/* 8. Full Cart Page (cart.ejs) */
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
        <a href="/home.html#shop" class="btn btn-dark rounded-0 px-4 py-2 fs-7 fw-bold text-uppercase">
          Browse Products
        </a>
      </div>
    `;
    return;
  }

  container.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item-card" data-cart-key="${escapeHtml(item.cartKey)}">
        <div
          class="cart-item-thumb"
          style="background-image: url('${escapeHtml(item.image)}')"
        ></div>
        <div class="flex-grow-1">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <div>
              <h3 class="fs-6 fw-bold mb-1">${escapeHtml(item.name)}</h3>
              <p class="fs-7 text-muted mb-1">Option: ${escapeHtml(item.option)}</p>
              <p class="fs-7 fw-semibold mb-2">${formatPKR(item.price)} each</p>
            </div>
            <div class="text-end">
              <span class="fw-bold fs-6">${formatPKR(
                item.price * item.quantity,
              )}</span>
            </div>
          </div>

          <div class="d-flex justify-content-between align-items-center mt-2">
            <div class="qty-stepper">
              <button
                type="button"
                class="qty-stepper-btn"
                data-action="decrease"
                data-cart-key="${escapeHtml(item.cartKey)}"
                aria-label="Decrease quantity"
              >−</button>
              <span class="qty-stepper-value">${item.quantity}</span>
              <button
                type="button"
                class="qty-stepper-btn"
                data-action="increase"
                data-cart-key="${escapeHtml(item.cartKey)}"
                aria-label="Increase quantity"
              >+</button>
            </div>

            <button
              type="button"
              class="remove-item-btn"
              data-action="remove"
              data-cart-key="${escapeHtml(item.cartKey)}"
            >
              Remove
            </button>
          </div>
        </div>
      </div>
    `,
    )
    .join("");
}

function initCartInteractions() {
  const container = document.getElementById("cart-items-container");
  if (!container || container.dataset.listenerBound) return;

  container.dataset.listenerBound = "true";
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

/* 9. Checkout Page (checkout.ejs -> Protected POST /api/orders) */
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
          <span class="fw-semibold">${escapeHtml(item.name)}</span>
          <span class="text-muted"> (${escapeHtml(item.option)}) &times; ${item.quantity}</span>
        </div>
        <span class="fw-semibold">${formatPKR(item.price * item.quantity)}</span>
      </div>
    `,
    )
    .join("");
}

function initCheckoutPage() {
  const form = document.getElementById("checkout-form");
  if (!form) return;

  const currentUser = getAuthUser();
  if (currentUser) {
    const nameInput = document.getElementById("customer-name");
    const emailInput = document.getElementById("customer-email");
    if (nameInput && !nameInput.value) nameInput.value = currentUser.name || "";
    if (emailInput && !emailInput.value)
      emailInput.value = currentUser.email || "";
  }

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

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const confirmationBox = document.getElementById("order-confirmation");
    if (confirmationBox) {
      confirmationBox.classList.add("d-none");
    }

    const results = fields.map((field) => validateField(field));
    if (!results.every(Boolean)) {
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

    const token = getAuthToken();
    if (!token) {
      if (confirmationBox) {
        confirmationBox.className = "alert alert-warning rounded-0 fs-7";
        confirmationBox.innerHTML = `
          Please <a href="/login.html?redirect=/checkout.html" class="fw-bold text-decoration-underline">log in</a> to place your order.
        `;
      }
      return;
    }

    const customerName = document.getElementById("customer-name").value.trim();
    const customerEmail = document
      .getElementById("customer-email")
      .value.trim();
    const customerPhone = document
      .getElementById("customer-phone")
      .value.trim();
    const customerAddress = document
      .getElementById("customer-address")
      .value.trim();
    const { total } = calculateCartTotals();

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          customerName,
          email: customerEmail,
          phone: customerPhone,
          address: customerAddress,
          items: cart,
          totalAmount: total,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          clearAuthSession();
          updateAuthNavbar();
          if (confirmationBox) {
            confirmationBox.className = "alert alert-warning rounded-0 fs-7";
            confirmationBox.innerHTML = `
              Your session has expired. Please <a href="/login.html?redirect=/checkout.html" class="fw-bold text-decoration-underline">log in again</a> to place your order.
            `;
          }
          return;
        }

        if (confirmationBox) {
          confirmationBox.className = "alert alert-danger rounded-0 fs-7";
          confirmationBox.textContent =
            data.message || "Unable to place order right now.";
        }
        return;
      }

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
          <strong>Thank you, ${escapeHtml(customerName)}!</strong> Your order (${formatPKR(
            total,
          )}) has been placed.<br />
          <span class="text-muted">Order ID: <code>${escapeHtml(data.order._id)}</code></span>
          <a href="/home.html#shop" class="fw-bold text-decoration-underline ms-2">Continue Shopping</a>
        `;
      }
    } catch (error) {
      console.error("Order submission error:", error);
      if (confirmationBox) {
        confirmationBox.className = "alert alert-danger rounded-0 fs-7";
        confirmationBox.textContent =
          "Network error while placing order. Please try again.";
      }
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

/* 10. Login & Register Pages (login.ejs & register.ejs) */
function initLoginPage() {
  const form = document.getElementById("login-form");
  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const alertBox = document.getElementById("login-alert");
    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    if (alertBox) {
      alertBox.classList.add("d-none");
    }

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (alertBox) {
          alertBox.className = "alert alert-danger rounded-0 fs-7";
          alertBox.textContent = data.message || "Invalid email or password.";
        }
        return;
      }

      saveAuthSession(data.token, data.user);
      if (alertBox) {
        alertBox.className = "alert alert-success rounded-0 fs-7";
        alertBox.textContent = "Login successful! Redirecting...";
      }

      const params = new URLSearchParams(window.location.search);
      const redirectUrl = params.get("redirect") || "/home.html";
      setTimeout(() => {
        window.location.href = redirectUrl;
      }, 500);
    } catch (error) {
      console.error("Login request failed:", error);
      if (alertBox) {
        alertBox.className = "alert alert-danger rounded-0 fs-7";
        alertBox.textContent = "Unable to connect to server. Please try again.";
      }
    }
  });
}

function initRegisterPage() {
  const form = document.getElementById("register-form");
  if (!form) return;

  const patterns = {
    name: /^[a-zA-Z\s'-]{3,50}$/,
    email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    password: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&^_-]{6,64}$/,
  };

  const errorMessages = {
    name: "Please enter a valid full name (3–50 letters).",
    email: "Please enter a valid email address (e.g., name@example.com).",
    password:
      "Password must be at least 6 characters and include at least one letter and one number.",
  };

  const fields = [
    { inputId: "register-name", errorId: "error-register-name", key: "name" },
    {
      inputId: "register-email",
      errorId: "error-register-email",
      key: "email",
    },
    {
      inputId: "register-password",
      errorId: "error-register-password",
      key: "password",
    },
  ];

  function validateField({ inputId, errorId, key }) {
    const inputEl = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (!inputEl || !errorEl) return true;

    const value = key === "password" ? inputEl.value : inputEl.value.trim();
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

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const alertBox = document.getElementById("register-alert");
    if (alertBox) {
      alertBox.classList.add("d-none");
    }

    const results = fields.map((field) => validateField(field));
    if (!results.every(Boolean)) {
      return;
    }

    const name = document.getElementById("register-name").value.trim();
    const email = document.getElementById("register-email").value.trim();
    const password = document.getElementById("register-password").value;

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (alertBox) {
          alertBox.className = "alert alert-danger rounded-0 fs-7";
          alertBox.textContent = data.message || "Registration failed.";
        }
        return;
      }

      saveAuthSession(data.token, data.user);
      if (alertBox) {
        alertBox.className = "alert alert-success rounded-0 fs-7";
        alertBox.textContent = "Account created! Redirecting...";
      }

      setTimeout(() => {
        window.location.href = "/home.html";
      }, 500);
    } catch (error) {
      console.error("Registration request failed:", error);
      if (alertBox) {
        alertBox.className = "alert alert-danger rounded-0 fs-7";
        alertBox.textContent = "Unable to connect to server. Please try again.";
      }
    }
  });
}

/* 11. Initialize App */
document.addEventListener("DOMContentLoaded", async () => {
  updateAuthNavbar();
  updateCartCount();
  initCartDrawer();

  renderCartPage();
  initCartInteractions();

  renderCheckoutSummary();
  initCheckoutPage();

  initLoginPage();
  initRegisterPage();

  if (document.getElementById("product-grid")) {
    const products = await fetchProducts();
    renderProductGrid(products);
  }

  if (document.getElementById("product-detail-main")) {
    await initProductDetailPage();
  }
});
