(function () {
  const {
    loadSharedState,
    saveSharedState,
    loadCart,
    saveCart,
    getCategoryStyle,
    formatPrice,
    capitalize,
    normalizeCategory,
    fileToDataUrl,
    sanitizePhone,
    applyTheme,
    createId,
    makePlaceholder
  } = window.EtalaseStore;

  const isAdmin = window.location.hash === "#admin";
  const SALES_PROFILES_KEY = "etalase-sales-profiles-v1";
  const SALES_SESSION_KEY = "etalase-active-profile-v1";
  let state = loadSharedState();
  let activeProfile = isAdmin ? null : loadActiveProfile();
  let cart = loadCart(activeProfile?.id || "");
  const ui = {
    currentView: "dashboard",
    activeCategory: "all",
    modalProductId: null,
    brandLogoData: state.branding.logoImage || "",
    productImageData: "",
    infoImageOneData: state.info.images[0] || "",
    infoImageTwoData: state.info.images[1] || "",
    pendingRemoveId: null
  };

  const $ = (id) => document.getElementById(id);
  const els = {
    mainLayout: $("mainLayout"),
    adminPanel: $("adminPanel"),
    brandTitle: $("brandTitle"),
    brandEyebrow: $("brandEyebrow"),
    brandLogoFallback: $("brandLogoFallback"),
    logoButton: $("logoButton"),
    infoButton: $("infoButton"),
    cartButton: $("cartButton"),
    backButton: $("backButton"),
    toolbar: document.querySelector(".toolbar"),
    categoryStrip: $("categoryStrip"),
    productGrid: $("productGrid"),
    sectionTitle: $("sectionTitle"),
    sectionNote: $("sectionNote"),
    cartCount: $("cartCount"),
    cartItems: $("cartItems"),
    cartSummaryCount: $("cartSummaryCount"),
    cartSummaryTotal: $("cartSummaryTotal"),
    payButton: $("payButton"),
    infoTitle: $("infoTitle"),
    infoBody: $("infoBody"),
    infoPhone: $("infoPhone"),
    infoGallery: $("infoGallery"),
    detailModal: $("detailModal"),
    modalBackButton: $("modalBackButton"),
    modalMedia: $("modalMedia"),
    modalCategory: $("modalCategory"),
    modalTitle: $("modalTitle"),
    modalPrice: $("modalPrice"),
    modalDescription: $("modalDescription"),
    modalQty: $("modalQty"),
    modalStock: $("modalStock"),
    askButton: $("askButton"),
    buyButton: $("buyButton"),
    removeConfirm: $("removeConfirm"),
    cancelRemoveButton: $("cancelRemoveButton"),
    confirmRemoveButton: $("confirmRemoveButton"),
    lockOverlay: $("lockOverlay"),
    lockForm: $("lockForm"),
    loginUsername: $("loginUsername"),
    loginPassword: $("loginPassword"),
    passwordToggle: $("passwordToggle"),
    lockNote: $("lockNote"),
    toast: $("toast")
  };

  const adminEls = {
    brandingForm: $("brandingForm"),
    brandTitleInput: $("brandTitleInput"),
    brandEyebrowInput: $("brandEyebrowInput"),
    brandLogoFile: $("brandLogoFile"),
    brandLogoPreview: $("brandLogoPreview"),
    themeForm: $("themeForm"),
    themeCream: $("themeCream"),
    themeCoffee: $("themeCoffee"),
    themeCocoa: $("themeCocoa"),
    themeMaroon: $("themeMaroon"),
    productForm: $("productForm"),
    productId: $("productId"),
    productName: $("productName"),
    productCategory: $("productCategory"),
    productPrice: $("productPrice"),
    productStock: $("productStock"),
    productImageFile: $("productImageFile"),
    productImagePreview: $("productImagePreview"),
    productDetails: $("productDetails"),
    resetProductButton: $("resetProductButton"),
    categoryForm: $("categoryForm"),
    newCategory: $("newCategory"),
    categoryAdminList: $("categoryAdminList"),
    infoForm: $("infoForm"),
    infoHeadingInput: $("infoHeadingInput"),
    infoBodyInput: $("infoBodyInput"),
    infoPhoneInput: $("infoPhoneInput"),
    infoImageOneFile: $("infoImageOneFile"),
    infoImageTwoFile: $("infoImageTwoFile"),
    infoImageOnePreview: $("infoImageOnePreview"),
    infoImageTwoPreview: $("infoImageTwoPreview"),
    adminList: $("adminList"),
    categoryOptions: $("categoryOptions")
  };

  setupMode();
  bindSalesEvents();
  if (isAdmin) bindAdminEvents();
  renderAll();

  function setupMode() {
    document.body.classList.toggle("admin-mode", isAdmin);
    document.body.classList.toggle("sales-mode", !isAdmin);
    els.adminPanel.hidden = !isAdmin;
    els.mainLayout.classList.toggle("admin-layout", isAdmin);
    els.cartButton.hidden = isAdmin;
    els.payButton.hidden = isAdmin;
    els.lockOverlay.hidden = isAdmin || Boolean(activeProfile);
    document.body.classList.toggle("locked-mode", !isAdmin && !activeProfile);
    if (isAdmin) {
      els.brandEyebrow.textContent = "Website Admin";
      els.brandTitle.textContent = "Panel Etalase";
    }
  }

  function bindSalesEvents() {
    els.logoButton.addEventListener("click", goDashboard);
    els.infoButton.addEventListener("click", () => switchView("info"));
    els.cartButton.addEventListener("click", () => switchView("cart"));
    els.backButton.addEventListener("click", handleBack);
    els.payButton.addEventListener("click", handlePay);
    els.lockForm.addEventListener("submit", handleLockSubmit);
    els.passwordToggle.addEventListener("click", togglePasswordVisibility);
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
    els.cancelRemoveButton.addEventListener("click", closeRemoveConfirm);
    els.confirmRemoveButton.addEventListener("click", confirmRemoveItem);
    els.removeConfirm.addEventListener("click", (event) => {
      if (event.target === els.removeConfirm) closeRemoveConfirm();
    });
  }

  function bindAdminEvents() {
    adminEls.brandingForm.addEventListener("submit", handleBrandingSubmit);
    adminEls.themeForm.addEventListener("submit", handleThemeSubmit);
    adminEls.productForm.addEventListener("submit", handleProductSubmit);
    adminEls.resetProductButton.addEventListener("click", resetProductForm);
    adminEls.categoryForm.addEventListener("submit", handleCategorySubmit);
    adminEls.infoForm.addEventListener("submit", handleInfoSubmit);

    adminEls.brandLogoFile.addEventListener("change", async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      ui.brandLogoData = await fileToDataUrl(file);
      setPreview(adminEls.brandLogoPreview, ui.brandLogoData, "Preview logo");
    });

    adminEls.productImageFile.addEventListener("change", async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      ui.productImageData = await fileToDataUrl(file);
      setPreview(adminEls.productImagePreview, ui.productImageData, "Preview foto produk");
    });

    adminEls.infoImageOneFile.addEventListener("change", async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      ui.infoImageOneData = await fileToDataUrl(file);
      adminEls.infoImageOnePreview.style.backgroundImage = `url('${ui.infoImageOneData}')`;
    });

    adminEls.infoImageTwoFile.addEventListener("change", async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      ui.infoImageTwoData = await fileToDataUrl(file);
      adminEls.infoImageTwoPreview.style.backgroundImage = `url('${ui.infoImageTwoData}')`;
    });
  }

  function renderAll() {
    applyTheme(state.theme);
    renderBranding();
    renderCategoryStrip();
    renderProducts();
    renderCart();
    renderInfo();
    if (isAdmin) renderAdmin();
  }

  function renderBranding() {
    if (!isAdmin) {
      els.brandTitle.textContent = state.branding.title;
      els.brandEyebrow.textContent = state.branding.eyebrow;
    }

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
        renderProducts();
      });
    });
  }

  function renderProducts() {
    const products = [...state.products]
      .filter((product) => ui.activeCategory === "all" || product.category === ui.activeCategory)
      .sort((a, b) => a.name.localeCompare(b.name, "id"));

    els.sectionTitle.textContent = ui.activeCategory === "all" ? "Kategori All" : `Kategori ${capitalize(ui.activeCategory)}`;
    els.sectionNote.textContent = products.length ? `${products.length} produk tampil dan bisa dibuka detailnya.` : "Belum ada produk di kategori ini.";
    els.productGrid.innerHTML = products.length ? products.map(renderProductCard).join("") : `<div class="empty-state">Belum ada produk.</div>`;

    els.productGrid.querySelectorAll("[data-open]").forEach((button) => {
      button.addEventListener("click", () => openModal(button.dataset.open));
    });
    els.productGrid.querySelectorAll("[data-admin-edit]").forEach((button) => {
      button.addEventListener("click", () => fillProductForm(button.dataset.adminEdit));
    });
  }

  function renderProductCard(product) {
    const categoryStyle = getCategoryStyle(product.category);
    const action = isAdmin
      ? `<button class="mini-button" type="button" data-admin-edit="${product.id}">Edit</button>`
      : `<button class="mini-button" type="button" data-open="${product.id}">Lihat Detail</button>`;

    return `
      <article class="product-card">
        <button class="product-thumb" type="button" data-open="${product.id}" style="background-image:url('${product.image}')"></button>
        <div class="product-meta">
          <div class="product-title-row"><h4>${product.name}</h4></div>
          <span class="category-pill" style="background:${categoryStyle.bg};color:${categoryStyle.color};">${capitalize(product.category)}</span>
          <p class="product-desc">stock tersedia : ${product.stock}</p>
          <div class="product-footer">
            <span class="price-text">${formatPrice(product.price)}</span>
            ${action}
          </div>
        </div>
      </article>
    `;
  }

  function renderCart() {
    cart = cart.filter((item) => state.products.some((product) => product.id === item.productId));
    saveCart(cart, activeProfile?.id || "");

    if (!cart.length) {
      els.cartItems.innerHTML = `<div class="empty-state">Keranjang masih kosong.</div>`;
      els.cartSummaryCount.textContent = "0";
      els.cartSummaryTotal.textContent = formatPrice(0);
      els.payButton.disabled = true;
    } else {
      els.cartItems.innerHTML = cart.map((item) => {
        const product = state.products.find((entry) => entry.id === item.productId);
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
        button.addEventListener("click", () => askRemoveItem(button.dataset.removeId));
      });

      const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
      const totalPrice = cart.reduce((sum, item) => {
        const product = state.products.find((entry) => entry.id === item.productId);
        return sum + (product ? product.price * item.quantity : 0);
      }, 0);
      els.cartSummaryCount.textContent = totalCount;
      els.cartSummaryTotal.textContent = formatPrice(totalPrice);
      els.payButton.disabled = false;
    }

    els.cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
  }

  function renderInfo() {
    els.infoTitle.textContent = state.info.title;
    els.infoBody.textContent = state.info.body;
    els.infoPhone.textContent = state.info.phone ? `Nomor telepon: ${state.info.phone}` : "";
    els.infoGallery.innerHTML = state.info.images.map((image, index) => `
      <div class="info-frame">
        <img class="info-frame-image" src="${image}" alt="Bingkai ${index + 1}">
        <span>Bingkai ${index + 1}</span>
      </div>
    `).join("");
  }

  function renderAdmin() {
    adminEls.brandTitleInput.value = state.branding.title;
    adminEls.brandEyebrowInput.value = state.branding.eyebrow;
    adminEls.themeCream.value = state.theme.cream;
    adminEls.themeCoffee.value = state.theme.coffee;
    adminEls.themeCocoa.value = state.theme.cocoa;
    adminEls.themeMaroon.value = state.theme.maroon;
    adminEls.infoHeadingInput.value = state.info.title;
    adminEls.infoBodyInput.value = state.info.body;
    adminEls.infoPhoneInput.value = state.info.phone || "";
    adminEls.infoImageOnePreview.style.backgroundImage = `url('${state.info.images[0]}')`;
    adminEls.infoImageTwoPreview.style.backgroundImage = `url('${state.info.images[1]}')`;
    setPreview(adminEls.brandLogoPreview, state.branding.logoImage, "Preview logo");
    renderCategoryAdminList();
    renderProductAdminList();
    adminEls.categoryOptions.innerHTML = state.categories.map((category) => `<option value="${category}"></option>`).join("");
  }

  function renderCategoryAdminList() {
    adminEls.categoryAdminList.innerHTML = state.categories.map((category) => `
      <span class="category-chip">
        ${capitalize(category)}
        <button class="chip-delete" type="button" data-category-delete="${category}">x</button>
      </span>
    `).join("");
    adminEls.categoryAdminList.querySelectorAll("[data-category-delete]").forEach((button) => {
      button.addEventListener("click", () => deleteCategory(button.dataset.categoryDelete));
    });
  }

  function renderProductAdminList() {
    adminEls.adminList.innerHTML = [...state.products].sort((a, b) => a.name.localeCompare(b.name, "id")).map((product) => `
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

    adminEls.adminList.querySelectorAll("[data-product-edit]").forEach((button) => {
      button.addEventListener("click", () => fillProductForm(button.dataset.productEdit));
    });
    adminEls.adminList.querySelectorAll("[data-product-delete]").forEach((button) => {
      button.addEventListener("click", () => deleteProduct(button.dataset.productDelete));
    });
  }

  function switchView(viewName) {
    ui.currentView = viewName;
    document.querySelectorAll(".view-panel").forEach((view) => {
      view.classList.toggle("active", view.dataset.view === viewName || (viewName === "dashboard" && view.dataset.view === "dashboard"));
    });
    document.querySelectorAll('[data-view="dashboard"]').forEach((view) => {
      view.classList.toggle("active", viewName === "dashboard");
    });
    if (els.toolbar) els.toolbar.hidden = viewName !== "dashboard";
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
    const product = state.products.find((entry) => entry.id === productId);
    if (!product) return;
    if (!ensureProfile()) return;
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
    els.modalStock.textContent = `stock tersedia : ${product.stock}`;
    els.detailModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    els.detailModal.hidden = true;
    ui.modalProductId = null;
    document.body.style.overflow = "";
  }

  function addToCart(productId, quantity) {
    const product = state.products.find((entry) => entry.id === productId);
    if (!product) return;
    const safeQuantity = Math.max(1, Math.min(quantity, product.stock));
    const existing = cart.find((item) => item.productId === productId);
    if (existing) existing.quantity = Math.min(existing.quantity + safeQuantity, product.stock);
    else cart.push({ productId, quantity: safeQuantity });
    saveCart(cart, activeProfile?.id || "");
    renderCart();
    showToast("Dimasukan ke keranjang!");
  }

  function updateCart(productId, step) {
    const product = state.products.find((entry) => entry.id === productId);
    const item = cart.find((entry) => entry.productId === productId);
    if (!product || !item) return;
    item.quantity = Math.max(1, Math.min(item.quantity + step, product.stock));
    saveCart(cart, activeProfile?.id || "");
    renderCart();
  }

  function removeCartItem(productId) {
    cart = cart.filter((item) => item.productId !== productId);
    saveCart(cart, activeProfile?.id || "");
    renderCart();
  }

  function askRemoveItem(productId) {
    ui.pendingRemoveId = productId;
    els.removeConfirm.hidden = false;
  }

  function closeRemoveConfirm() {
    ui.pendingRemoveId = null;
    els.removeConfirm.hidden = true;
  }

  function confirmRemoveItem() {
    if (!ui.pendingRemoveId) return;
    removeCartItem(ui.pendingRemoveId);
    closeRemoveConfirm();
  }

  function handlePay() {
    if (!ensureProfile()) return;
    const phone = normalizeWhatsAppPhone(state.info.phone || "");
    if (!phone) {
      showToast("Nomor telepon admin belum diatur.");
      return;
    }
    const message = buildOrderMessage();
    window.location.href = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  function normalizeWhatsAppPhone(value) {
    let phone = sanitizePhone(value).replace(/^\+/, "");
    if (phone.startsWith("0")) phone = `62${phone.slice(1)}`;
    if (phone.startsWith("8")) phone = `62${phone}`;
    return phone;
  }

  function buildOrderMessage() {
    const lines = cart.map((item) => {
      const product = state.products.find((entry) => entry.id === item.productId);
      if (!product) return "";
      return `- ${product.name} x${item.quantity} (${formatPrice(product.price * item.quantity)})`;
    }).filter(Boolean);
    const totalPrice = cart.reduce((sum, item) => {
      const product = state.products.find((entry) => entry.id === item.productId);
      return sum + (product ? product.price * item.quantity : 0);
    }, 0);
    const buyer = activeProfile?.name ? `Nama akun: ${activeProfile.name}\n\n` : "";
    return `Halo, saya ingin membeli:\n${buyer}${lines.join("\n")}\n\nTotal: ${formatPrice(totalPrice)}`;
  }

  function handleLockSubmit(event) {
    event.preventDefault();
    const username = els.loginUsername.value.trim();
    const password = els.loginPassword.value;
    const profileId = makeProfileId(username);

    if (!profileId || !password.trim()) {
      setLockNote("Username dan password wajib diisi.");
      return;
    }

    const profiles = loadProfiles();
    const savedProfile = profiles[profileId];
    const passwordCode = encodePassword(password);

    if (savedProfile && savedProfile.passwordCode !== passwordCode) {
      setLockNote("Password salah untuk username ini.");
      return;
    }

    profiles[profileId] = savedProfile || {
      id: profileId,
      name: username,
      passwordCode,
      createdAt: new Date().toISOString()
    };
    profiles[profileId].lastOpenAt = new Date().toISOString();
    saveProfiles(profiles);

    activeProfile = { id: profileId, name: profiles[profileId].name };
    localStorage.setItem(SALES_SESSION_KEY, JSON.stringify(activeProfile));
    cart = loadCart(activeProfile.id);
    els.loginPassword.value = "";
    setLockNote("");
    setupMode();
    renderCart();
    showToast(`Keranjang ${activeProfile.name} dibuka.`);
  }

  function togglePasswordVisibility() {
    const shouldShow = els.loginPassword.type === "password";
    els.loginPassword.type = shouldShow ? "text" : "password";
    els.passwordToggle.setAttribute("aria-label", shouldShow ? "Sembunyikan password" : "Lihat password");
    els.loginPassword.focus();
  }

  function ensureProfile() {
    if (isAdmin || activeProfile) return true;
    els.lockOverlay.hidden = false;
    document.body.classList.add("locked-mode");
    setLockNote("Masuk dulu supaya keranjang tersimpan di akunmu sendiri.");
    return false;
  }

  function loadActiveProfile() {
    try {
      const parsed = JSON.parse(localStorage.getItem(SALES_SESSION_KEY) || "null");
      return parsed?.id ? parsed : null;
    } catch (error) {
      return null;
    }
  }

  function loadProfiles() {
    try {
      const parsed = JSON.parse(localStorage.getItem(SALES_PROFILES_KEY) || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (error) {
      return {};
    }
  }

  function saveProfiles(profiles) {
    localStorage.setItem(SALES_PROFILES_KEY, JSON.stringify(profiles));
  }

  function makeProfileId(username) {
    return username.toLowerCase().trim().replace(/\s+/g, "-").replace(/[^a-z0-9_-]/g, "");
  }

  function encodePassword(password) {
    return btoa(unescape(encodeURIComponent(password)));
  }

  function setLockNote(message) {
    els.lockNote.textContent = message;
  }

  function handleBrandingSubmit(event) {
    event.preventDefault();
    state.branding.title = adminEls.brandTitleInput.value.trim() || "Produk Dijual";
    state.branding.eyebrow = adminEls.brandEyebrowInput.value.trim() || "Website Penjualan";
    if (ui.brandLogoData) state.branding.logoImage = ui.brandLogoData;
    saveAndRender("Branding disimpan.");
  }

  function handleThemeSubmit(event) {
    event.preventDefault();
    state.theme.cream = adminEls.themeCream.value;
    state.theme.coffee = adminEls.themeCoffee.value;
    state.theme.cocoa = adminEls.themeCocoa.value;
    state.theme.maroon = adminEls.themeMaroon.value;
    saveAndRender("Warna website disimpan.");
  }

  function handleProductSubmit(event) {
    event.preventDefault();
    const category = normalizeCategory(adminEls.productCategory.value);
    const existing = state.products.find((entry) => entry.id === adminEls.productId.value);
    const product = {
      id: adminEls.productId.value || createId(),
      name: adminEls.productName.value.trim(),
      category,
      price: Number(adminEls.productPrice.value),
      stock: Math.max(1, Number(adminEls.productStock.value)),
      image: ui.productImageData || existing?.image || makePlaceholder(adminEls.productName.value.trim(), "#7c3937", "#b69676"),
      details: adminEls.productDetails.value.trim()
    };
    const index = state.products.findIndex((entry) => entry.id === product.id);
    if (index >= 0) state.products[index] = product;
    else state.products.push(product);
    if (!state.categories.includes(category)) state.categories.push(category);
    resetProductForm();
    saveAndRender("Produk disimpan.");
  }

  function handleCategorySubmit(event) {
    event.preventDefault();
    const category = normalizeCategory(adminEls.newCategory.value);
    if (!category || state.categories.includes(category)) return;
    state.categories.push(category);
    adminEls.newCategory.value = "";
    saveAndRender("Kategori ditambahkan.");
  }

  function handleInfoSubmit(event) {
    event.preventDefault();
    state.info.title = adminEls.infoHeadingInput.value.trim();
    state.info.body = adminEls.infoBodyInput.value.trim();
    state.info.phone = adminEls.infoPhoneInput.value.trim();
    state.info.images = [
      ui.infoImageOneData || state.info.images[0],
      ui.infoImageTwoData || state.info.images[1]
    ];
    saveAndRender("Info tambahan disimpan.");
  }

  function fillProductForm(productId) {
    const product = state.products.find((entry) => entry.id === productId);
    if (!product || !isAdmin) return;
    adminEls.productId.value = product.id;
    adminEls.productName.value = product.name;
    adminEls.productCategory.value = product.category;
    adminEls.productPrice.value = product.price;
    adminEls.productStock.value = product.stock;
    adminEls.productDetails.value = product.details || "";
    ui.productImageData = product.image;
    setPreview(adminEls.productImagePreview, product.image, "Preview foto produk");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetProductForm() {
    adminEls.productForm.reset();
    adminEls.productId.value = "";
    ui.productImageData = "";
    setPreview(adminEls.productImagePreview, "", "Preview foto produk");
  }

  function deleteProduct(productId) {
    state.products = state.products.filter((entry) => entry.id !== productId);
    cart = cart.filter((item) => item.productId !== productId);
    saveCart(cart, activeProfile?.id || "");
    saveAndRender("Produk dihapus.");
  }

  function deleteCategory(category) {
    if (state.products.some((product) => product.category === category)) {
      showToast("Kategori masih dipakai produk.");
      return;
    }
    state.categories = state.categories.filter((entry) => entry !== category);
    if (ui.activeCategory === category) ui.activeCategory = "all";
    saveAndRender("Kategori dihapus.");
  }

  function saveAndRender(message) {
    try {
      state = saveSharedState(state);
      renderAll();
      showToast(message);
    } catch (error) {
      state = loadSharedState();
      renderAll();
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
    els.toast.textContent = message;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), 2200);
  }
})();
