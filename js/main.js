/* =========================================================
   P.A Phương Anh – script chung cho mọi trang
   Dữ liệu KHÔNG còn nằm trong file này:
   - data/site.json      → thông tin cửa hàng (điện thoại, Zalo, địa chỉ…)
   - data/products.json  → danh mục + sản phẩm
   Sửa qua trang quản trị: /admin/  (hoặc sửa trực tiếp 2 file JSON)
   ========================================================= */
let CONFIG = {}, PRODUCTS = [], CATS = {};

async function loadData() {
  const get = (u) => fetch(u, { cache: "no-cache" }).then((r) => r.json());
  const [site, prod] = await Promise.all([get("data/site.json"), get("data/products.json")]);
  CONFIG = { ...site, regions: (site.regions || []).map((r) => [r.name, r.phone, r.person || "", r.zalo || ""]) };
  CATS = Object.fromEntries((prod.categories || []).map((c) => [c.key, c.name]));
  PRODUCTS = (prod.items || []).map((p, i) => ({
    ...p,
    id: p.id || "sp-" + i,
    price: Number(p.price) || 0,
    chips: p.chips || [], features: p.features || [], colors: p.colors || [],
    specs: Object.fromEntries((p.specs || []).filter((s) => s && s.k).map((s) => [s.k, s.v])),
  }));
  // Rẻ đến cao; mẫu chưa có giá (price: 0) xếp cuối
  PRODUCTS.sort((a, b) => (a.price || Infinity) - (b.price || Infinity));
}

/* ---------- Tiện ích ---------- */
const vnd = (n) => n.toLocaleString("vi-VN") + "₫";
const tel = (n) => "tel:" + n.replace(/[^\d+]/g, "");
const telHref = () => tel(CONFIG.phone);
// Hotline theo vùng; có tên đại diện thì hiện "Vùng: số (Đại diện: Tên)"
const regionList = () => CONFIG.regions.map(([r, n, who, z]) =>
  `<li>${r}: <a href="${tel(n)}">${n}</a>${who ? ` <span class="rep">(Đại diện: <b>${who}</b>)</span>` : ""}` +
  `${z ? ` <a class="rep-zalo" href="${z}" target="_blank" rel="noopener">Zalo</a>` : ""}</li>`).join("");
const ICON = {
  menu: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>',
  phone: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>',
};

/* ---------- Header & Footer dùng chung ---------- */
function renderLayout() {
  const page = document.body.dataset.page;
  const links = [
    ["index.html", "Trang chủ", "home"],
    ["san-pham.html", "Sản phẩm", "products"],
    ["gioi-thieu.html", "Giới thiệu", "about"],
    ["lien-he.html", "Liên hệ", "contact"],
  ];

  const header = document.getElementById("site-header");
  if (header) {
    header.className = "header";
    header.innerHTML = `
      <div class="container">
        <a href="index.html" class="logo">
          <img class="logo-img" src="images/logo-pa.webp" width="76" height="38" alt="Logo P.A Phương Anh">
          <span>${CONFIG.brand}<small>${CONFIG.slogan}</small></span>
        </a>
        <nav class="nav" id="nav">
          ${links.map(([h, t, k]) => `<a href="${h}" class="${k === page ? "active" : ""}">${t}</a>`).join("")}
          <a href="${CONFIG.zalo}" target="_blank" rel="noopener" class="btn btn-zalo btn-sm">Chat Zalo</a>
        </nav>
        <button class="menu-toggle" id="menu-toggle" aria-label="Mở menu" aria-expanded="false"><span></span><span></span><span></span></button>
      </div>`;
    // Menu điện thoại: ngăn kéo trượt từ phải, có lớp phủ, khóa cuộn nền
    const nav = document.getElementById("nav"), toggle = document.getElementById("menu-toggle");
    const shade = document.createElement("div");
    shade.className = "nav-shade";
    document.body.appendChild(shade);
    const setMenu = (open) => {
      nav.classList.toggle("open", open);
      toggle.classList.toggle("open", open);
      shade.classList.toggle("open", open);
      document.body.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", open);
    };
    toggle.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
    shade.addEventListener("click", () => setMenu(false));
    nav.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
    document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));
  }

  // Thanh hành động dưới đáy (chỉ hiện trên điện thoại)
  const bar = document.createElement("nav");
  bar.className = "mobile-bar";
  bar.setAttribute("aria-label", "Liên hệ nhanh");
  bar.innerHTML = `
    <a href="${telHref()}"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/></svg>Gọi ngay</a>
    <a href="${CONFIG.zalo}" target="_blank" rel="noopener" class="mb-zalo"><b>Zalo</b>Chat Zalo</a>
    <a href="san-pham.html"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><circle cx="12" cy="14" r="4"/><circle cx="12" cy="6" r="1.5"/></svg>Sản phẩm</a>`;
  document.body.appendChild(bar);

  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.className = "footer";
    footer.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <a href="index.html" class="logo" style="margin-bottom:14px"><img class="logo-img" src="images/logo-pa.webp" width="76" height="38" alt="Logo P.A Phương Anh"><span>${CONFIG.brand}</span></a>
            <p>${CONFIG.company} – loa kéo karaoke sản xuất tại Việt Nam. Hàng chính hãng, bảo hành đến 24 tháng, miễn phí giao hàng nội thành.</p>
            <p style="margin-top:10px"><a href="https://${CONFIG.website}" target="_blank" rel="noopener">${CONFIG.website}</a></p>
          </div>
          <div>
            <h4>Danh mục</h4>
            <ul>${Object.entries(CATS).map(([k, v]) => `<li><a href="san-pham.html?loai=${k}">${v}</a></li>`).join("")}</ul>
          </div>
          <div>
            <h4>Thông tin</h4>
            <ul>
              <li><a href="gioi-thieu.html">Về chúng tôi</a></li>
              <li><a href="lien-he.html#faq">Bảo hành & đổi trả</a></li>
              <li><a href="lien-he.html">Liên hệ</a></li>
            </ul>
          </div>
          <div>
            <h4>Liên hệ</h4>
            <ul>
              <li>Hotline: <a href="${telHref()}">${CONFIG.phone}</a></li>
              ${regionList()}
              <li>Email: <a href="mailto:${CONFIG.email}">${CONFIG.email}</a></li>
              <li>${CONFIG.address}</li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">© ${new Date().getFullYear()} ${CONFIG.brand}. Mọi quyền được bảo lưu.</div>
      </div>`;
  }

  // Nút Zalo nổi
  const z = document.createElement("a");
  z.className = "float-zalo"; z.href = CONFIG.zalo; z.target = "_blank"; z.rel = "noopener";
  z.setAttribute("aria-label", "Chat Zalo"); z.textContent = "Zalo";
  document.body.appendChild(z);

  // Điền thông tin vào các phần tử có data-cfg="phone|email|address"
  document.querySelectorAll("[data-cfg]").forEach((el) => (el.textContent = CONFIG[el.dataset.cfg]));
  document.querySelectorAll("[data-regions]").forEach((el) => (el.innerHTML = regionList()));
  // Nút gọi đại diện vùng (vùng có tên đại diện) – dùng ở khung báo giá sỉ
  document.querySelectorAll("[data-rep-calls]").forEach((el) => (el.innerHTML = CONFIG.regions
    .filter((r) => r[2])
    .map(([r, n, who]) => `<a href="${tel(n)}" class="btn btn-outline rep-call"><small>${r.replace(/^.*&\s*/, "")} – ${who}</small>${n}</a>`)
    .join("")));
  document.querySelectorAll("[data-href]").forEach((el) => {
    const k = el.dataset.href;
    el.href = k === "phone" ? telHref() : k === "email" ? "mailto:" + CONFIG.email : CONFIG[k];
  });
}

/* ---------- Thẻ sản phẩm ---------- */
// big = true: ảnh 960px cho khung chi tiết; mặc định ảnh 480px cho thẻ (nhẹ, tải lười)
// image: ảnh lớn; thumb: ảnh nhỏ cho thẻ (không bắt buộc – thiếu thì dùng ảnh lớn)
const imgUrl = (u) => (u || "").replace(/^\//, "");
function productImg(p, big) {
  const src = imgUrl(big ? p.image : p.thumb || p.image);
  return `<div class="product-img${src ? " poster" : ""}"${big ? "" : ` data-detail="${p.id}" role="button" tabindex="0" aria-label="Xem chi tiết Loa ${p.name}"`}>
    ${p.badge && !big ? `<span class="badge">${p.badge}</span>` : ""}
    ${src ? `<img src="${src}" alt="Loa ${p.name}" ${big ? 'decoding="async"' : 'loading="lazy" decoding="async"'}>` : `<span class="ph">${p.name}</span>`}
  </div>`;
}

// price: 0 → chưa có giá, hiện "Liên hệ báo giá"
const priceBlock = (p) => p.price
  ? `<div class="price-wrap"><small>${p.priceLabel || "Giá"}</small><div class="price">${vnd(p.price)}</div></div>`
  : `<div class="price-wrap"><small>Giá</small><div class="price">Liên hệ</div></div>`;

function productCard(p) {
  return `<article class="product reveal">
    ${productImg(p)}
    <div class="product-body">
      <span class="product-cat">${CATS[p.cat] || ""}</span>
      <h3>Loa ${p.name}</h3>
      <p class="tagline">${p.tagline}</p>
      <div class="specs">${p.chips.map((c) => `<span>${c}</span>`).join("")}</div>
      <div class="product-foot">
        ${priceBlock(p)}
        <button class="btn btn-outline btn-sm" data-detail="${p.id}">Chi tiết</button>
      </div>
    </div>
  </article>`;
}

function renderProducts(el, list) {
  el.innerHTML = list.length ? list.map(productCard).join("") : `<p style="text-align:center;color:var(--muted);grid-column:1/-1">Chưa có sản phẩm trong mục này.</p>`;
  observeReveal();
}

/* ---------- Modal chi tiết ---------- */
function setupModal() {
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.innerHTML = `<div class="modal-box" role="dialog" aria-modal="true"><button class="modal-close" aria-label="Đóng">×</button><div class="m-img"></div><div class="modal-content"></div></div>`;
  document.body.appendChild(modal);
  const close = () => modal.classList.remove("open");
  modal.addEventListener("click", (e) => { if (e.target === modal || e.target.closest(".modal-close")) close(); });
  document.addEventListener("keydown", (e) => e.key === "Escape" && close());

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-detail]");
    if (!btn) return;
    const p = PRODUCTS.find((x) => x.id === btn.dataset.detail);
    modal.querySelector(".m-img").innerHTML = productImg(p, true) +
      (p.image ? `<a class="poster-link" href="${imgUrl(p.image)}" target="_blank" rel="noopener">Xem poster đầy đủ ↗</a>` : "");
    modal.querySelector(".modal-content").innerHTML = `
      <span class="product-cat">${CATS[p.cat] || ""}${p.badge ? ` · ${p.badge}` : ""}</span>
      <h3>Loa ${p.name}</h3>
      <p class="tagline">${p.tagline}</p>
      ${priceBlock(p)}
      <ul class="feat-list">${p.features.map((f) => `<li>${f}</li>`).join("")}</ul>
      <table>${Object.entries(p.specs).map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join("")}</table>
      ${p.colors?.length ? `<div class="colors"><span>Màu lưới:</span>${p.colors.map((c) => `<b>${c}</b>`).join("")}</div>` : ""}
      <p class="made-in">🇻🇳 Sản xuất tại Việt Nam</p>
      <div class="hero-actions">
        <a class="btn btn-zalo" href="${CONFIG.zalo}" target="_blank" rel="noopener">Đặt qua Zalo</a>
        <a class="btn btn-outline" href="${telHref()}">${ICON.phone} Gọi ngay</a>
      </div>`;
    modal.querySelector(".modal-box").scrollTop = 0;
    modal.classList.add("open");
  });
}

/* ---------- Hiệu ứng hiện dần ---------- */
let io;
function observeReveal() {
  if (!("IntersectionObserver" in window)) {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
    return;
  }
  io = io || new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll(".reveal:not(.visible)").forEach((el) => io.observe(el));
}

/* ---------- Khởi chạy theo trang ---------- */
document.addEventListener("DOMContentLoaded", async () => {
  try { await loadData(); }
  catch (err) { console.error("Không tải được dữ liệu data/*.json", err); }
  renderLayout();
  setupModal();

  // Trang chủ: sản phẩm nổi bật (đánh dấu featured: true trong PRODUCTS)
  const featured = document.getElementById("featured-products");
  if (featured) renderProducts(featured, PRODUCTS.filter((p) => p.featured).slice(0, 3));

  // Mở chi tiết bằng bàn phím khi đang chọn ảnh sản phẩm
  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches?.(".product-img[data-detail]")) { e.preventDefault(); e.target.click(); }
  });

  // Trang sản phẩm: lọc theo loại
  const all = document.getElementById("all-products");
  if (all) {
    const filters = document.getElementById("filters");
    const apply = (cat) => {
      filters.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.cat === cat));
      renderProducts(all, cat === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.cat === cat));
    };
    filters.innerHTML = `<button data-cat="all">Tất cả</button>` +
      Object.entries(CATS).map(([k, v]) => `<button data-cat="${k}">${v}</button>`).join("");
    filters.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      apply(b.dataset.cat);
      history.replaceState(null, "", b.dataset.cat === "all" ? "san-pham.html" : "?loai=" + b.dataset.cat);
    });
    const q = new URLSearchParams(location.search).get("loai");
    apply(CATS[q] ? q : "all");
  }

  // Form liên hệ: mở Zalo kèm nội dung đã soạn (site tĩnh, chưa có máy chủ nhận form)
  const form = document.getElementById("contact-form");
  if (form) {
    const sel = form.querySelector("select[name=product]");
    sel.innerHTML += PRODUCTS.map((p) => `<option>Loa ${p.name}</option>`).join("");
    // Chọn miền → gửi tới Zalo của đại diện miền đó (vùng nào có link Zalo trong data/site.json)
    const regSel = form.querySelector("select[name=region]");
    const zaloRegions = CONFIG.regions.filter((r) => r[3]);
    if (regSel) regSel.innerHTML = zaloRegions
      .map(([name, , who], i) => `<option value="${i}">${name}${who ? ` – ${who}` : ""}</option>`).join("");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = new FormData(form);
      const reg = zaloRegions[d.get("region")];
      const to = reg ? reg[3] : CONFIG.zalo;
      const hi = reg && reg[2] ? `Xin chào ${reg[2]} (${CONFIG.brand})` : `Xin chào ${CONFIG.brand}`;
      const msg = `${hi}, tôi là ${d.get("name")} (${d.get("phone")}). Quan tâm: ${d.get("product") || "tư vấn chung"}. ${d.get("message")}`;
      navigator.clipboard?.writeText(msg).catch(() => {});
      const note = form.querySelector(".form-note");
      note.textContent = `Đã sao chép tin nhắn! Đang mở Zalo${reg && reg[2] ? " của " + reg[2] : ""} – bạn chỉ cần dán (Ctrl+V) và gửi.`;
      note.classList.add("show");
      window.open(to, "_blank", "noopener");
      form.reset();
    });
  }

  observeReveal();
});
