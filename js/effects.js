/* =========================================================
   Hiệu ứng tương tác – nạp sau main.js
   ========================================================= */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Loader nhịp equalizer ---------- */
  const loader = document.createElement("div");
  loader.className = "loader";
  loader.innerHTML = `<div class="eq">${"<i></i>".repeat(7)}</div>`;
  document.body.prepend(loader);
  const hideLoader = () => loader.classList.add("done");
  // Chỉ chờ DOM, không chờ font/ảnh – loader tối đa ~0.5 giây
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(hideLoader, 450));
  else setTimeout(hideLoader, 450);

  /* ---------- Nền động + thanh tiến trình + đèn chuột ---------- */
  const bg = document.createElement("div");
  bg.className = "bg-fx";
  bg.innerHTML = '<div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>';
  document.body.prepend(bg);

  const bar = document.createElement("div");
  bar.className = "scroll-progress";
  document.body.appendChild(bar);

  let glow;
  if (fine && !reduce) {
    glow = document.createElement("div");
    glow.className = "cursor-glow";
    document.body.appendChild(glow);
  }

  /* ---------- Cuộn: tiến trình, header, timeline ---------- */
  const header = document.getElementById("site-header");
  const timeline = document.querySelector(".timeline");
  let scrollQueued = false;
  const onScroll = () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(updateScroll);
  };
  const updateScroll = () => {
    scrollQueued = false;
    const h = document.documentElement;
    const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    bar.style.transform = `scaleX(${p})`;
    header && header.classList.toggle("scrolled", h.scrollTop > 30);
    if (timeline) {
      const r = timeline.getBoundingClientRect();
      const t = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
      timeline.style.setProperty("--tl", t * 100 + "%");
    }
  };
  addEventListener("scroll", onScroll, { passive: true });
  updateScroll();

  /* ---------- Tạm dừng animation của vùng không nhìn thấy ---------- */
  if ("IntersectionObserver" in window) {
    const po = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("paused", !e.isIntersecting)), { rootMargin: "100px" });
    document.querySelectorAll(".hero, .marquee, .cta, .page-hero, .about-visual, .speaker-art").forEach((el) => po.observe(el));
  }

  /* ---------- Chuột: đèn theo, đèn rọi thẻ, nghiêng 3D, nam châm ---------- */
  if (fine && !reduce) {
    // Tối ưu: gom mọi xử lý mousemove vào 1 khung hình; vòng lặp đèn tự dừng khi chuột đứng yên
    let mx = innerWidth / 2, my = innerHeight / 2, gx = mx, gy = my, lastEvt = null, frame = 0, glowRunning = false;
    const CARD = ".feature, .product, .review, .contact-item, .stats > div";
    const magnets = () => document.querySelectorAll(".btn-primary, .btn-zalo, .float-zalo");
    let magnetList = magnets();
    setTimeout(() => (magnetList = magnets()), 1000); // sau khi header/thẻ sản phẩm render xong
    const art = document.querySelector(".speaker-art .tilt-wrap");
    let lastMagnet = null;

    const glowLoop = () => {
      gx += (mx - gx) * 0.12; gy += (my - gy) * 0.12;
      glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      if (Math.abs(mx - gx) + Math.abs(my - gy) > 0.5) requestAnimationFrame(glowLoop);
      else glowRunning = false;
    };

    const onFrame = () => {
      frame = 0;
      const e = lastEvt;
      if (!glowRunning) { glowRunning = true; requestAnimationFrame(glowLoop); }

      // Thẻ: đèn rọi + nghiêng 3D
      const card = e.target.closest && e.target.closest(CARD);
      if (card) {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        card.style.setProperty("--mx", x + "px");
        card.style.setProperty("--my", y + "px");
        if (card.matches(".feature, .product, .review") && card.classList.contains("visible")) {
          const rx = (y / r.height - 0.5) * -8, ry = (x / r.width - 0.5) * 8;
          card.style.transition = "transform .12s ease-out, border-color .2s";
          card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-6px)`;
        }
      }

      // Nút nam châm: chỉ đo nút đang ở trong màn hình
      let hit = null;
      for (const b of magnetList) {
        const r = b.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        if (Math.hypot(dx, dy) < Math.max(r.width, r.height)) { hit = b; b.style.translate = `${dx * 0.18}px ${dy * 0.25}px`; break; }
      }
      if (lastMagnet && lastMagnet !== hit) lastMagnet.style.translate = "";
      lastMagnet = hit;

      // Loa nghiêng theo chuột (chỉ khi đang ở hero)
      if (art && scrollY < innerHeight) {
        const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
        art.style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 14}deg)`;
      }
    };

    addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY; lastEvt = e;
      if (!frame) frame = requestAnimationFrame(onFrame);
    }, { passive: true });
    document.addEventListener("mouseout", (e) => {
      const card = e.target.closest(CARD);
      if (card && !card.contains(e.relatedTarget)) {
        card.style.transition = "transform .5s cubic-bezier(.2,.8,.2,1), border-color .2s";
        card.style.transform = "";
      }
    });

  }

  /* ---------- Chữ đổi luân phiên trong hero ---------- */
  const rot = document.querySelector(".rotator");
  if (rot && !reduce) {
    const words = [...rot.children];
    let i = 0;
    words[0].classList.add("on");
    setInterval(() => {
      words[i].classList.remove("on"); words[i].classList.add("off");
      const prev = words[i];
      setTimeout(() => prev.classList.remove("off"), 600);
      i = (i + 1) % words.length;
      words[i].classList.add("on");
    }, 2200);
  } else if (rot) rot.children[0].classList.add("on");

  /* ---------- Bộ đếm số ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const count = (el) => {
    const end = +el.dataset.count, suf = el.dataset.suffix || "", dur = 1600, t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur), v = Math.round(end * (1 - Math.pow(1 - k, 3)));
      el.textContent = v.toLocaleString("vi-VN") + suf;
      if (k < 1) requestAnimationFrame(step);
    };
    reduce ? (el.textContent = end.toLocaleString("vi-VN") + suf) : requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window) {
    const co = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { count(e.target); co.unobserve(e.target); } }), { threshold: 0.6 });
    counters.forEach((c) => co.observe(c));
  } else counters.forEach(count);

  /* ---------- So le hiệu ứng hiện dần trong lưới ---------- */
  const stagger = () => document.querySelectorAll(".features, .products, .reviews, .stats, .contact-list, .faq").forEach((g) =>
    [...g.children].forEach((c, i) => c.style.setProperty("--d", (i % 4) * 0.1 + "s")));
  stagger();
  // Tối ưu: chỉ theo dõi các lưới sản phẩm (trước đây theo dõi toàn bộ trang)
  const mo = new MutationObserver(stagger);
  document.querySelectorAll("#featured-products, #all-products").forEach((g) => mo.observe(g, { childList: true }));

  /* ---------- Chấm chỉ vị trí cho danh sách vuốt ngang (điện thoại) ---------- */
  const addDots = (list) => {
    if (!list || list.nextElementSibling?.classList.contains("swipe-dots")) return;
    const dots = document.createElement("div");
    dots.className = "swipe-dots";
    list.after(dots);
    const sync = () => {
      const n = list.children.length;
      if (dots.children.length !== n) dots.innerHTML = "<i></i>".repeat(n);
      const w = list.firstElementChild ? list.firstElementChild.offsetWidth + 14 : 1;
      const i = Math.min(n - 1, Math.round(list.scrollLeft / w));
      [...dots.children].forEach((d, k) => d.classList.toggle("on", k === i));
    };
    let q = 0;
    list.addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(() => { q = 0; sync(); }); }, { passive: true });
    new MutationObserver(sync).observe(list, { childList: true });
    sync();
  };
  const mq = matchMedia("(max-width: 760px)");
  const setupDots = () => {
    if (mq.matches) [document.getElementById("featured-products"), document.querySelector(".reviews")].forEach(addDots);
  };
  setupDots();
  mq.addEventListener?.("change", setupDots);

  /* ---------- Chuyển trang mượt ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || a.target === "_blank" || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname === location.pathname || !/\.html$|\/$/.test(url.pathname)) return;
    e.preventDefault();
    document.body.classList.add("leaving");
    setTimeout(() => (location.href = a.href), 220);
  });
  addEventListener("pageshow", () => document.body.classList.remove("leaving"));
})();
