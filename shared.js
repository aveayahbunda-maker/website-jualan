const SHARED_STATE_KEY = "etalase-shared-v2";
const SALES_CART_KEY = "etalase-sales-cart-v2";
const LEGACY_STATE_KEY = "ruang-etalase-state-v1";

function makePlaceholder(title, accentA, accentB) {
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
    <text x='90' y='330' fill='rgba(255,255,255,0.82)' font-size='28' font-family='Arial'>Foto produk bisa diganti admin</text>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function createId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function createDefaultState() {
  return {
    branding: {
      title: "Produk Dijual",
      eyebrow: "Website Penjualan",
      logoImage: ""
    },
    theme: {
      cream: "#efe4d3",
      coffee: "#66463a",
      cocoa: "#41251f",
      maroon: "#7d2f33"
    },
    categories: ["barang", "makanan", "minuman", "aksesoris", "koleksi"],
    products: [
      {
        id: createId(),
        name: "Brownies Coklat Lembut",
        category: "makanan",
        price: 48000,
        stock: 12,
        image: makePlaceholder("Brownies", "#7d2f33", "#c18e6d"),
        details: "Cocok untuk hampers, acara kecil, atau stok camilan premium di rumah."
      },
      {
        id: createId(),
        name: "Kotak Penyimpanan Rotan",
        category: "barang",
        price: 135000,
        stock: 8,
        image: makePlaceholder("Rotan Box", "#85624e", "#d8c1a4"),
        details: "Organizer natural untuk meja kerja, meja kasir, atau ruang tamu."
      },
      {
        id: createId(),
        name: "Kopi Maroon Blend",
        category: "minuman",
        price: 72000,
        stock: 20,
        image: makePlaceholder("Coffee Blend", "#574640", "#9f5f52"),
        details: "Rasa coklat, karamel, dan akhir yang halus untuk seduhan harian."
      }
    ],
    info: {
      title: "Tentang Penjual",
      body: "Halaman ini berisi update toko, jadwal buka, cara pesan, promo, dan informasi tambahan dari admin.",
      phone: "08123456789",
      images: [
        makePlaceholder("Info 1", "#7b3133", "#c3a18b"),
        makePlaceholder("Info 2", "#5f4d43", "#d7c0ae")
      ]
    }
  };
}

function normalizeState(state) {
  const fallback = createDefaultState();
  const next = state && typeof state === "object" ? cloneData(state) : fallback;

  next.branding = { ...fallback.branding, ...(next.branding || {}) };
  next.theme = { ...fallback.theme, ...(next.theme || {}) };
  next.categories = Array.isArray(next.categories) ? next.categories : fallback.categories;
  next.products = Array.isArray(next.products) ? next.products : fallback.products;
  next.info = { ...fallback.info, ...(next.info || {}) };
  next.info.images = Array.isArray(next.info.images) && next.info.images.length >= 2
    ? next.info.images.slice(0, 2)
    : fallback.info.images;
  return next;
}

function cloneData(value) {
  try {
    if (typeof structuredClone === "function") {
      return structuredClone(value);
    }
  } catch (error) {
    // fallback JSON clone below
  }

  return JSON.parse(JSON.stringify(value));
}

function loadSharedState() {
  const raw = localStorage.getItem(SHARED_STATE_KEY);
  if (!raw) {
    const legacy = localStorage.getItem(LEGACY_STATE_KEY);
    if (legacy) {
      try {
        const oldState = JSON.parse(legacy);
        const migrated = normalizeState({
          categories: oldState.categories,
          products: oldState.products,
          info: {
            title: oldState.info?.title,
            body: oldState.info?.body,
            phone: oldState.info?.phone
          }
        });
        localStorage.setItem(SHARED_STATE_KEY, JSON.stringify(migrated));
        return migrated;
      } catch (error) {
        // jatuh ke fallback normal
      }
    }

    const fallback = createDefaultState();
    localStorage.setItem(SHARED_STATE_KEY, JSON.stringify(fallback));
    return fallback;
  }

  try {
    return normalizeState(JSON.parse(raw));
  } catch (error) {
    const fallback = createDefaultState();
    localStorage.setItem(SHARED_STATE_KEY, JSON.stringify(fallback));
    return fallback;
  }
}

function saveSharedState(state) {
  const normalized = normalizeState(state);
  localStorage.setItem(SHARED_STATE_KEY, JSON.stringify(normalized));
  return normalized;
}

function getCartStorageKey(profileId = "") {
  return profileId ? `${SALES_CART_KEY}:${profileId}` : SALES_CART_KEY;
}

function loadCart(profileId = "") {
  const raw = localStorage.getItem(getCartStorageKey(profileId));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function saveCart(cart, profileId = "") {
  localStorage.setItem(getCartStorageKey(profileId), JSON.stringify(cart));
}

function getCategoryStyle(category) {
  const palette = {
    all: { bg: "#5e3b34", color: "#fff6ef" },
    barang: { bg: "#dfcfbc", color: "#4f372d" },
    makanan: { bg: "#7f3134", color: "#fff0eb" },
    minuman: { bg: "#d2d6d4", color: "#4b4948" },
    aksesoris: { bg: "#b79f88", color: "#33261f" },
    koleksi: { bg: "#b95549", color: "#fff3ef" }
  };

  if (palette[category]) return palette[category];
  const seed = [...category].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const hue = seed % 360;
  return { bg: `hsl(${hue} 28% 74%)`, color: `hsl(${hue} 24% 24%)` };
}

function formatPrice(value) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(value);
}

function capitalize(text) {
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "";
}

function normalizeCategory(value) {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      if (!file.type.startsWith("image/")) {
        resolve(result);
        return;
      }

      compressImage(result).then(resolve).catch(() => resolve(result));
    };
    reader.onerror = () => reject(new Error("Gagal membaca file."));
    reader.readAsDataURL(file);
  });
}

function compressImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const maxSize = 850;
      const ratio = Math.min(1, maxSize / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * ratio));
      canvas.height = Math.max(1, Math.round(image.height * ratio));

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas tidak tersedia."));
        return;
      }

      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.74));
    };
    image.onerror = reject;
    image.src = dataUrl;
  });
}

function sanitizePhone(phone) {
  return phone.replace(/[^\d+]/g, "");
}

function applyTheme(theme) {
  document.documentElement.style.setProperty("--cream", theme.cream);
  document.documentElement.style.setProperty("--coffee", theme.coffee);
  document.documentElement.style.setProperty("--cocoa", theme.cocoa);
  document.documentElement.style.setProperty("--maroon", theme.maroon);
}

window.EtalaseStore = {
  SHARED_STATE_KEY,
  SALES_CART_KEY,
  createDefaultState,
  createId,
  loadSharedState,
  saveSharedState,
  loadCart,
  saveCart,
  getCartStorageKey,
  getCategoryStyle,
  formatPrice,
  capitalize,
  normalizeCategory,
  fileToDataUrl,
  sanitizePhone,
  applyTheme,
  makePlaceholder
};
