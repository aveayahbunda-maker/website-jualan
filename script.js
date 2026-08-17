const STORAGE_KEY = "ruang-etalase-state-v1";

const categoryPalette = {
  all: { bg: "#5e3b34", color: "#fff6ef" },
  barang: { bg: "#dfcfbc", color: "#4f372d" },
  makanan: { bg: "#7f3134", color: "#fff0eb" },
  minuman: { bg: "#d2d6d4", color: "#4b4948" },
  aksesoris: { bg: "#b79f88", color: "#33261f" },
  koleksi: { bg: "#b95549", color: "#fff3ef" }
};

const defaultInfo = {
  title: "Tentang Penjual",
  body:
    " kamu hebat.\n\nkamu admin",
  phone: "08123456789"
};

function makePlaceholder(title, accentA, accentB) {
  const safeTitle = encodeURIComponent(title);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 900 700'>
    <defs>
      <linearGradient id='g' x1='0' x2='1' y1='0' y2='1'>
        <stop offset='0%' stop-color='${accentA}'/>
        <stop offset='100%' stop-color='${accentB}'/>
      </linearGradient>
    </defs>
    <rect width='900' height='700' rx='42' fill='url(#g)'/>
               <circle cx='180' cy='160' r='120' fill='rgba(255,255,255,0.14)'/>
    <circle cx='740' cy='560' r='180' fill='rgba(255,255,255,0.10)'/>
          <rect x='90' y='490' width='720' height='84' rx='42' fill='rgba(255,255,255,0.18)'/>
    <text x='90' y='260' fill='white' font-size='54' font-family='Arial' font-weight='700'>${title}</text>
                                 <text x='90' y='330' fill='rgba(255,255,255,0.82)' font-size='28' font-family='Arial'>Foto produk bisa diganti oleh admin</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg).replace(safeTitle, encodeURIComponent(title))}`;
}

const starterProducts = [
  {
    id: crypto.randomUUID(),
    name: "Brownies Coklat Lembut",
    category: "makanan",
    price: 48000,
    stock: 12,
    image: makePlaceholder("Brownies", "#7d2f33", "#c18e6d"),
    description: "Brownies padat lembut dengan aroma coklat pekat dan topping almond tipis.",
    details: "Cocok untuk hampers, acara kecil, atau stok camilan premium di rumah. Disimpan baik selama 3 hari suhu ruang."
  },
  {
    id: crypto.randomUUID(),
    name: "Kotak Penyimpanan Rotan",
    category: "barang",
    price: 135000,
    stock: 8,
    image: makePlaceholder("Rotan Box", "#85624e", "#d8c1a4"),
    description: "Kotak serbaguna bergaya natural untuk meja kerja atau ruang tamu.",
    details: "Anyaman rapi dengan lapisan dalam lembut. Pas untuk organizer alat tulis, skincare, atau stok kecil usaha."
  },
  {
    id: crypto.randomUUID(),
    name: "Kopi Maroon Blend",
    category: "minuman",
    price: 72000,
    stock: 20,
    image: makePlaceholder("Coffee Blend", "#574640", "#9f5f52"),
    description: "Biji kopi house blend dengan rasa coklat, karamel, dan akhir yang halus.",
    details: "Tersedia dalam bentuk biji atau giling. Cocok untuk manual brew dan espresso rumahan."
  },
  {
    id: crypto.randomUUID(),
    name: "Tas Kulit Mini",
    category: "aksesoris",
    price: 189000,
    stock: 6,
    image: makePlaceholder("Mini Bag", "#7b5b4a", "#ad8370"),
    description: "Tas kecil warna bumi dengan siluet simpel dan kesan elegan.",
    details: "Muatan pas untuk dompet, handphone, dan perlengkapan penting harian. Jahitan rapi dan nyaman dipakai."
  },
  {
    id: crypto.randomUUID(),
    name: "Paket Koleksi Premium",
    category: "koleksi",
    price: 250000,
    stock: 4,
    image: makePlaceholder("Premium Set", "#7b3133", "#5d6468"),
    description: "Paket gabungan pilihan penjual untuk hadiah atau display utama toko.",
    details: "Isi paket bisa disesuaikan sesuai stok. Cocok untuk promosi bundling, hadiah, atau edisi terbatas."
  }
];

const state = loadState();
const ui = {
  currentView: "dashboard",
  previousView: "dashboard",
  activeCategory: "all",
  modalProductId: null,
  infoFocusId: null,
  uploadedImageData: ""
};

const els = {
  productGrid: document.getElementById("productGrid"),
  categoryStrip: document.getElementById("categoryStrip"),
  categoryOptions: document.getElementById("categoryOptions"),
  cartCount: document.getElementById("cartCount"),
  cartItems: document.getElementById("cartItems"),
  cartSummaryCount: document.getElementById("cartSummaryCount"),
  cartSummaryTotal: document.getElementById("cartSummaryTotal"),
  sectionTitle: document.getElementById("sectionTitle"),
  sectionNote: document.getElementById("sectionNote"),
  productForm: document.getElementById("productForm"),
  categoryForm: document.getElementById("categoryForm"),
  infoForm: document.getElementById("infoForm"),
  productId: document.getElementById("productId"),
  productName: document.getElementById("productName"),
  productCategory: document.getElementById("productCategory"),
  productPrice: document.getElementById("productPrice"),
  productStock: document.getElementById("productStock"),
  productImageFile: document.getElementById("productImageFile"),
  productImage: document.getElementById("productImage"),
  imagePreview: document.getElementById("imagePreview"),
  productDetails: document.getElementById("productDetails"),
  resetFormButton: document.getElementById("resetFormButton"),
  newCategory: document.getElementById("newCategory"),
  infoTitle: document.getElementById("infoTitle"),
  infoBody: document.getElementById("infoBody"),
  infoPhone: document.getElementById("infoPhone"),
  infoHeadingInput: document.getElementById("infoHeadingInput"),
  infoBodyInput: document.getElementById("infoBodyInput"),
  infoPhoneInput: document.getElementById("infoPhoneInput"),
  adminList: document.getElementById("adminList"),
  categoryAdminList: document.getElementById("categoryAdminList"),
  adminToggle: document.getElementById("adminToggle"),
  appFrame: document.getElementById("appFrame"),
  cartButton: document.getElementById("cartButton"),
  infoButton: document.getElementById("infoButton"),
  payButton: document.getElementById("payButton"),
  backButton: document.getElementById("backButton"),
  logoButton: document.getElementById("logoButton"),
  toast: document.getElementById("toast"),
  detailModal: document.getElementById("detailModal"),
  modalBackButton: document.getElementById("modalBackButton"),
  modalMedia: document.getElementById("modalMedia"),
  modalCategory: document.getElementById("modalCategory"),
  modalTitle: document.getElementById("modalTitle"),
  modalPrice: document.getElementById("modalPrice"),
  modalDescription: document.getElementById("modalDescription"),
  modalDetails: document.getElementById("modalDetails"),
  modalQty: document.getElementById("modalQty"),
  modalStock: document.getElementById("modalStock"),
  askButton: document.getElementById("askButton"),
  buyButton: document.getElementById("buyButton"),
  views: document.querySelectorAll(".view-panel")
};

bindEvents();
syncInfoInputs();
renderEverything();

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (error) {
      console.warn("Gagal membaca data tersimpan, memakai data awal.", error);
    }
  }

  return {
    categories: ["barang", "makanan", "minuman", "aksesoris", "koleksi"],
    products: starterProducts,
    cart: [],
    info: defaultInfo
  };
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function bindEvents() {
  els.productForm.addEventListener("submit", handleProductSubmit);
  els.categoryForm.addEventListener("submit", handleCategorySubmit);
  els.infoForm.addEventListener("submit", handleInfoSubmit);
  els.resetFormButton.addEventListener("click", resetProductForm);
  els.productImageFile.addEventListener("change", handleImageFileChange);
  els.productImage.addEventListener("input", () => {
    if (!ui.uploadedImageData) {
      updateImagePreview(els.productImage.value.trim());
    }
  });

  els.adminToggle.addEventListener("click", () => {
    els.appFrame.classList.toggle("hidden-admin");
    els.adminToggle.textContent = els.appFrame.classList.contains("hidden-admin")
      ? "Tampilkan"
      : "Sembunyikan";
  });

  els.cartButton.addEventListener("click", () => switchView("cart"));
  els.infoButton.addEventListener("click", () => switchView("info"));
  els.payButton.addEventListener("click", handlePay);
  els.logoButton.addEventListener("click", () => goDashboardHome());
  els.backButton.addEventListener("click", handleBack);

  els.modalBackButton.addEventListener("click", closeModal);
  els.detailModal.addEventListener("click", (event) => {
    if (event.target === els.detailModal) {
      closeModal();
    }
  });

  els.askButton.addEventListener("click", () => {
    ui.infoFocusId = null;
    closeModal();
    switchView("info");
  });

  els.buyButton.addEventListener("click", () => {
    const product = getProductById(ui.modalProductId);
    if (!product) return;
    addToCart(product.id, Number(els.modalQty.value) || 1);
    closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !els.detailModal.hidden) {
      closeModal();
    }
  });
}

function renderEverything() {
  renderCategoryStrip();
  renderDashboard();
  renderCart();
  renderInfoPage();
  renderAdminList();
  renderCategoryAdminList();
  renderCounts();
}

function renderCounts() {
  const cartCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  els.cartCount.textContent = cartCount;
}

function renderCategoryStrip() {
  const categories = ["all", ...state.categories];
  els.categoryStrip.innerHTML = categories
    .map((category) => {
      const activeClass = ui.activeCategory === category ? "active" : "";
      return `<button class="tag-button ${activeClass}" type="button" data-category="${category}">${capitalize(category)}</button>`;
    })
    .join("");

  els.categoryStrip.querySelectorAll("[data-category]").forEach((button) => {
    button.addEventListener("click", () => {
      ui.activeCategory = button.dataset.category;
      renderDashboard();
      renderCategoryStrip();
    });
  });

  els.categoryOptions.innerHTML = state.categories
    .map((category) => `<option value="${category}"></option>`)
    .join("");
}

function renderDashboard() {
  const filteredProducts = getFilteredProducts(ui.activeCategory);

  els.sectionTitle.textContent =
    ui.activeCategory === "all" ? "Kategori All" : `Kategori ${capitalize(ui.activeCategory)}`;
  els.sectionNote.textContent =
    filteredProducts.length > 0
      ? `${filteredProducts.length} produk tampil dan bisa dibuka detailnya.`
      : "Belum ada produk yang cocok dengan filter ini.";

  els.productGrid.innerHTML = renderProductCards(filteredProducts, true);
  attachProductCardEvents(els.productGrid);
}

function renderProductCards(products, withFooter, emptyLabel = "Belum ada produk.") {
  if (!products.length) {
    return `<div class="empty-state">${emptyLabel}</div>`;
  }

  return products
    .map((product) => {
      const categoryStyle = getCategoryStyle(product.category);
      const stockLabel = product.stock > 0 ? `Stok ${product.stock}` : "Stok habis";
      const footer = withFooter
        ? `<div class="product-footer">
            <span class="price-text">${formatPrice(product.price)}</span>
            <button class="mini-button" type="button" data-open="${product.id}">Lihat Detail</button>
          </div>`
        : `<div class="product-footer">
            <span class="price-text">${formatPrice(product.price)}</span>
            <button class="mini-button" type="button" data-open="${product.id}">Buka</button>
          </div>`;

      return `
        <article class="product-card">
          <button class="product-thumb" type="button" data-open="${product.id}" style="background-image:url('${product.image}')"></button>
          <div class="product-meta">
            <div class="product-title-row">
              <h4>${product.name}</h4>
            </div>
            <span class="category-pill" style="background:${categoryStyle.bg};color:${categoryStyle.color};">${capitalize(product.category)}</span>
            <p class="product-desc">${stockLabel}</p>
            ${footer}
          </div>
        </article>
      `;
    })
    .join("");
}

function attachProductCardEvents(root) {
  root.querySelectorAll("[data-open]").forEach((button) => {
    button.addEventListener("click", () => openModal(button.dataset.open));
  });
}

function renderCart() {
  if (!state.cart.length) {
    els.cartItems.innerHTML = `<div class="empty-state cart-empty">Keranjang masih kosong. Tekan tombol beli di detail produk untuk menyimpan barang ke sini.</div>`;
    els.cartSummaryCount.textContent = "0";
    els.cartSummaryTotal.textContent = formatPrice(0);
    els.payButton.disabled = true;
    return;
  }

  const items = state.cart
    .map((item) => {
      const product = getProductById(item.productId);
      if (!product) return "";

      return `
        <article class="cart-item">
          <div class="cart-thumb" style="background-image:url('${product.image}')"></div>
          <div class="cart-line">
            <h4>${product.name}</h4>
            <small>${capitalize(product.category)} | ${formatPrice(product.price)}</small>
            <div class="cart-qty">
              <button class="mini-button" type="button" data-cart-change="${product.id}" data-step="-1">-</button>
              <strong>${item.quantity}</strong>
              <button class="mini-button" type="button" data-cart-change="${product.id}" data-step="1">+</button>
              <button class="ghost-button" type="button" data-cart-remove="${product.id}">Hapus</button>
            </div>
          </div>
          <strong>${formatPrice(product.price * item.quantity)}</strong>
        </article>
      `;
    })
    .join("");

  els.cartItems.innerHTML = items;

  els.cartItems.querySelectorAll("[data-cart-change]").forEach((button) => {
    button.addEventListener("click", () => {
      updateCartQuantity(button.dataset.cartChange, Number(button.dataset.step));
    });
  });

  els.cartItems.querySelectorAll("[data-cart-remove]").forEach((button) => {
    button.addEventListener("click", () => removeCartItem(button.dataset.cartRemove));
  });

  const totalCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = state.cart.reduce((sum, item) => {
    const product = getProductById(item.productId);
    return sum + (product ? product.price * item.quantity : 0);
  }, 0);

  els.cartSummaryCount.textContent = totalCount;
  els.cartSummaryTotal.textContent = formatPrice(totalPrice);
  els.payButton.disabled = false;
}

function renderInfoPage() {
  els.infoTitle.textContent = state.info.title;
  els.infoBody.textContent = state.info.body;
  els.infoPhone.textContent = state.info.phone ? `Nomor telepon: ${state.info.phone}` : "";
}

function renderAdminList() {
  const products = [...state.products].sort((a, b) => a.name.localeCompare(b.name, "id"));

  els.adminList.innerHTML = products
    .map((product) => `
      <article class="admin-list-item">
        <div>
          <h4>${product.name}</h4>
          <p>${capitalize(product.category)} | ${formatPrice(product.price)} | Stok ${product.stock}</p>
        </div>
        <div class="admin-item-actions">
          <button class="mini-button" type="button" data-edit="${product.id}">Edit</button>
          <button class="ghost-button" type="button" data-delete="${product.id}">Hapus</button>
        </div>
      </article>
    `)
    .join("");

  els.adminList.querySelectorAll("[data-edit]").forEach((button) => {
    button.addEventListener("click", () => fillProductForm(button.dataset.edit));
  });

  els.adminList.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => deleteProduct(button.dataset.delete));
  });
}

function renderCategoryAdminList() {
  els.categoryAdminList.innerHTML = state.categories
    .map((category) => `
      <span class="category-chip">
        ${capitalize(category)}
        <button class="chip-delete" type="button" data-category-delete="${category}" aria-label="Hapus kategori ${category}">x</button>
      </span>
    `)
    .join("");

  els.categoryAdminList.querySelectorAll("[data-category-delete]").forEach((button) => {
    button.addEventListener("click", () => deleteCategory(button.dataset.categoryDelete));
  });
}

function switchView(viewName) {
  ui.previousView = ui.currentView;
  ui.currentView = viewName;
  els.views.forEach((view) => {
    view.classList.toggle("active", view.dataset.view === viewName || (viewName === "dashboard" && view.dataset.view === "dashboard"));
  });

  document.querySelectorAll('[data-view="dashboard"]').forEach((node) => {
    node.classList.toggle("active", viewName === "dashboard");
  });

  if (viewName === "info") {
    renderInfoPage();
  }

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function handleBack() {
  if (!els.detailModal.hidden) {
    closeModal();
    return;
  }

  if (ui.currentView === "dashboard") {
    ui.activeCategory = "all";
    renderCategoryStrip();
    renderDashboard();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  switchView("dashboard");
}

function goDashboardHome() {
  ui.activeCategory = "all";
  renderCategoryStrip();
  renderDashboard();
  switchView("dashboard");
}

function openModal(productId) {
  const product = getProductById(productId);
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
  els.modalDetails.textContent = "";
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

async function handleProductSubmit(event) {
  event.preventDefault();

  const category = normalizeCategory(els.productCategory.value);
  if (!category) {
    showToast("Kategori belum diisi.");
    return;
  }

  const uploadedImage = await resolveProductImage();

  const nextProduct = {
    id: els.productId.value || crypto.randomUUID(),
    name: els.productName.value.trim(),
    category,
    price: Number(els.productPrice.value),
    stock: Math.max(1, Number(els.productStock.value)),
    image: uploadedImage || makePlaceholder(els.productName.value.trim(), "#7c3937", "#b69676"),
    details: els.productDetails.value.trim()
  };

  const existingIndex = state.products.findIndex((product) => product.id === nextProduct.id);
  if (existingIndex >= 0) {
    state.products[existingIndex] = nextProduct;
    showToast("Produk berhasil diperbarui.");
  } else {
    state.products.push(nextProduct);
    showToast("Produk baru berhasil ditambahkan.");
  }

  ensureCategory(nextProduct.category);
  saveAndRefresh();
  resetProductForm();
}

function handleCategorySubmit(event) {
  event.preventDefault();
  const category = normalizeCategory(els.newCategory.value);
  if (!category) return;

  if (state.categories.includes(category)) {
    showToast("Kategori itu sudah ada.");
    return;
  }

  state.categories.push(category);
  saveAndRefresh();
  els.newCategory.value = "";
  showToast("Kategori baru ditambahkan.");
}

function handleInfoSubmit(event) {
  event.preventDefault();
  state.info.title = els.infoHeadingInput.value.trim();
  state.info.body = els.infoBodyInput.value.trim();
  state.info.phone = els.infoPhoneInput.value.trim();
  saveAndRefresh();
  showToast("Halaman info berhasil diperbarui.");
}

function deleteCategory(category) {
  const stillUsed = state.products.some((product) => product.category === category);
  if (stillUsed) {
    showToast("Kategori masih dipakai produk, jadi belum bisa dihapus.");
    return;
  }

  state.categories = state.categories.filter((item) => item !== category);
  if (ui.activeCategory === category) {
    ui.activeCategory = "all";
  }
  saveAndRefresh();
  showToast("Kategori berhasil dihapus.");
}

function fillProductForm(productId) {
  const product = getProductById(productId);
  if (!product) return;

  els.productId.value = product.id;
  els.productName.value = product.name;
  els.productCategory.value = product.category;
  els.productPrice.value = product.price;
  els.productStock.value = product.stock;
  els.productImage.value = product.image.startsWith("data:image") ? "" : product.image;
  ui.uploadedImageData = product.image.startsWith("data:image") ? product.image : "";
  updateImagePreview(product.image);
  els.productDetails.value = product.details || "";
  window.scrollTo({ top: 0, behavior: "smooth" });
  showToast("Mode edit produk aktif.");
}

function resetProductForm() {
  els.productForm.reset();
  els.productId.value = "";
  ui.uploadedImageData = "";
  updateImagePreview("");
}

function deleteProduct(productId) {
  state.products = state.products.filter((product) => product.id !== productId);
  state.cart = state.cart.filter((item) => item.productId !== productId);

  if (ui.infoFocusId === productId) {
    ui.infoFocusId = null;
  }

  saveAndRefresh();
  resetProductForm();
  showToast("Produk berhasil dihapus.");
}

function addToCart(productId, quantity) {
  const product = getProductById(productId);
  if (!product) return;

  const safeQuantity = Math.max(1, Math.min(quantity, product.stock));
  const existing = state.cart.find((item) => item.productId === productId);
  const currentQty = existing ? existing.quantity : 0;
  const nextQty = Math.min(currentQty + safeQuantity, product.stock);

  if (existing) {
    existing.quantity = nextQty;
  } else {
    state.cart.push({ productId, quantity: safeQuantity });
  }

  saveAndRefresh();
  showToast("Dimasukan ke keranjang!");
}

function updateCartQuantity(productId, step) {
  const item = state.cart.find((entry) => entry.productId === productId);
  const product = getProductById(productId);
  if (!item || !product) return;

  item.quantity = Math.max(1, Math.min(item.quantity + step, product.stock));
  saveAndRefresh();
}

function removeCartItem(productId) {
  state.cart = state.cart.filter((item) => item.productId !== productId);
  saveAndRefresh();
  showToast("Barang dihapus dari keranjang.");
}

function saveAndRefresh() {
  saveState();
  syncInfoInputs();
  renderEverything();
}

function syncInfoInputs() {
  els.infoHeadingInput.value = state.info.title;
  els.infoBodyInput.value = state.info.body;
  els.infoPhoneInput.value = state.info.phone || "";
}

function ensureCategory(category) {
  if (!state.categories.includes(category)) {
    state.categories.push(category);
  }
}

function getProductById(productId) {
  return state.products.find((product) => product.id === productId);
}

function getFilteredProducts(category) {
  return [...state.products]
    .filter((product) => category === "all" || product.category === category)
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
}

function getCategoryStyle(category) {
  if (categoryPalette[category]) {
    return categoryPalette[category];
  }

  const seed = [...category].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const hue = seed % 360;
  return {
    bg: `hsl(${hue} 28% 74%)`,
    color: `hsl(${hue} 24% 24%)`
  };
}

function normalizeCategory(value) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

async function handleImageFileChange(event) {
  const file = event.target.files?.[0];
  if (!file) {
    ui.uploadedImageData = "";
    updateImagePreview(els.productImage.value.trim());
    return;
  }

  ui.uploadedImageData = await fileToDataUrl(file);
  updateImagePreview(ui.uploadedImageData);
}

async function resolveProductImage() {
  if (ui.uploadedImageData) {
    return ui.uploadedImageData;
  }

  const file = els.productImageFile.files?.[0];
  if (file) {
    ui.uploadedImageData = await fileToDataUrl(file);
    return ui.uploadedImageData;
  }

  return els.productImage.value.trim();
}

function updateImagePreview(image) {
  if (!image) {
    els.imagePreview.classList.remove("has-image");
    els.imagePreview.style.backgroundImage = "";
    els.imagePreview.textContent = "Preview foto produk";
    return;
  }

  els.imagePreview.classList.add("has-image");
  els.imagePreview.style.backgroundImage = `url('${image}')`;
  els.imagePreview.textContent = "Preview foto produk";
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.readAsDataURL(file);
  });
}

function handlePay() {
  if (!state.cart.length) {
    showToast("Keranjang masih kosong.");
    return;
  }

  const rawPhone = (state.info.phone || "").trim();
  const phone = rawPhone.replace(/[^\d+]/g, "");
  if (!phone) {
    showToast("Nomor telepon pembayaran belum diisi admin.");
    return;
  }

  window.location.href = `tel:${phone}`;
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatPrice(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(value);
}

let toastTimer;
function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.remove("show");
  }, 2200);
}
