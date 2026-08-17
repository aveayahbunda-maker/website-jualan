const {
  loadSharedState,
  saveSharedState,
  getCategoryStyle,
  formatPrice,
  capitalize,
  normalizeCategory,
  fileToDataUrl,
  applyTheme
} = window.EtalaseStore;

let state = loadSharedState();

const ui = {
  activeCategory: "all",
  brandLogoData: state.branding.logoImage || "",
  productImageData: "",
  infoImageOneData: state.info.images[0] || "",
  infoImageTwoData: state.info.images[1] || ""
};

const els = {
  logoButton: document.getElementById("logoButton"),
  brandLogoFallback: document.getElementById("brandLogoFallback"),
  categoryStrip: document.getElementById("categoryStrip"),
  sectionTitle: document.getElementById("sectionTitle"),
  sectionNote: document.getElementById("sectionNote"),
  productGrid: document.getElementById("productGrid"),
  infoTitle: document.getElementById("infoTitle"),
  infoBody: document.getElementById("infoBody"),
  infoPhone: document.getElementById("infoPhone"),
  infoGallery: document.getElementById("infoGallery"),
  brandingForm: document.getElementById("brandingForm"),
  brandTitleInput: document.getElementById("brandTitleInput"),
  brandEyebrowInput: document.getElementById("brandEyebrowInput"),
  brandLogoFile: document.getElementById("brandLogoFile"),
  brandLogoPreview: document.getElementById("brandLogoPreview"),
  themeForm: document.getElementById("themeForm"),
  themeCream: document.getElementById("themeCream"),
  themeCoffee: document.getElementById("themeCoffee"),
  themeCocoa: document.getElementById("themeCocoa"),
  themeMaroon: document.getElementById("themeMaroon"),
  productForm: document.getElementById("productForm"),
  productId: document.getElementById("productId"),
  productName: document.getElementById("productName"),
  productCategory: document.getElementById("productCategory"),
  productPrice: document.getElementById("productPrice"),
  productStock: document.getElementById("productStock"),
  productImageFile: document.getElementById("productImageFile"),
  productImagePreview: document.getElementById("productImagePreview"),
  productDetails: document.getElementById("productDetails"),
  resetProductButton: document.getElementById("resetProductButton"),
  categoryForm: document.getElementById("categoryForm"),
  newCategory: document.getElementById("newCategory"),
  categoryAdminList: document.getElementById("categoryAdminList"),
  infoForm: document.getElementById("infoForm"),
  infoHeadingInput: document.getElementById("infoHeadingInput"),
  infoBodyInput: document.getElementById("infoBodyInput"),
  infoPhoneInput: document.getElementById("infoPhoneInput"),
  infoImageOneFile: document.getElementById("infoImageOneFile"),
  infoImageTwoFile: document.getElementById("infoImageTwoFile"),
  infoImageOnePreview: document.getElementById("infoImageOnePreview"),
  infoImageTwoPreview: document.getElementById("infoImageTwoPreview"),
  adminList: document.getElementById("adminList"),
  categoryOptions: document.getElementById("categoryOptions")
};

bindEvents();
syncForms();
renderAdmin();

function bindEvents() {
  els.brandingForm.addEventListener("submit", handleBrandingSubmit);
  els.themeForm.addEventListener("submit", handleThemeSubmit);
  els.productForm.addEventListener("submit", handleProductSubmit);
  els.resetProductButton.addEventListener("click", resetProductForm);
  els.categoryForm.addEventListener("submit", handleCategorySubmit);
  els.infoForm.addEventListener("submit", handleInfoSubmit);

  els.brandLogoFile.addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    ui.brandLogoData = await fileToDataUrl(file);
    setPreview(els.brandLogoPreview, ui.brandLogoData, "Preview logo");
  });

  els.productImageFile.addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    ui.productImageData = await fileToDataUrl(file);
    setPreview(els.productImagePreview, ui.productImageData, "Preview foto produk");
  });

  els.infoImageOneFile.addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    ui.infoImageOneData = await fileToDataUrl(file);
    els.infoImageOnePreview.style.backgroundImage = `url('${ui.infoImageOneData}')`;
  });

  els.infoImageTwoFile.addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    ui.infoImageTwoData = await fileToDataUrl(file);
    els.infoImageTwoPreview.style.backgroundImage = `url('${ui.infoImageTwoData}')`;
  });
}

function syncForms() {
  els.brandTitleInput.value = state.branding.title;
  els.brandEyebrowInput.value = state.branding.eyebrow;
  setPreview(els.brandLogoPreview, state.branding.logoImage, "Preview logo");
  els.themeCream.value = state.theme.cream;
  els.themeCoffee.value = state.theme.coffee;
  els.themeCocoa.value = state.theme.cocoa;
  els.themeMaroon.value = state.theme.maroon;
  els.infoHeadingInput.value = state.info.title;
  els.infoBodyInput.value = state.info.body;
  els.infoPhoneInput.value = state.info.phone;
  els.infoImageOnePreview.style.backgroundImage = `url('${state.info.images[0]}')`;
  els.infoImageTwoPreview.style.backgroundImage = `url('${state.info.images[1]}')`;
}

function renderAdmin() {
  applyTheme(state.theme);
  renderPreviewBranding();
  renderCategoryStrip();
  renderPreviewProducts();
  renderPreviewInfo();
  renderCategoryAdminList();
  renderProductAdminList();
  els.categoryOptions.innerHTML = state.categories.map((category) => `<option value="${category}"></option>`).join("");
}

function renderPreviewBranding() {
  if (state.branding.logoImage) {
    els.logoButton.style.backgroundImage = `url('${state.branding.logoImage}')`;
    els.logoButton.classList.add("has-logo-image");
    els.brandLogoFallback.textContent = "";
  } else {
    els.logoButton.style.backgroundImage = "";
    els.logoButton.classList.remove("has-logo-image");
    els.brandLogoFallback.textContent = "Logo";
  }
}

function renderCategoryStrip() {
  const categories = ["all", ...state.categories];
  els.categoryStrip.innerHTML = categories.map((category) => {
    const active = ui.activeCategory === category ? "active" : "";
    return `<button class="tag-button ${active}" type="button" data-category="${category}">${capitalize(category)}</button>`;
  }).join("");

  els.categoryStrip.querySelectorAll("[data-category]").forEach((button) => {
    button.addEventListener("click", () => {
      ui.activeCategory = button.dataset.category;
      renderCategoryStrip();
      renderPreviewProducts();
    });
  });
}

function renderPreviewProducts() {
  const products = [...state.products]
    .filter((product) => ui.activeCategory === "all" || product.category === ui.activeCategory)
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
  els.sectionTitle.textContent = ui.activeCategory === "all" ? "Kategori All" : `Kategori ${capitalize(ui.activeCategory)}`;
  els.sectionNote.textContent = "Semua perubahan di panel admin akan tampil di website utama.";
  els.productGrid.innerHTML = products.map((product) => {
    const categoryStyle = getCategoryStyle(product.category);
    return `
      <article class="product-card">
        <div class="product-thumb" style="background-image:url('${product.image}')"></div>
        <div class="product-meta">
          <div class="product-title-row"><h4>${product.name}</h4></div>
          <span class="category-pill" style="background:${categoryStyle.bg};color:${categoryStyle.color};">${capitalize(product.category)}</span>
          <p class="product-desc">Stok ${product.stock}</p>
          <div class="product-footer">
            <span class="price-text">${formatPrice(product.price)}</span>
            <button class="mini-button" type="button" data-edit="${product.id}">Edit</button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  els.productGrid.querySelectorAll("[data-edit]").forEach((button) => {
    button.addEventListener("click", () => fillProductForm(button.dataset.edit));
  });
}

function renderPreviewInfo() {
  els.infoTitle.textContent = state.info.title;
  els.infoBody.textContent = state.info.body;
  els.infoPhone.textContent = state.info.phone ? `Nomor telepon: ${state.info.phone}` : "";
  els.infoGallery.innerHTML = state.info.images.map((image, index) => `
    <div class="info-frame">
      <div class="info-frame-image" style="background-image:url('${image}')"></div>
      <span>Bingkai ${index + 1}</span>
    </div>
  `).join("");
}

function renderCategoryAdminList() {
  els.categoryAdminList.innerHTML = state.categories.map((category) => `
    <span class="category-chip">
      ${capitalize(category)}
      <button class="chip-delete" type="button" data-category-delete="${category}">x</button>
    </span>
  `).join("");

  els.categoryAdminList.querySelectorAll("[data-category-delete]").forEach((button) => {
    button.addEventListener("click", () => deleteCategory(button.dataset.categoryDelete));
  });
}

function renderProductAdminList() {
  els.adminList.innerHTML = [...state.products]
    .sort((a, b) => a.name.localeCompare(b.name, "id"))
    .map((product) => `
      <article class="admin-list-item">
        <div>
          <h4>${product.name}</h4>
          <p>${capitalize(product.category)} | ${formatPrice(product.price)} | Stok ${product.stock}</p>
        </div>
        <div class="admin-item-actions">
          <button class="mini-button" type="button" data-product-edit="${product.id}">Edit</button>
          <button class="ghost-button" type="button" data-product-delete="${product.id}">Hapus</button>
        </div>
      </article>
    `).join("");

  els.adminList.querySelectorAll("[data-product-edit]").forEach((button) => {
    button.addEventListener("click", () => fillProductForm(button.dataset.productEdit));
  });
  els.adminList.querySelectorAll("[data-product-delete]").forEach((button) => {
    button.addEventListener("click", () => deleteProduct(button.dataset.productDelete));
  });
}

function handleBrandingSubmit(event) {
  event.preventDefault();
  state.branding.title = els.brandTitleInput.value.trim() || "Produk Dijual";
  state.branding.eyebrow = els.brandEyebrowInput.value.trim() || "Website Penjualan";
  if (ui.brandLogoData) state.branding.logoImage = ui.brandLogoData;
  saveAndRender("Branding disimpan.");
}

function handleThemeSubmit(event) {
  event.preventDefault();
  state.theme.cream = els.themeCream.value;
  state.theme.coffee = els.themeCoffee.value;
  state.theme.cocoa = els.themeCocoa.value;
  state.theme.maroon = els.themeMaroon.value;
  saveAndRender("Warna website disimpan.");
}

async function handleProductSubmit(event) {
  event.preventDefault();
  const category = normalizeCategory(els.productCategory.value);
  const product = {
    id: els.productId.value || window.EtalaseStore.createId(),
    name: els.productName.value.trim(),
    category,
    price: Number(els.productPrice.value),
    stock: Math.max(1, Number(els.productStock.value)),
    image: ui.productImageData || window.EtalaseStore.makePlaceholder(els.productName.value.trim(), "#7c3937", "#b69676"),
    details: els.productDetails.value.trim()
  };

  const index = state.products.findIndex((entry) => entry.id === product.id);
  if (index >= 0) {
    if (!ui.productImageData) {
      product.image = state.products[index].image;
    }
    state.products[index] = product;
  } else {
    state.products.push(product);
  }

  if (!state.categories.includes(category)) {
    state.categories.push(category);
  }

  resetProductForm();
  saveAndRender("Produk disimpan.");
}

function handleCategorySubmit(event) {
  event.preventDefault();
  const category = normalizeCategory(els.newCategory.value);
  if (!category || state.categories.includes(category)) return;
  state.categories.push(category);
  els.newCategory.value = "";
  saveAndRender("Kategori ditambahkan.");
}

function handleInfoSubmit(event) {
  event.preventDefault();
  state.info.title = els.infoHeadingInput.value.trim();
  state.info.body = els.infoBodyInput.value.trim();
  state.info.phone = els.infoPhoneInput.value.trim();
  state.info.images = [
    ui.infoImageOneData || state.info.images[0],
    ui.infoImageTwoData || state.info.images[1]
  ];
  saveAndRender("Info tambahan disimpan.");
}

function fillProductForm(productId) {
  const product = state.products.find((entry) => entry.id === productId);
  if (!product) return;
  els.productId.value = product.id;
  els.productName.value = product.name;
  els.productCategory.value = product.category;
  els.productPrice.value = product.price;
  els.productStock.value = product.stock;
  els.productDetails.value = product.details || "";
  ui.productImageData = product.image;
  setPreview(els.productImagePreview, product.image, "Preview foto produk");
}

function resetProductForm() {
  els.productForm.reset();
  els.productId.value = "";
  ui.productImageData = "";
  setPreview(els.productImagePreview, "", "Preview foto produk");
}

function deleteProduct(productId) {
  state.products = state.products.filter((entry) => entry.id !== productId);
  saveAndRender("Produk dihapus.");
}

function deleteCategory(category) {
  if (state.products.some((product) => product.category === category)) return;
  state.categories = state.categories.filter((entry) => entry !== category);
  if (ui.activeCategory === category) ui.activeCategory = "all";
  saveAndRender("Kategori dihapus.");
}

function saveAndRender(message) {
  try {
    state = saveSharedState(state);
    syncForms();
    renderAdmin();
    showToast(message);
  } catch (error) {
    state = loadSharedState();
    syncForms();
    renderAdmin();
    showToast("Gagal menyimpan. Coba pakai foto yang lebih kecil.");
    console.error(error);
  }
}

function setPreview(node, image, fallbackText) {
  if (image) {
    node.style.backgroundImage = `url('${image}')`;
    node.classList.add("has-image");
    node.textContent = fallbackText;
  } else {
    node.style.backgroundImage = "";
    node.classList.remove("has-image");
    node.textContent = fallbackText;
  }
}

let toastTimer;
function showToast(message) {
  let toast = document.getElementById("toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}
