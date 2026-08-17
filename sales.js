const {
  loadSharedState,
  loadCart,
  saveCart,
  getCategoryStyle,
  formatPrice,
  capitalize,
  sanitizePhone,
  applyTheme
} = window.EtalaseStore;

let sharedState = loadSharedState();
let cart = loadCart();
let lastSharedSnapshot = localStorage.getItem(window.EtalaseStore.SHARED_STATE_KEY) || "";

const ui = {
  currentView: "dashboard",
  activeCategory: "all",
  modalProductId: null
};

const els = {
  brandTitle: document.getElementById("brandTitle"),
  brandEyebrow: document.getElementById("brandEyebrow"),
  brandLogoFallback: document.getElementById("brandLogoFallback"),
  logoButton: document.getElementById("logoButton"),
  infoButton: document.getElementById("infoButton"),
  cartButton: document.getElementById("cartButton"),
  backButton: document.getElementById("backButton"),
  categoryStrip: document.getElementById("categoryStrip"),
  productGrid: document.getElementById("productGrid"),
  sectionTitle: document.getElementById("sectionTitle"),
  sectionNote: document.getElementById("sectionNote"),
  cartCount: document.getElementById("cartCount"),
  cartItems: document.getElementById("cartItems"),
  cartSummaryCount: document.getElementById("cartSummaryCount"),
  cartSummaryTotal: document.getElementById("cartSummaryTotal"),
  payButton: document.getElementById("payButton"),
  infoTitle: document.getElementById("infoTitle"),
  infoBody: document.getElementById("infoBody"),
  infoPhone: document.getElementById("infoPhone"),
  infoGallery: document.getElementById("infoGallery"),
  detailModal: document.getElementById("detailModal"),
  modalBackButton: document.getElementById("modalBackButton"),
  modalMedia: document.getElementById("modalMedia"),
  modalCategory: document.getElementById("modalCategory"),
  modalTitle: document.getElementById("modalTitle"),
  modalPrice: document.getElementById("modalPrice"),
  modalDescription: document.getElementById("modalDescription"),
  modalQty: document.getElementById("modalQty"),
  modalStock: document.getElementById("modalStock"),
  askButton: document.getElementById("askButton"),
  buyButton: document.getElementById("buyButton"),
  toast: document.getElementById("toast"),
  views: document.querySelectorAll(".view-panel")
};

bindEvents();
renderAll();

window.addEventListener("storage", (event) => {
  if (event.key === window.EtalaseStore.SHARED_STATE_KEY) {
    sharedState = loadSharedState();
    lastSharedSnapshot = localStorage.getItem(window.EtalaseStore.SHARED_STATE_KEY) || "";
    applyTheme(sharedState.theme);
    renderAll();
  }
});

window.addEventListener("focus", () => {
  sharedState = loadSharedState();
  cart = loadCart();
  lastSharedSnapshot = localStorage.getItem(window.EtalaseStore.SHARED_STATE_KEY) || "";
  applyTheme(sharedState.theme);
  renderAll();
});

setInterval(() => {
  const nextSnapshot = localStorage.getItem(window.EtalaseStore.SHARED_STATE_KEY) || "";
  if (nextSnapshot && nextSnapshot !== lastSharedSnapshot) {
    lastSharedSnapshot = nextSnapshot;
    sharedState = loadSharedState();
    applyTheme(sharedState.theme);
    renderAll();
  }
}, 1000);

function bindEvents() {
  els.logoButton.addEventListener("click", () => goDashboard());
  els.infoButton.addEventListener("click", () => switchView("info"));
  els.cartButton.addEventListener("click", () => switchView("cart"));
  els.backButton.addEventListener("click", handleBack);
  els.payButton.addEventListener("click", handlePay);
  els.modalBackButton.addEventListener("click", closeModal);
  els.detailModal.addEventListener("click", (event) => {
    if (event.target === els.detailModal) closeModal();
  });
  els.askButton.addEventListener("click", () => {
    closeModal();
    switchView("info");
  });
  els.buyButton.addEventListener("click", () => {
    if (!ui.modalProductId) return;
    addToCart(ui.modalProductId, Number(els.modalQty.value) || 1);
    closeModal();
  });
}

function renderAll() {
  applyTheme(sharedState.theme);
  renderBranding();
  renderCategoryStrip();
  renderProducts();
  renderCart();
  renderInfo();
}

function renderBranding() {
  els.brandTitle.textContent = sharedState.branding.title;
  els.brandEyebrow.textContent = sharedState.branding.eyebrow;

  if (sharedState.branding.logoImage) {
    els.logoButton.style.backgroundImage = `url('${sharedState.branding.logoImage}')`;
    els.logoButton.classList.add("has-logo-image");
    els.brandLogoFallback.textContent = "";
  } else {
    els.logoButton.style.backgroundImage = "";
    els.logoButton.classList.remove("has-logo-image");
    els.brandLogoFallback.textContent = "Logo";
  }
}

function renderCategoryStrip() {
  const categories = ["all", ...sharedState.categories];
  els.categoryStrip.innerHTML = categories.map((category) => {
    const active = ui.activeCategory === category ? "active" : "";
    return `<button class="tag-button ${active}" type="button" data-category="${category}">${capitalize(category)}</button>`;
  }).join("");

  els.categoryStrip.querySelectorAll("[data-category]").forEach((button) => {
    button.addEventListener("click", () => {
      ui.activeCategory = button.dataset.category;
      renderCategoryStrip();
      renderProducts();
    });
  });
}

function renderProducts() {
  const products = [...sharedState.products]
    .filter((product) => ui.activeCategory === "all" || product.category === ui.activeCategory)
    .sort((a, b) => a.name.localeCompare(b.name, "id"));

  els.sectionTitle.textContent = ui.activeCategory === "all" ? "Kategori All" : `Kategori ${capitalize(ui.activeCategory)}`;
  els.sectionNote.textContent = products.length ? `${products.length} produk tampil dan bisa dibuka detailnya.` : "Belum ada produk di kategori ini.";
  els.productGrid.innerHTML = products.length
    ? products.map((product) => renderProductCard(product)).join("")
    : `<div class="empty-state">Belum ada produk.</div>`;

  els.productGrid.querySelectorAll("[data-open]").forEach((button) => {
    button.addEventListener("click", () => openModal(button.dataset.open));
  });
}

function renderProductCard(product) {
  const categoryStyle = getCategoryStyle(product.category);
  return `
    <article class="product-card">
      <button class="product-thumb" type="button" data-open="${product.id}" style="background-image:url('${product.image}')"></button>
      <div class="product-meta">
        <div class="product-title-row">
          <h4>${product.name}</h4>
        </div>
        <span class="category-pill" style="background:${categoryStyle.bg};color:${categoryStyle.color};">${capitalize(product.category)}</span>
        <p class="product-desc">Stok ${product.stock}</p>
        <div class="product-footer">
          <span class="price-text">${formatPrice(product.price)}</span>
          <button class="mini-button" type="button" data-open="${product.id}">Lihat Detail</button>
        </div>
      </div>
    </article>
  `;
}

function renderCart() {
  cart = cart.filter((item) => sharedState.products.some((product) => product.id === item.productId));
  saveCart(cart);

  if (!cart.length) {
    els.cartItems.innerHTML = `<div class="empty-state">Keranjang masih kosong.</div>`;
    els.cartSummaryCount.textContent = "0";
    els.cartSummaryTotal.textContent = formatPrice(0);
    els.payButton.disabled = true;
  } else {
    els.cartItems.innerHTML = cart.map((item) => {
      const product = sharedState.products.find((entry) => entry.id === item.productId);
      return `
        <article class="cart-item">
          <div class="cart-thumb" style="background-image:url('${product.image}')"></div>
          <div class="cart-line">
            <h4>${product.name}</h4>
            <small>${capitalize(product.category)} | ${formatPrice(product.price)}</small>
            <div class="cart-qty">
              <button class="mini-button" type="button" data-step-id="${product.id}" data-step="-1">-</button>
              <strong>${item.quantity}</strong>
              <button class="mini-button" type="button" data-step-id="${product.id}" data-step="1">+</button>
              <button class="ghost-button" type="button" data-remove-id="${product.id}">Hapus</button>
            </div>
          </div>
          <strong>${formatPrice(product.price * item.quantity)}</strong>
        </article>
      `;
    }).join("");

    els.cartItems.querySelectorAll("[data-step-id]").forEach((button) => {
      button.addEventListener("click", () => updateCart(button.dataset.stepId, Number(button.dataset.step)));
    });
    els.cartItems.querySelectorAll("[data-remove-id]").forEach((button) => {
      button.addEventListener("click", () => removeCartItem(button.dataset.removeId));
    });

    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => {
      const product = sharedState.products.find((entry) => entry.id === item.productId);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0);
    els.cartSummaryCount.textContent = totalCount;
    els.cartSummaryTotal.textContent = formatPrice(totalPrice);
    els.payButton.disabled = false;
  }

  els.cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
}

function renderInfo() {
  els.infoTitle.textContent = sharedState.info.title;
  els.infoBody.textContent = sharedState.info.body;
  els.infoPhone.textContent = sharedState.info.phone ? `Nomor telepon: ${sharedState.info.phone}` : "";
  els.infoGallery.innerHTML = sharedState.info.images.map((image, index) => `
    <div class="info-frame">
      <div class="info-frame-image" style="background-image:url('${image}')"></div>
      <span>Bingkai ${index + 1}</span>
    </div>
  `).join("");
}

function switchView(viewName) {
  ui.currentView = viewName;
  els.views.forEach((view) => {
    view.classList.toggle("active", view.dataset.view === viewName || (viewName === "dashboard" && view.dataset.view === "dashboard"));
  });
  document.querySelectorAll('[data-view="dashboard"]').forEach((view) => {
    view.classList.toggle("active", viewName === "dashboard");
  });
}

function handleBack() {
  if (!els.detailModal.hidden) {
    closeModal();
    return;
  }
  if (ui.currentView === "dashboard") {
    ui.activeCategory = "all";
    renderCategoryStrip();
    renderProducts();
    return;
  }
  goDashboard();
}

function goDashboard() {
  ui.activeCategory = "all";
  switchView("dashboard");
  renderCategoryStrip();
  renderProducts();
}

function openModal(productId) {
  const product = sharedState.products.find((entry) => entry.id === productId);
  if (!product) return;

  ui.modalProductId = product.id;
  const categoryStyle = getCategoryStyle(product.category);
  els.modalMedia.style.backgroundImage = `url('${product.image}')`;
  els.modalCategory.textContent = capitalize(product.category);
  els.modalCategory.style.background = categoryStyle.bg;
  els.modalCategory.style.color = categoryStyle.color;
  els.modalTitle.textContent = product.name;
  els.modalPrice.textContent = formatPrice(product.price);
  els.modalDescription.textContent = product.details || "Produk ini siap dibeli dan bisa langsung dimasukkan ke keranjang.";
  els.modalQty.value = 1;
  els.modalQty.max = String(product.stock);
  els.modalStock.textContent = `Maksimal ${product.stock} item`;
  els.detailModal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModal() {
  els.detailModal.hidden = true;
  ui.modalProductId = null;
  document.body.style.overflow = "";
}

function addToCart(productId, quantity) {
  const product = sharedState.products.find((entry) => entry.id === productId);
  if (!product) return;
  const safeQuantity = Math.max(1, Math.min(quantity, product.stock));
  const existing = cart.find((item) => item.productId === productId);
  if (existing) {
    existing.quantity = Math.min(existing.quantity + safeQuantity, product.stock);
  } else {
    cart.push({ productId, quantity: safeQuantity });
  }
  saveCart(cart);
  renderCart();
  showToast("Dimasukan ke keranjang!");
}

function updateCart(productId, step) {
  const product = sharedState.products.find((entry) => entry.id === productId);
  const item = cart.find((entry) => entry.productId === productId);
  if (!product || !item) return;
  item.quantity = Math.max(1, Math.min(item.quantity + step, product.stock));
  saveCart(cart);
  renderCart();
}

function removeCartItem(productId) {
  cart = cart.filter((item) => item.productId !== productId);
  saveCart(cart);
  renderCart();
}

function handlePay() {
  const phone = sanitizePhone(sharedState.info.phone || "");
  if (!phone) {
    showToast("Nomor telepon admin belum diatur.");
    return;
  }
  window.location.href = `tel:${phone}`;
}

let toastTimer;
function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2200);
}
