/* ===========================================================
   VelvetLine Apparel — Complete Frontend Controller
   Storefront + Member/Size/Cart/Checkout + Full Admin Portal
   =========================================================== */

(() => {
  const S = window.VoltStore;
  const Art = window.ProductArt;

  const state = {
    route: "home",
    category: "all",
    sort: "featured",
    inStockOnly: false,
    saleOnly: false,
    searchQuery: "",
    accountTab: "profile",
    adminTab: "dashboard",
    adminProductSearch: "",
    adminProductCat: "all",
    adminMemberSearch: "",
    adminOrderStatus: "all",
    checkoutShipping: "standard",
    checkoutPayment: "promptpay",
    checkoutSlip: "",
    checkoutDraft: null,
    pendingCheckoutAfterAuth: false,
    flashTimerId: null
  };

  const STATUS_LABEL = {
    pending: "รอชำระเงิน / ตรวจสอบ",
    paid: "ชำระเงินแล้ว",
    shipped: "กำลังจัดส่ง",
    delivered: "จัดส่งสำเร็จ",
    cancelled: "ยกเลิก"
  };

  const PAY_LABEL = {
    promptpay: "PromptPay QR",
    bank: "โอนผ่านธนาคาร",
    card: "บัตรเครดิต/เดบิต",
    cod: "เก็บเงินปลายทาง (COD)"
  };

  const SHIP_LABEL = {
    standard: "ขนส่งมาตรฐาน (2–3 วัน)",
    express: "ส่งด่วน Express (1 วัน)",
    pickup: "รับสินค้าเองที่หน้าร้าน"
  };

  // ===== Utilities =====
  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function baht(n) {
    return "฿" + Number(n || 0).toLocaleString("th-TH");
  }

  function fmtDate(iso) {
    if (!iso) return "-";
    try {
      return new Date(iso).toLocaleDateString("th-TH", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });
    } catch {
      return iso;
    }
  }

  function fmtDateTime(iso) {
    if (!iso) return "-";
    try {
      return new Date(iso).toLocaleString("th-TH", {
        day: "numeric",
        month: "short",
        year: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      });
    } catch {
      return iso;
    }
  }

  function catName(id) {
    const c = S.CATEGORIES.find((x) => x.id === id);
    return c ? c.name : "ทั่วไป";
  }

  function toast(message, type = "info") {
    const wrap = document.getElementById("toast-container");
    const el = document.createElement("div");
    el.className = `toast ${type}`;
    const icon = type === "success" ? "✅" : type === "error" ? "❌" : type === "warning" ? "⚠️" : "⚡";
    el.innerHTML = `<span>${icon}</span><span>${esc(message)}</span>`;
    wrap.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(10px)";
      el.style.transition = "all 0.2s";
      setTimeout(() => el.remove(), 220);
    }, 3200);
  }

  function openModal(html, wide = false) {
    const backdrop = document.getElementById("modal-backdrop");
    const container = document.getElementById("modal-container");
    const content = document.getElementById("modal-content");
    content.className = `modal-card ${wide ? "wide" : ""}`;
    content.innerHTML = html;
    backdrop.classList.remove("hidden");
    container.classList.remove("hidden");
  }

  function closeModal() {
    document.getElementById("modal-backdrop").classList.add("hidden");
    document.getElementById("modal-container").classList.add("hidden");
  }

  function openCart() {
    renderCartDrawer();
    document.getElementById("cart-backdrop").classList.remove("hidden");
    document.getElementById("cart-drawer").classList.remove("hidden");
  }

  function closeCart() {
    document.getElementById("cart-backdrop").classList.add("hidden");
    document.getElementById("cart-drawer").classList.add("hidden");
  }

  function navigate(route) {
    window.location.hash = route === "home" ? "#/" : `#/${route}`;
  }

  function parseHash() {
    const raw = (window.location.hash || "#/").replace(/^#\/?/, "");
    const seg = raw.split("?")[0] || "home";
    if (["home", "checkout", "account", "admin"].includes(seg)) return seg;
    return "home";
  }

  // ===== Header & Global Chrome =====
  function syncHeader() {
    const settings = S.getSettings();
    document.getElementById("header-store-name").textContent = settings.storeName;
    document.getElementById("header-store-sub").textContent = settings.storeSub;
    document.getElementById("footer-store-name").textContent = settings.storeName;
    document.getElementById("announcement-text").textContent = settings.announcement;

    // Cart badge
    const totals = S.calculateCartTotals();
    document.getElementById("cart-badge").textContent = totals.itemCount;

    // Wishlist badge
    const user = S.getCurrentUser();
    const wishBadge = document.getElementById("wishlist-badge");
    const wishCount = user ? S.getWishlist(user.id).length : 0;
    wishBadge.textContent = wishCount;
    wishBadge.classList.toggle("hidden", wishCount === 0);

    // Footer categories
    const footerCats = document.getElementById("footer-categories");
    footerCats.innerHTML = S.CATEGORIES.map(
      (c) => `<li><a href="#/" data-cat-jump="${c.id}">${c.emoji} ${esc(c.name)}</a></li>`
    ).join("");
    footerCats.querySelectorAll("[data-cat-jump]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        state.category = a.dataset.catJump;
        navigate("home");
        render();
        setTimeout(() => document.getElementById("catalog-section")?.scrollIntoView({ behavior: "smooth" }), 60);
      });
    });

    // Auth area
    const authArea = document.getElementById("auth-area");
    if (!user) {
      authArea.innerHTML = `
        <button type="button" class="btn btn-sm btn-outline btn-pill" id="btn-open-login">เข้าสู่ระบบ</button>
        <button type="button" class="btn btn-sm btn-primary btn-pill" id="btn-open-register">สมัครสมาชิก</button>
      `;
      document.getElementById("btn-open-login").addEventListener("click", () => openAuthModal("login"));
      document.getElementById("btn-open-register").addEventListener("click", () => openAuthModal("register"));
    } else {
      const initial = (user.name || "U").trim().charAt(0).toUpperCase();
      authArea.innerHTML = `
        <button type="button" class="user-pill" id="user-menu-trigger">
          <span class="avatar ${user.role === "admin" ? "admin" : ""}">${esc(initial)}</span>
          <span class="user-pill-text">
            <strong>${esc(user.name)}</strong>
            <small>${user.role === "admin" ? "ผู้ดูแลระบบ" : `${user.tier} • ${user.points} แต้ม`}</small>
          </span>
        </button>
        <div id="user-menu-dropdown" class="user-menu hidden">
          <div class="user-menu-header">
            <strong>${esc(user.name)}</strong>
            <small>${esc(user.email)}</small>
          </div>
          <button type="button" class="menu-item" data-um="profile">👤 ข้อมูลสมาชิก &amp; แต้มสะสม</button>
          <button type="button" class="menu-item" data-um="orders">📦 ประวัติการสั่งซื้อ</button>
          <button type="button" class="menu-item" data-um="wishlist">❤️ รายการที่ชอบ</button>
          ${user.role === "admin" ? `<button type="button" class="menu-item" data-um="admin" style="color:var(--purple);font-weight:600;">🛡️ ระบบแอดมิน (Admin Panel)</button>` : ""}
          <button type="button" class="menu-item danger" data-um="logout">🚪 ออกจากระบบ</button>
        </div>
      `;
      const trigger = document.getElementById("user-menu-trigger");
      const dd = document.getElementById("user-menu-dropdown");
      trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        dd.classList.toggle("hidden");
      });
      dd.querySelectorAll("[data-um]").forEach((btn) => {
        btn.addEventListener("click", () => {
          dd.classList.add("hidden");
          const act = btn.dataset.um;
          if (act === "logout") {
            S.logout();
            toast("ออกจากระบบแล้ว", "info");
            syncHeader();
            if (state.route === "admin" || state.route === "account" || state.route === "checkout") {
              navigate("home");
            }
            render();
          } else if (act === "admin") {
            navigate("admin");
          } else {
            state.accountTab = act;
            navigate("account");
            render();
          }
        });
      });
    }
  }

  // ===== Auth Modal =====
  function openAuthModal(tab = "login", notice = "") {
    const html = `
      <div class="modal-header">
        <h3>${tab === "login" ? "เข้าสู่ระบบสมาชิก" : "สมัครสมาชิกใหม่"}</h3>
        <button type="button" class="icon-close" id="auth-close">✕</button>
      </div>
      ${notice ? `<div class="notice-box amber">🔐 ${esc(notice)}</div>` : ""}
      <div class="auth-tabs">
        <button type="button" class="auth-tab ${tab === "login" ? "active" : ""}" data-atab="login">เข้าสู่ระบบ</button>
        <button type="button" class="auth-tab ${tab === "register" ? "active" : ""}" data-atab="register">สมัครสมาชิก (รับ 50 แต้ม)</button>
      </div>
      <div id="auth-error" class="notice-box hidden" style="background:var(--danger-soft);color:var(--danger);border-color:rgba(239,68,68,.35);"></div>
      ${
        tab === "login"
          ? `
        <form id="login-form">
          <div class="form-group">
            <label>อีเมล</label>
            <input type="email" class="text-input" name="email" placeholder="example@email.com" required />
          </div>
          <div class="form-group">
            <label>รหัสผ่าน</label>
            <input type="password" class="text-input" name="password" placeholder="••••••" required />
          </div>
          <button type="submit" class="btn btn-primary btn-block btn-lg">เข้าสู่ระบบ</button>
        </form>
        <div class="demo-creds-box" style="margin-top:16px;">
          <p><strong>ทดลองใช้งานด่วน:</strong></p>
          <div class="demo-btn-row">
            <button type="button" class="btn btn-xs btn-outline" id="fill-demo-member">👤 สมาชิก (pim@email.com)</button>
            <button type="button" class="btn btn-xs btn-secondary" id="fill-demo-admin">🛡️ แอดมิน (admin@velvetline.th)</button>
          </div>
        </div>
      `
          : `
        <form id="register-form">
          <div class="form-group">
            <label>ชื่อ-นามสกุล *</label>
            <input type="text" class="text-input" name="name" placeholder="เช่น วีรภัทร ช่างไฟ" required />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>อีเมล *</label>
              <input type="email" class="text-input" name="email" placeholder="name@email.com" required />
            </div>
            <div class="form-group">
              <label>เบอร์โทรศัพท์ *</label>
              <input type="tel" class="text-input" name="phone" placeholder="08x-xxx-xxxx" required />
            </div>
          </div>
          <div class="form-group">
            <label>ที่อยู่จัดส่งเริ่มต้น</label>
            <textarea class="textarea-input" name="address" rows="2" placeholder="บ้านเลขที่ ถนน ตำบล อำเภอ จังหวัด รหัสไปรษณีย์"></textarea>
          </div>
          <div class="form-group">
            <label>รหัสผ่าน (อย่างน้อย 6 ตัวอักษร) *</label>
            <input type="password" class="text-input" name="password" minlength="6" placeholder="••••••" required />
          </div>
          <button type="submit" class="btn btn-primary btn-block btn-lg">สมัครสมาชิกและเริ่มช้อป</button>
        </form>
      `
      }
    `;
    openModal(html);
    document.getElementById("auth-close").onclick = () => {
      state.pendingCheckoutAfterAuth = false;
      closeModal();
    };
    document.querySelectorAll("[data-atab]").forEach((b) => {
      b.onclick = () => openAuthModal(b.dataset.atab, notice);
    });

    const errEl = document.getElementById("auth-error");
    const showErr = (msg) => {
      errEl.textContent = msg;
      errEl.classList.remove("hidden");
    };

    if (tab === "login") {
      const form = document.getElementById("login-form");
      document.getElementById("fill-demo-member").onclick = () => {
        form.email.value = "pim@email.com";
        form.password.value = "123456";
      };
      document.getElementById("fill-demo-admin").onclick = () => {
        form.email.value = "admin@velvetline.th";
        form.password.value = "admin1234";
      };
      form.onsubmit = (e) => {
        e.preventDefault();
        const res = S.login(form.email.value, form.password.value);
        if (!res.ok) return showErr(res.error);
        onAuthSuccess(res.user, `ยินดีต้อนรับกลับคุณ ${res.user.name}`);
      };
    } else {
      const form = document.getElementById("register-form");
      form.onsubmit = (e) => {
        e.preventDefault();
        const res = S.register({
          name: form.name.value,
          email: form.email.value,
          phone: form.phone.value,
          address: form.address.value,
          password: form.password.value
        });
        if (!res.ok) return showErr(res.error);
        onAuthSuccess(res.user, `สมัครสมาชิกสำเร็จ! รับโบนัสต้อนรับ 50 แต้ม`);
      };
    }
  }

  function onAuthSuccess(user, msg) {
    closeModal();
    syncHeader();
    toast(msg, "success");
    if (state.pendingCheckoutAfterAuth) {
      state.pendingCheckoutAfterAuth = false;
      closeCart();
      navigate("checkout");
      return;
    }
    if (user.role === "admin" && state.route === "home") {
      render();
    } else {
      render();
    }
  }

  // ===== Home / Storefront View =====
  function renderHome() {
    const root = document.getElementById("app-root");
    const settings = S.getSettings();
    const user = S.getCurrentUser();
    const allProducts = S.getProducts().filter((p) => p.active);
    const activePromos = S.getPromotions().filter((pr) => pr.active && pr.showOnHome);

    // Filter products
    let filtered = [...allProducts];
    if (state.category !== "all") {
      filtered = filtered.filter((p) => p.category === state.category);
    }
    if (state.inStockOnly) {
      filtered = filtered.filter((p) => p.stock > 0);
    }
    if (state.saleOnly) {
      filtered = filtered.filter((p) => p.comparePrice && p.comparePrice > p.price);
    }
    if (state.searchQuery.trim()) {
      const q = state.searchQuery.trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.sku || "").toLowerCase().includes(q) ||
          (p.description || "").toLowerCase().includes(q) ||
          catName(p.category).toLowerCase().includes(q)
      );
    }

    // Sort
    if (state.sort === "price_asc") filtered.sort((a, b) => a.price - b.price);
    else if (state.sort === "price_desc") filtered.sort((a, b) => b.price - a.price);
    else if (state.sort === "rating") filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else if (state.sort === "newest") filtered.sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    else filtered.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));

    const wishlist = user ? S.getWishlist(user.id) : [];

    root.innerHTML = `
      <div class="container">
        <!-- Hero -->
        <section class="hero-section">
          <div class="hero-card">
            <div class="hero-grid-bg"></div>
            <div class="hero-content">
              <div class="hero-eyebrow">✨ New Collection 2026 — สไตล์มินิมอลร่วมสมัย</div>
              <h1 class="hero-title">เครื่องแต่งกาย &amp; <span>แฟชั่น</span><br/>ที่ใส่ได้ทุกวันอย่างมั่นใจ</h1>
              <p class="hero-subtitle">
                เลือกชมเสื้อผ้า เดรส กางเกง แจ็กเก็ต รองเท้า และกระเป๋าคุณภาพดีได้ทันที
                <strong>ไม่ต้องสมัครสมาชิกก็ดูสินค้าได้</strong> สมัครเมื่อพร้อมสั่งซื้อจริง!
              </p>
              <div class="hero-cta-row">
                <button type="button" class="btn btn-primary btn-lg btn-pill" id="hero-shop-btn">ชมคอลเลกชันทั้งหมด ↓</button>
                ${
                  !user
                    ? `<button type="button" class="btn hero-btn-light btn-lg btn-pill" id="hero-reg-btn">สมัครสมาชิกฟรี (รับ 50 แต้ม)</button>`
                    : user.role === "admin"
                    ? `<button type="button" class="btn hero-btn-light btn-lg btn-pill" id="hero-admin-btn">🛡️ เข้าหน้าจัดการร้าน (Admin)</button>`
                    : `<button type="button" class="btn hero-btn-light btn-lg btn-pill" id="hero-acc-btn">👤 บัญชีของฉัน (${user.points} แต้ม)</button>`
                }
              </div>
              <div class="hero-stats">
                <div class="hero-stat"><strong>${allProducts.length}+</strong><small>ไอเท็มแฟชั่นพร้อมส่ง</small></div>
                <div class="hero-stat"><strong>7 วัน</strong><small>เปลี่ยนไซส์ฟรีไม่มีค่าใช้จ่าย</small></div>
                <div class="hero-stat"><strong>24 ชม.</strong><small>จัดส่งด่วนทั่วประเทศ</small></div>
              </div>
            </div>
            <div class="hero-visual">
              <div class="hero-art-box">${Art.renderHeroVisual()}</div>
              <div class="hero-flash-card">
                <div>
                  <strong style="color:#fde68a;font-size:14px;">🔥 ${esc(settings.flashSaleTitle)}</strong>
                  <div style="font-size:12px;color:#e2e8f0;">โค้ด <strong style="color:#fbbf24;">SEASON20</strong> ลดเพิ่ม 20%</div>
                </div>
                <div class="flash-timer" id="flash-timer">
                  <span id="ft-h">18</span><span id="ft-m">24</span><span id="ft-s">00</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Trust Badges -->
        <section class="trust-grid">
          <div class="trust-card">
            <div class="trust-icon">🚚</div>
            <div><strong>ส่งไวภายใน 24 ชม.</strong><small>ส่งฟรีเมื่อช้อปครบ ${baht(settings.freeShippingMin)}</small></div>
          </div>
          <div class="trust-card">
            <div class="trust-icon">📏</div>
            <div><strong>เปลี่ยนไซส์ฟรี 7 วัน</strong><small>ใส่ไม่พอดีส่งเปลี่ยนได้ง่าย</small></div>
          </div>
          <div class="trust-card">
            <div class="trust-icon">💳</div>
            <div><strong>ชำระเงินครบทุกช่องทาง</strong><small>PromptPay, โอน, บัตร, เก็บปลายทาง</small></div>
          </div>
          <div class="trust-card">
            <div class="trust-icon">🎁</div>
            <div><strong>ระบบสมาชิกสะสมแต้ม</strong><small>ทุก ฿100 รับ 1 แต้ม อัปเกรดระดับ</small></div>
          </div>
        </section>

        <!-- Categories -->
        <section class="section-block">
          <div class="section-header">
            <div>
              <h2 class="section-title">หมวดหมู่เครื่องแต่งกาย</h2>
              <p class="section-subtitle">เลือกสไตล์และไอเท็มที่คุณชื่นชอบ</p>
            </div>
          </div>
          <div class="category-grid">
            ${S.CATEGORIES.map((c) => {
              const count = allProducts.filter((p) => p.category === c.id).length;
              return `
                <button type="button" class="cat-card ${state.category === c.id ? "active" : ""}" data-cat="${c.id}">
                  <div class="cat-emoji">${c.emoji}</div>
                  <strong>${esc(c.name)}</strong>
                  <small>${count} รายการ</small>
                </button>
              `;
            }).join("")}
          </div>
        </section>

        <!-- Promotions Strip -->
        ${
          activePromos.length
            ? `
          <section class="section-block" id="promos-section">
            <div class="section-header">
              <div>
                <h2 class="section-title">🎟️ โปรโมชั่น &amp; คูปองส่วนลด</h2>
                <p class="section-subtitle">กดปุ่มใช้โค้ดเพื่อคัดลอกและนำไปลดในตะกร้าได้ทันที</p>
              </div>
            </div>
            <div class="promo-strip">
              ${activePromos
                .map(
                  (pr) => `
                <div class="coupon-card ${esc(pr.theme || "blue")}">
                  <div class="coupon-info">
                    <span class="coupon-badge">${esc(pr.code)}</span>
                    <strong>${esc(pr.title)}</strong>
                    <small>ขั้นต่ำ ${baht(pr.minSpend)}${pr.expiryDate ? ` • หมดเขต ${fmtDate(pr.expiryDate)}` : ""}</small>
                  </div>
                  <button type="button" class="btn btn-sm btn-outline" data-apply-promo="${esc(pr.code)}">ใช้โค้ด</button>
                </div>
              `
                )
                .join("")}
            </div>
          </section>
        `
            : ""
        }

        <!-- Product Catalog -->
        <section class="section-block" id="catalog-section">
          <div class="section-header">
            <div>
              <h2 class="section-title">รายการสินค้าทั้งหมด <span style="color:var(--text-muted);font-weight:500;font-size:17px;">(${filtered.length})</span></h2>
              <p class="section-subtitle">${
                state.searchQuery
                  ? `ผลการค้นหาสำหรับ "${esc(state.searchQuery)}"`
                  : "หยิบลงตะกร้าเพื่อทดลองคำนวณยอดได้ทันที (เข้าสู่ระบบเมื่อต้องการชำระเงิน)"
              }</p>
            </div>
          </div>

          <div class="catalog-toolbar">
            <div class="filter-pills">
              <button type="button" class="pill ${state.category === "all" ? "active" : ""}" data-cat="all">ทั้งหมด</button>
              ${S.CATEGORIES.map(
                (c) => `<button type="button" class="pill ${state.category === c.id ? "active" : ""}" data-cat="${c.id}">${esc(c.name)}</button>`
              ).join("")}
            </div>
            <div class="toolbar-right">
              <label class="checkbox-chip"><input type="checkbox" id="flt-instock" ${state.inStockOnly ? "checked" : ""} /> มีสินค้า</label>
              <label class="checkbox-chip"><input type="checkbox" id="flt-sale" ${state.saleOnly ? "checked" : ""} /> ลดราคา</label>
              <select id="flt-sort" class="select-input">
                <option value="featured" ${state.sort === "featured" ? "selected" : ""}>เรียง: แนะนำ</option>
                <option value="price_asc" ${state.sort === "price_asc" ? "selected" : ""}>ราคา: ต่ำ → สูง</option>
                <option value="price_desc" ${state.sort === "price_desc" ? "selected" : ""}>ราคา: สูง → ต่ำ</option>
                <option value="rating" ${state.sort === "rating" ? "selected" : ""}>เรตติ้งสูงสุด</option>
                <option value="newest" ${state.sort === "newest" ? "selected" : ""}>สินค้ามาใหม่</option>
              </select>
            </div>
          </div>

          ${
            filtered.length === 0
              ? `
            <div class="empty-state card-panel">
              <div class="empty-state-icon">🔍</div>
              <h3>ไม่พบสินค้าที่ตรงเงื่อนไข</h3>
              <p>ลองล้างตัวกรองหรือค้นหาด้วยคำอื่น</p>
              <button type="button" class="btn btn-primary btn-sm" id="clear-filters-btn">แสดงสินค้าทั้งหมด</button>
            </div>
          `
              : `
            <div class="product-grid">
              ${filtered
                .map((p) => {
                  const hasSale = p.comparePrice && p.comparePrice > p.price;
                  const pct = hasSale ? Math.round(((p.comparePrice - p.price) / p.comparePrice) * 100) : 0;
                  const isWished = wishlist.includes(p.id);
                  return `
                  <article class="product-card">
                    <div class="product-media" data-detail="${p.id}">
                      <div class="product-badges">
                        ${hasSale ? `<span class="tag tag-sale">-${pct}%</span>` : ""}
                        ${p.stock === 0 ? `<span class="tag tag-out">สินค้าหมด</span>` : p.stock <= 10 ? `<span class="tag tag-low">ใกล้หมด (${p.stock})</span>` : p.featured ? `<span class="tag tag-featured">แนะนำ</span>` : ""}
                      </div>
                      <button type="button" class="wish-btn ${isWished ? "active" : ""}" data-wish="${p.id}" title="ถูกใจ">
                        <svg viewBox="0 0 24 24" fill="${isWished ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2">
                          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                        </svg>
                      </button>
                      ${Art.renderProductSVG(p)}
                    </div>
                      <div class="product-body">
                      <div class="product-cat">${esc(catName(p.category))}${p.color ? ` • ${esc(p.color)}` : ""}</div>
                      <h3 class="product-title" data-detail="${p.id}">${esc(p.name)}</h3>
                      <div class="product-meta">
                        <span class="rating-stars">★ ${Number(p.rating || 5).toFixed(1)}</span>
                        <span>ไซส์ ${esc((p.sizes || ["Free"]).slice(0, 3).join("/"))} • เหลือ ${p.stock}</span>
                      </div>
                      <div class="product-price-row">
                        <span class="price-now">${baht(p.price)}</span>
                        ${hasSale ? `<span class="price-old">${baht(p.comparePrice)}</span>` : ""}
                      </div>
                      <div class="product-actions">
                        <button type="button" class="btn btn-primary btn-sm" data-add="${p.id}" ${p.stock === 0 ? "disabled" : ""}>
                          ${p.stock === 0 ? "สินค้าหมด" : "🛍️ ใส่ถุง"}
                        </button>
                        <button type="button" class="btn btn-secondary btn-sm" data-detail="${p.id}" title="เลือกไซส์ / ดูรายละเอียด">ไซส์</button>
                      </div>
                    </div>
                  </article>
                `;
                })
                .join("")}
            </div>
          `
          }
        </section>

        <!-- Member Optional Callout -->
        ${
          !user
            ? `
          <section class="section-block">
            <div class="member-callout">
              <div>
                <h3>✨ พร้อมช้อปจริงแล้วหรือยัง? สมัครสมาชิกง่ายใน 10 วินาที</h3>
                <p>ไม่ต้องสมัครก็ชมคอลเลกชันได้ฟรี — เมื่อสมัครสมาชิกจะได้รับ <strong>50 แต้มต้อนรับ</strong> บันทึกที่อยู่ ติดตามพัสดุ และใช้คูปอง <strong>NEWLOOK</strong> ลด ฿200</p>
              </div>
              <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <button type="button" class="btn btn-primary btn-lg" id="callout-reg-btn">สมัครสมาชิกฟรี</button>
                <button type="button" class="btn btn-outline btn-lg" id="callout-login-btn">เข้าสู่ระบบ</button>
              </div>
            </div>
          </section>
        `
            : ""
        }
      </div>
    `;

    // Bind events
    document.getElementById("hero-shop-btn")?.addEventListener("click", () => {
      document.getElementById("catalog-section")?.scrollIntoView({ behavior: "smooth" });
    });
    document.getElementById("hero-reg-btn")?.addEventListener("click", () => openAuthModal("register"));
    document.getElementById("hero-admin-btn")?.addEventListener("click", () => navigate("admin"));
    document.getElementById("hero-acc-btn")?.addEventListener("click", () => navigate("account"));
    document.getElementById("callout-reg-btn")?.addEventListener("click", () => openAuthModal("register"));
    document.getElementById("callout-login-btn")?.addEventListener("click", () => openAuthModal("login"));

    root.querySelectorAll("[data-cat]").forEach((el) => {
      el.addEventListener("click", () => {
        const target = el.dataset.cat;
        state.category = state.category === target && el.classList.contains("cat-card") ? "all" : target;
        renderHome();
      });
    });

    root.querySelectorAll("[data-apply-promo]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const code = btn.dataset.applyPromo;
        S.setCartPromo(code);
        navigator.clipboard?.writeText(code).catch(() => {});
        toast(`ใช้โค้ด ${code} ในตะกร้าแล้ว!`, "success");
        openCart();
      });
    });

    document.getElementById("flt-instock")?.addEventListener("change", (e) => {
      state.inStockOnly = e.target.checked;
      renderHome();
    });
    document.getElementById("flt-sale")?.addEventListener("change", (e) => {
      state.saleOnly = e.target.checked;
      renderHome();
    });
    document.getElementById("flt-sort")?.addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderHome();
    });
    document.getElementById("clear-filters-btn")?.addEventListener("click", () => {
      state.category = "all";
      state.inStockOnly = false;
      state.saleOnly = false;
      state.searchQuery = "";
      document.getElementById("global-search").value = "";
      renderHome();
    });

    root.querySelectorAll("[data-add]").forEach((btn) => {
      btn.addEventListener("click", () => handleAddToCart(btn.dataset.add, 1));
    });
    root.querySelectorAll("[data-detail]").forEach((el) => {
      el.addEventListener("click", () => openProductDetail(el.dataset.detail));
    });
    root.querySelectorAll("[data-wish]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        handleToggleWishlist(btn.dataset.wish);
      });
    });

    startFlashTimer();
  }

  function startFlashTimer() {
    if (state.flashTimerId) clearInterval(state.flashTimerId);
    const update = () => {
      const hEl = document.getElementById("ft-h");
      if (!hEl) return clearInterval(state.flashTimerId);
      const end = new Date(S.getSettings().flashSaleEnd).getTime();
      const diff = Math.max(0, end - Date.now());
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      hEl.textContent = String(h).padStart(2, "0");
      document.getElementById("ft-m").textContent = String(m).padStart(2, "0");
      document.getElementById("ft-s").textContent = String(s).padStart(2, "0");
    };
    update();
    state.flashTimerId = setInterval(update, 1000);
  }

  function handleAddToCart(productId, qty = 1, size = "") {
    const res = S.addToCart(productId, qty, size);
    if (!res.ok) {
      toast(res.error, "error");
      return;
    }
    syncHeader();
    const user = S.getCurrentUser();
    toast(
      user
        ? `เพิ่มลงถุงช้อปปิ้งแล้ว (ไซส์ ${res.size})`
        : `เพิ่มลงถุงแล้ว (ไซส์ ${res.size}) — สมัครสมาชิกก่อนชำระเงินจริง`,
      "success"
    );
  }

  function handleToggleWishlist(productId) {
    const user = S.getCurrentUser();
    if (!user) {
      openAuthModal("login", "กรุณาเข้าสู่ระบบสมาชิกเพื่อบันทึกรายการที่ชอบ");
      return;
    }
    const res = S.toggleWishlist(user.id, productId);
    if (res.ok) {
      syncHeader();
      toast(res.added ? "เพิ่มในรายการที่ชอบแล้ว" : "นำออกจากรายการที่ชอบแล้ว", "info");
      if (state.route === "home") renderHome();
      else if (state.route === "account") renderAccount();
    }
  }

  // ===== Product Detail Modal =====
  function openProductDetail(productId) {
    const p = S.getProducts().find((x) => x.id === productId);
    if (!p) return;
    const reviews = S.getReviews(productId);
    const hasSale = p.comparePrice && p.comparePrice > p.price;
    const user = S.getCurrentUser();
    const isWished = user ? S.getWishlist(user.id).includes(p.id) : false;

    const sizes = Array.isArray(p.sizes) && p.sizes.length ? p.sizes : ["Free Size"];
    let selectedSize = sizes[0];

    const html = `
      <div class="modal-header">
        <h3>${esc(p.name)}</h3>
        <button type="button" class="icon-close" id="pd-close">✕</button>
      </div>
      <div class="detail-grid">
        <div>
          <div class="detail-art">${Art.renderProductSVG(p)}</div>
          <div style="display:flex;justify-content:space-between;margin-top:10px;font-size:12.5px;color:var(--text-muted);">
            <span>รหัส: <strong>${esc(p.sku)}</strong></span>
            <span>เงื่อนไข: <strong>${esc(p.warranty || "เปลี่ยนไซส์ฟรี 7 วัน")}</strong></span>
          </div>
        </div>
        <div>
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
            <span class="status-badge status-paid">${esc(catName(p.category))}</span>
            ${p.color ? `<span class="status-badge status-active">สี: ${esc(p.color)}</span>` : ""}
            <span class="rating-stars">★ ${Number(p.rating || 5).toFixed(1)} (${reviews.length} รีวิว)</span>
          </div>
          <div style="display:flex;align-items:baseline;gap:10px;margin-bottom:10px;">
            <span class="price-now" style="font-size:28px;">${baht(p.price)}</span>
            ${hasSale ? `<span class="price-old" style="font-size:16px;">${baht(p.comparePrice)}</span>` : ""}
          </div>
          <p style="font-size:14px;color:var(--text-secondary);margin:0 0 12px;">${esc(p.description || "-")}</p>
          <div style="margin-bottom:6px;font-size:13px;font-weight:600;">เลือกไซส์: <span id="pd-size-label" style="color:var(--primary);">${esc(selectedSize)}</span></div>
          <div class="size-row" id="pd-sizes">
            ${sizes.map((sz, i) => `<button type="button" class="size-chip ${i === 0 ? "active" : ""}" data-sz="${esc(sz)}">${esc(sz)}</button>`).join("")}
          </div>
          <div style="font-size:13px;margin-bottom:12px;">
            สถานะคลัง: <strong style="color:${p.stock > 10 ? "var(--success)" : p.stock > 0 ? "var(--amber)" : "var(--danger)"};">
              ${p.stock > 0 ? `พร้อมส่ง (${p.stock} ชิ้น)` : "สินค้าหมดชั่วคราว"}
            </strong>
          </div>
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:16px;flex-wrap:wrap;">
            <div class="qty-control" style="margin:0;">
              <button type="button" id="pd-dec">−</button>
              <span id="pd-qty">1</span>
              <button type="button" id="pd-inc">+</button>
            </div>
            <button type="button" class="btn btn-primary" id="pd-add" ${p.stock === 0 ? "disabled" : ""}>🛍️ เพิ่มลงถุงช้อปปิ้ง</button>
            <button type="button" class="btn btn-outline btn-sm" id="pd-wish">${isWished ? "❤️ ชอบแล้ว" : "🤍 ถูกใจ"}</button>
          </div>

          ${
            p.specs && p.specs.length
              ? `
            <strong style="font-size:13.5px;">รายละเอียดเนื้อผ้า &amp; การดูแล</strong>
            <table class="spec-table">
              ${p.specs.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}
            </table>
          `
              : ""
          }
        </div>
      </div>

      <div style="margin-top:22px;padding-top:18px;border-top:1px solid var(--border);">
        <h4 style="margin:0 0 12px;">รีวิวจากลูกค้า (${reviews.length})</h4>
        <div id="pd-reviews">
          ${
            reviews.length === 0
              ? `<p style="color:var(--text-muted);font-size:13px;">ยังไม่มีรีวิวสำหรับสินค้านี้ เป็นคนแรกที่รีวิวได้เลย!</p>`
              : reviews
                  .map(
                    (r) => `
              <div class="review-item">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong>${esc(r.userName)}</strong>
                  <span class="rating-stars">${"★".repeat(r.rating)}${"☆".repeat(5 - r.rating)}</span>
                </div>
                <p>${esc(r.comment)}</p>
                <small style="color:var(--text-muted);font-size:11.5px;">${fmtDate(r.createdAt)}</small>
              </div>
            `
                  )
                  .join("")
          }
        </div>

        ${
          user
            ? `
          <form id="pd-review-form" style="margin-top:14px;background:var(--surface-2);padding:14px;border-radius:12px;">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">
              <strong style="font-size:13.5px;">เขียนรีวิวของคุณ</strong>
              <select class="select-input" name="rating" style="padding:4px 10px;">
                <option value="5">★★★★★ (5)</option>
                <option value="4">★★★★☆ (4)</option>
                <option value="3">★★★☆☆ (3)</option>
                <option value="2">★★☆☆☆ (2)</option>
                <option value="1">★☆☆☆☆ (1)</option>
              </select>
            </div>
            <div style="display:flex;gap:8px;">
              <input type="text" class="text-input" name="comment" placeholder="แบ่งปันประสบการณ์การใช้งาน..." required style="flex:1;" />
              <button type="submit" class="btn btn-primary btn-sm">ส่งรีวิว</button>
            </div>
          </form>
        `
            : `<p style="font-size:12.5px;color:var(--text-muted);margin-top:10px;">เข้าสู่ระบบสมาชิกเพื่อเขียนรีวิวสินค้านี้</p>`
        }
      </div>
    `;
    openModal(html, true);

    let qty = 1;
    const qtySpan = document.getElementById("pd-qty");
    document.getElementById("pd-close").onclick = closeModal;
    document.getElementById("pd-dec").onclick = () => {
      qty = Math.max(1, qty - 1);
      qtySpan.textContent = qty;
    };
    document.getElementById("pd-inc").onclick = () => {
      qty = Math.min(Math.max(1, p.stock), qty + 1);
      qtySpan.textContent = qty;
    };
    document.querySelectorAll("#pd-sizes .size-chip").forEach((chip) => {
      chip.onclick = () => {
        selectedSize = chip.dataset.sz;
        document.getElementById("pd-size-label").textContent = selectedSize;
        document.querySelectorAll("#pd-sizes .size-chip").forEach((c) => c.classList.toggle("active", c === chip));
      };
    });
    document.getElementById("pd-add").onclick = () => {
      handleAddToCart(p.id, qty, selectedSize);
      closeModal();
      openCart();
    };
    document.getElementById("pd-wish").onclick = () => {
      handleToggleWishlist(p.id);
      closeModal();
    };
    document.getElementById("pd-review-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target;
      const res = S.addReview(p.id, f.rating.value, f.comment.value);
      if (res.ok) {
        toast("ขอบคุณสำหรับรีวิว!", "success");
        openProductDetail(p.id);
        if (state.route === "home") renderHome();
      } else {
        toast(res.error, "error");
      }
    });
  }

  // ===== Cart Slide-Out Drawer =====
  function renderCartDrawer() {
    const summary = S.calculateCartTotals();
    const user = S.getCurrentUser();
    document.getElementById("cart-drawer-count").textContent = `${summary.itemCount} ชิ้น`;

    const body = document.getElementById("cart-body");
    const footer = document.getElementById("cart-footer");

    if (summary.items.length === 0) {
      body.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">🛍️</div>
          <h3>ถุงช้อปปิ้งยังว่างอยู่</h3>
          <p>เลือกเสื้อผ้าและเครื่องแต่งกายที่ถูกใจได้เลย</p>
          <button type="button" class="btn btn-primary btn-sm" id="cart-shop-now">เลือกชมคอลเลกชัน</button>
        </div>
      `;
      footer.innerHTML = "";
      document.getElementById("cart-shop-now")?.addEventListener("click", closeCart);
      return;
    }

    body.innerHTML = `
      ${!user ? `<div class="notice-box amber" style="margin-bottom:12px;">💡 คุณสามารถเลือกสินค้าลงถุงได้ก่อน — หากต้องการชำระเงินจริง ระบบจะให้สมัครสมาชิก/เข้าสู่ระบบ</div>` : ""}
      ${summary.items
        .map(
          ({ product, size, qty, lineTotal }) => `
        <div class="cart-item">
          <div class="cart-item-img">${Art.renderProductSVG(product)}</div>
          <div class="cart-item-info">
            <strong>${esc(product.name)} <span class="size-pill-mini">${esc(size)}</span></strong>
            <div class="cart-item-price">${baht(product.price)} × ${qty} = ${baht(lineTotal)}</div>
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <div class="qty-control">
                <button type="button" data-cdec="${product.id}" data-csize="${esc(size)}">−</button>
                <span>${qty}</span>
                <button type="button" data-cinc="${product.id}" data-csize="${esc(size)}">+</button>
              </div>
              <button type="button" class="btn btn-xs btn-outline" data-crem="${product.id}" data-csize="${esc(size)}" style="color:var(--danger);border-color:transparent;">ลบ</button>
            </div>
          </div>
        </div>
      `
        )
        .join("")}
    `;

    const promoEval = summary.promoEval;
    footer.innerHTML = `
      <div class="promo-input-row">
        <input type="text" class="text-input" id="cart-promo-input" placeholder="กรอกโค้ดส่วนลด (เช่น STYLE10)" value="${esc(summary.promoCode)}" />
        <button type="button" class="btn btn-secondary btn-sm" id="cart-promo-btn">ใช้โค้ด</button>
      </div>
      ${
        summary.promoCode
          ? `<div style="font-size:12px;margin-bottom:8px;color:${promoEval.valid ? "var(--success)" : "var(--danger)"};">${esc(promoEval.message)}</div>`
          : ""
      }
      <div class="summary-row"><span>ยอดรวมสินค้า</span><span>${baht(summary.subtotal)}</span></div>
      ${summary.discount > 0 ? `<div class="summary-row discount"><span>ส่วนลด (${esc(summary.promoCode)})</span><span>-${baht(summary.discount)}</span></div>` : ""}
      <div class="summary-row"><span>ค่าจัดส่ง (มาตรฐาน)</span><span>${summary.shippingFee === 0 ? "ฟรี!" : baht(summary.shippingFee)}</span></div>
      <div class="summary-row total"><span>ยอดสุทธิ</span><span>${baht(summary.total)}</span></div>
      <button type="button" class="btn btn-primary btn-block btn-lg" id="cart-checkout-btn">
        ${user ? "ดำเนินการชำระเงิน →" : "เข้าสู่ระบบ/สมัครเพื่อชำระเงิน →"}
      </button>
    `;

    body.querySelectorAll("[data-cdec]").forEach((b) => {
      b.onclick = () => {
        const sz = b.dataset.csize;
        const cur = S.getCart().items.find((i) => i.productId === b.dataset.cdec && (i.size || "") === sz);
        if (cur) S.updateCartQty(cur.productId, cur.qty - 1, sz);
        syncHeader();
        renderCartDrawer();
      };
    });
    body.querySelectorAll("[data-cinc]").forEach((b) => {
      b.onclick = () => {
        const sz = b.dataset.csize;
        const cur = S.getCart().items.find((i) => i.productId === b.dataset.cinc && (i.size || "") === sz);
        if (cur) S.updateCartQty(cur.productId, cur.qty + 1, sz);
        syncHeader();
        renderCartDrawer();
      };
    });
    body.querySelectorAll("[data-crem]").forEach((b) => {
      b.onclick = () => {
        S.removeFromCart(b.dataset.crem, b.dataset.csize);
        syncHeader();
        renderCartDrawer();
      };
    });
    document.getElementById("cart-promo-btn").onclick = () => {
      const code = document.getElementById("cart-promo-input").value;
      S.setCartPromo(code);
      renderCartDrawer();
    };
    document.getElementById("cart-checkout-btn").onclick = () => {
      if (!user) {
        state.pendingCheckoutAfterAuth = true;
        closeCart();
        openAuthModal("register", "กรุณาสมัครสมาชิกหรือเข้าสู่ระบบก่อนดำเนินการชำระเงินจริง (สินค้าในตะกร้าของคุณยังอยู่ครบ)");
      } else {
        closeCart();
        navigate("checkout");
      }
    };
  }

  // ===== Checkout View =====
  function renderCheckout() {
    const root = document.getElementById("app-root");
    const user = S.getCurrentUser();
    if (!user) {
      state.pendingCheckoutAfterAuth = true;
      openAuthModal("login", "กรุณาเข้าสู่ระบบสมาชิกก่อนทำการสั่งซื้อ");
      navigate("home");
      return;
    }

    const summary = S.calculateCartTotals(state.checkoutShipping);
    const settings = S.getSettings();

    if (summary.items.length === 0) {
      root.innerHTML = `
        <div class="container page-wrap">
          <div class="card-panel empty-state">
            <div class="empty-state-icon">🛒</div>
            <h2>ยังไม่มีสินค้าในตะกร้า</h2>
            <p>กลับไปเลือกซื้ออุปกรณ์อิเล็กทรอนิกส์ที่หน้าร้านได้เลย</p>
            <button type="button" class="btn btn-primary" id="ck-back-home">กลับหน้าร้าน</button>
          </div>
        </div>
      `;
      document.getElementById("ck-back-home").onclick = () => navigate("home");
      return;
    }

    const renderPayDetails = () => {
      if (state.checkoutPayment === "promptpay") {
        return `
          <div class="qr-layout">
            <div class="qr-box">${Art.renderQRSVG(`PROMPTPAY:${settings.promptPayId}:${summary.total}`)}</div>
            <div style="flex:1;min-width:200px;">
              <strong style="display:block;font-size:15px;margin-bottom:4px;">สแกน QR พร้อมเพย์ เพื่อชำระเงิน</strong>
              <p style="margin:0 0 6px;font-size:13.5px;color:var(--text-secondary);">หมายเลขพร้อมเพย์: <strong>${esc(settings.promptPayId)}</strong></p>
              <p style="margin:0 0 10px;font-size:13px;color:var(--text-muted);">ชื่อบัญชี: ${esc(settings.promptPayName)}</p>
              <div style="font-size:18px;font-weight:700;color:var(--primary);margin-bottom:10px;">ยอดโอน: ${baht(summary.total)}</div>
              <input type="text" class="text-input" id="pay-ref-input" placeholder="เลขอ้างอิงการโอน (ถ้ามี)" style="width:100%;" />
            </div>
          </div>
        `;
      }
      if (state.checkoutPayment === "bank") {
        return `
          <div>
            <p style="margin:0 0 6px;font-size:14px;"><strong>${esc(settings.bankName)}</strong></p>
            <p style="margin:0 0 4px;font-size:16px;font-family:var(--font-display);font-weight:700;color:var(--primary);">${esc(settings.bankAccount)}
              <button type="button" class="btn btn-xs btn-outline" id="copy-bank-btn" style="margin-left:8px;">คัดลอก</button>
            </p>
            <p style="margin:0 0 12px;font-size:13px;color:var(--text-muted);">ชื่อบัญชี: ${esc(settings.bankAccountName)}</p>
            <div class="form-group">
              <label>แนบหลักฐานการโอน / สลิป (อัปโหลดภาพเพื่อพรีวิวให้แอดมินตรวจ)</label>
              <input type="file" accept="image/*" id="slip-file-input" class="text-input" />
              ${state.checkoutSlip ? `<img src="${state.checkoutSlip}" alt="Slip preview" style="max-height:180px;border-radius:10px;margin-top:10px;border:1px solid var(--border);" />` : ""}
            </div>
          </div>
        `;
      }
      if (state.checkoutPayment === "card") {
        return `
          <div>
            <div class="form-group">
              <label>หมายเลขบัตร (ทดลองกรอกได้ เช่น 4242 4242 4242 4242)</label>
              <input type="text" class="text-input" id="card-num" placeholder="4242 4242 4242 4242" maxlength="19" required />
            </div>
            <div class="form-group">
              <label>ชื่อผู้ถือบัตร</label>
              <input type="text" class="text-input" id="card-name" placeholder="SOMCHAI JAIDEE" value="${esc(user.name)}" required />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>วันหมดอายุ (MM/YY)</label>
                <input type="text" class="text-input" id="card-exp" placeholder="12/28" maxlength="5" required />
              </div>
              <div class="form-group">
                <label>รหัส CVV</label>
                <input type="password" class="text-input" id="card-cvv" placeholder="123" maxlength="4" required />
              </div>
            </div>
            <small style="color:var(--text-muted);">🔒 ระบบจำลองการตัดบัตรเพื่อสาธิต สถานะคำสั่งซื้อจะเปลี่ยนเป็น "ชำระเงินแล้ว" ทันที</small>
          </div>
        `;
      }
      return `
        <div>
          <strong>💵 เก็บเงินปลายทาง (Cash on Delivery)</strong>
          <p style="margin:6px 0 0;font-size:13.5px;color:var(--text-secondary);">ชำระเงินสดหรือสแกน QR กับพนักงานขนส่งเมื่อได้รับสินค้าเรียบร้อยแล้ว</p>
        </div>
      `;
    };

    root.innerHTML = `
      <div class="container page-wrap">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:18px;flex-wrap:wrap;gap:10px;">
          <h2 style="margin:0;">ชำระเงิน &amp; ยืนยันคำสั่งซื้อ</h2>
          <button type="button" class="btn btn-outline btn-sm" id="ck-back-shop">← เลือกสินค้าเพิ่ม</button>
        </div>

        <form id="checkout-form" class="checkout-grid">
          <div>
            <!-- Step 1: Address -->
            <div class="card-panel">
              <h3><span class="step-badge">1</span> ข้อมูลผู้รับและที่อยู่จัดส่ง</h3>
              <div class="form-row">
                <div class="form-group">
                  <label>ชื่อ-นามสกุลผู้รับ *</label>
                  <input type="text" class="text-input" name="customerName" value="${esc(state.checkoutDraft?.customerName ?? user.name)}" required />
                </div>
                <div class="form-group">
                  <label>เบอร์โทรศัพท์ *</label>
                  <input type="tel" class="text-input" name="customerPhone" value="${esc(state.checkoutDraft?.customerPhone ?? user.phone)}" required />
                </div>
              </div>
              <div class="form-group">
                <label>ที่อยู่จัดส่งสินค้า *</label>
                <textarea class="textarea-input" name="shippingAddress" rows="3" required>${esc(state.checkoutDraft?.shippingAddress ?? user.address)}</textarea>
              </div>
            </div>

            <!-- Step 2: Shipping -->
            <div class="card-panel">
              <h3><span class="step-badge">2</span> วิธีการจัดส่ง</h3>
              <div class="payment-grid" style="grid-template-columns:repeat(3,1fr);">
                ${[
                  ["standard", "🚚 มาตรฐาน", `2–3 วัน (${baht(settings.defaultShippingFee)})`],
                  ["express", "⚡ Express", "1 วัน (฿90)"],
                  ["pickup", "🏪 รับหน้าร้าน", "ฟรี (฿0)"]
                ]
                  .map(
                    ([id, label, sub]) => `
                  <label class="pay-option ${state.checkoutShipping === id ? "selected" : ""}" data-ship="${id}">
                    <div><strong>${label}</strong><small>${sub}</small></div>
                  </label>
                `
                  )
                  .join("")}
              </div>
            </div>

            <!-- Step 3: Payment -->
            <div class="card-panel">
              <h3><span class="step-badge">3</span> ช่องทางการชำระเงิน</h3>
              <div class="payment-grid">
                ${[
                  ["promptpay", "📱 PromptPay QR", "สแกนจ่ายทุกธนาคาร ฟรีค่าธรรมเนียม"],
                  ["bank", "🏦 โอนผ่านธนาคาร", "กสิกรไทย + แนบสลิปได้ทันที"],
                  ["card", "💳 บัตรเครดิต / เดบิต", "Visa / Mastercard อนุมัติทันที"],
                  ["cod", "💵 เก็บเงินปลายทาง", "จ่ายเมื่อได้รับของหน้าบ้าน"]
                ]
                  .map(
                    ([id, label, sub]) => `
                  <div class="pay-option ${state.checkoutPayment === id ? "selected" : ""}" data-pay="${id}">
                    <div><strong>${label}</strong><small>${sub}</small></div>
                  </div>
                `
                  )
                  .join("")}
              </div>
              <div class="pay-detail-box">${renderPayDetails()}</div>
            </div>
          </div>

          <!-- Summary Panel -->
          <div class="card-panel" style="position:sticky;top:88px;">
            <h3>สรุปคำสั่งซื้อ</h3>
            <div style="max-height:260px;overflow-y:auto;margin-bottom:14px;">
              ${summary.items
                .map(
                  ({ product, size, qty, lineTotal }) => `
                <div style="display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-bottom:1px solid var(--border);font-size:13.5px;">
                  <div><strong>${esc(product.name)} <span class="size-pill-mini">${esc(size)}</span></strong><div style="color:var(--text-muted);font-size:12px;">จำนวน ${qty} × ${baht(product.price)}</div></div>
                  <strong style="white-space:nowrap;">${baht(lineTotal)}</strong>
                </div>
              `
                )
                .join("")}
            </div>
            <div class="summary-row"><span>ยอดรวมสินค้า</span><span>${baht(summary.subtotal)}</span></div>
            ${summary.discount > 0 ? `<div class="summary-row discount"><span>ส่วนลด (${esc(summary.promoCode)})</span><span>-${baht(summary.discount)}</span></div>` : ""}
            <div class="summary-row"><span>ค่าจัดส่ง (${esc(SHIP_LABEL[state.checkoutShipping])})</span><span>${summary.shippingFee === 0 ? "ฟรี!" : baht(summary.shippingFee)}</span></div>
            <div class="summary-row total"><span>ยอดชำระสุทธิ</span><span>${baht(summary.total)}</span></div>
            <div class="notice-box" style="font-size:12.5px;">🎁 คำสั่งซื้อนี้จะได้รับ <strong>+${summary.pointsEarned} แต้มสมาชิก</strong></div>
            <button type="submit" class="btn btn-primary btn-block btn-lg">ยืนยันคำสั่งซื้อ (${baht(summary.total)})</button>
          </div>
        </form>
      </div>
    `;

    const saveDraft = () => {
      const f = document.getElementById("checkout-form");
      if (!f) return;
      state.checkoutDraft = {
        customerName: f.customerName.value,
        customerPhone: f.customerPhone.value,
        shippingAddress: f.shippingAddress.value
      };
    };

    document.getElementById("ck-back-shop").onclick = () => navigate("home");
    root.querySelectorAll("[data-ship]").forEach((el) => {
      el.onclick = () => {
        saveDraft();
        state.checkoutShipping = el.dataset.ship;
        renderCheckout();
      };
    });
    root.querySelectorAll("[data-pay]").forEach((el) => {
      el.onclick = () => {
        saveDraft();
        state.checkoutPayment = el.dataset.pay;
        renderCheckout();
      };
    });
    document.getElementById("copy-bank-btn")?.addEventListener("click", () => {
      navigator.clipboard?.writeText(settings.bankAccount).catch(() => {});
      toast("คัดลอกเลขบัญชีแล้ว", "success");
    });
    document.getElementById("slip-file-input")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      saveDraft();
      const reader = new FileReader();
      reader.onload = () => {
        state.checkoutSlip = String(reader.result || "");
        renderCheckout();
      };
      reader.readAsDataURL(file);
    });

    document.getElementById("checkout-form").onsubmit = (e) => {
      e.preventDefault();
      const f = e.target;
      let ref = "";
      if (state.checkoutPayment === "promptpay") {
        ref = document.getElementById("pay-ref-input")?.value || `PP-${Math.floor(100000 + Math.random() * 900000)}`;
      } else if (state.checkoutPayment === "bank") {
        ref = `BANK-${Math.floor(10000 + Math.random() * 90000)}`;
      } else if (state.checkoutPayment === "card") {
        const cn = (document.getElementById("card-num")?.value || "").replace(/\s/g, "");
        ref = `CARD •••• ${cn.slice(-4) || "4242"}`;
      } else {
        ref = "COD";
      }

      const res = S.createOrder({
        customerName: f.customerName.value,
        customerPhone: f.customerPhone.value,
        shippingAddress: f.shippingAddress.value,
        shippingMethod: state.checkoutShipping,
        paymentMethod: state.checkoutPayment,
        paymentRef: ref,
        slipDataUrl: state.checkoutPayment === "bank" ? state.checkoutSlip : ""
      });
      if (!res.ok) return toast(res.error, "error");
      state.checkoutSlip = "";
      state.checkoutDraft = null;
      syncHeader();
      toast(`สั่งซื้อสำเร็จ! หมายเลข ${res.order.id}`, "success");
      state.accountTab = "orders";
      navigate("account");
      openReceiptModal(res.order.id);
    };
  }

  // ===== Printable Receipt Modal =====
  function openReceiptModal(orderId) {
    const order = S.getOrders().find((o) => o.id === orderId);
    if (!order) return;
    const settings = S.getSettings();
    const html = `
      <div class="modal-header no-print">
        <h3>ใบเสร็จ / รายละเอียดคำสั่งซื้อ ${esc(order.id)}</h3>
        <button type="button" class="icon-close" id="rc-close">✕</button>
      </div>
      <div id="printable-receipt">
        <div style="display:flex;justify-content:space-between;align-items:start;border-bottom:2px solid var(--border);padding-bottom:14px;margin-bottom:14px;">
          <div>
            <h2 style="margin:0;color:var(--primary);">${esc(settings.storeName)} Apparel</h2>
            <small style="color:var(--text-muted);">${esc(settings.promptPayName)}</small>
          </div>
          <div style="text-align:right;">
            <strong>${esc(order.id)}</strong>
            <div style="font-size:12px;color:var(--text-muted);">${fmtDateTime(order.createdAt)}</div>
            <span class="status-badge status-${order.status}">${esc(STATUS_LABEL[order.status])}</span>
          </div>
        </div>
        <div style="font-size:13.5px;margin-bottom:14px;">
          <div><strong>ผู้รับ:</strong> ${esc(order.customerName)} (${esc(order.customerPhone)})</div>
          <div><strong>ที่อยู่:</strong> ${esc(order.shippingAddress)}</div>
          <div><strong>การจัดส่ง:</strong> ${esc(SHIP_LABEL[order.shippingMethod] || order.shippingMethod)} ${order.trackingNo ? `• เลขพัสดุ: <strong>${esc(order.trackingNo)}</strong>` : ""}</div>
          <div><strong>การชำระเงิน:</strong> ${esc(PAY_LABEL[order.paymentMethod] || order.paymentMethod)} (${esc(order.paymentRef)})</div>
        </div>
        <table class="spec-table" style="margin-bottom:14px;">
          <thead>
            <tr><th style="width:auto;">รายการสินค้า</th><th>จำนวน</th><th style="text-align:right;">ราคา/ชิ้น</th><th style="text-align:right;">รวม</th></tr>
          </thead>
          <tbody>
            ${order.items
              .map(
                (i) => `
              <tr>
                <td>${esc(i.name)}${i.size ? ` <span class="size-pill-mini">${esc(i.size)}</span>` : ""}</td>
                <td>${i.qty}</td>
                <td style="text-align:right;">${baht(i.price)}</td>
                <td style="text-align:right;">${baht(i.price * i.qty)}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
        <div style="max-width:260px;margin-left:auto;">
          <div class="summary-row"><span>รวมสินค้า</span><span>${baht(order.subtotal)}</span></div>
          ${order.discount > 0 ? `<div class="summary-row discount"><span>ส่วนลด (${esc(order.promoCode)})</span><span>-${baht(order.discount)}</span></div>` : ""}
          <div class="summary-row"><span>ค่าจัดส่ง</span><span>${order.shippingFee === 0 ? "ฟรี" : baht(order.shippingFee)}</span></div>
          <div class="summary-row total"><span>ยอดสุทธิ</span><span>${baht(order.total)}</span></div>
        </div>
        ${order.slipDataUrl ? `<div style="margin-top:12px;"><strong style="font-size:12.5px;">หลักฐานการโอนที่แนบมา:</strong><br/><img src="${order.slipDataUrl}" style="max-height:200px;border-radius:8px;border:1px solid var(--border);margin-top:6px;" /></div>` : ""}
      </div>
      <div class="no-print" style="display:flex;justify-content:flex-end;gap:10px;margin-top:18px;">
        <button type="button" class="btn btn-outline" onclick="window.print()">🖨️ พิมพ์ใบเสร็จ</button>
        <button type="button" class="btn btn-primary" id="rc-ok">ปิดหน้าต่าง</button>
      </div>
    `;
    openModal(html, true);
    document.getElementById("rc-close").onclick = closeModal;
    document.getElementById("rc-ok").onclick = closeModal;
  }

  // ===== Member Account View =====
  function renderAccount() {
    const root = document.getElementById("app-root");
    const user = S.getCurrentUser();
    if (!user) {
      openAuthModal("login", "กรุณาเข้าสู่ระบบเพื่อจัดการบัญชีสมาชิก");
      navigate("home");
      return;
    }

    const orders = S.getOrders().filter((o) => o.userId === user.id);
    const wishIds = S.getWishlist(user.id);
    const wishProducts = S.getProducts().filter((p) => wishIds.includes(p.id) && p.active);

    let panelHtml = "";
    if (state.accountTab === "profile") {
      panelHtml = `
        <div class="card-panel">
          <h3>แก้ไขข้อมูลส่วนตัว</h3>
          <form id="profile-form">
            <div class="form-row">
              <div class="form-group">
                <label>ชื่อ-นามสกุล</label>
                <input type="text" class="text-input" name="name" value="${esc(user.name)}" required />
              </div>
              <div class="form-group">
                <label>เบอร์โทรศัพท์</label>
                <input type="tel" class="text-input" name="phone" value="${esc(user.phone)}" />
              </div>
            </div>
            <div class="form-group">
              <label>อีเมล</label>
              <input type="email" class="text-input" name="email" value="${esc(user.email)}" required />
            </div>
            <div class="form-group">
              <label>ที่อยู่จัดส่งเริ่มต้น</label>
              <textarea class="textarea-input" name="address" rows="3">${esc(user.address)}</textarea>
            </div>
            <div class="form-group">
              <label>เปลี่ยนรหัสผ่านใหม่ (เว้นว่างหากไม่ต้องการเปลี่ยน)</label>
              <input type="password" class="text-input" name="newPassword" minlength="6" placeholder="อย่างน้อย 6 ตัวอักษร" />
            </div>
            <button type="submit" class="btn btn-primary">บันทึกข้อมูล</button>
          </form>
        </div>
      `;
    } else if (state.accountTab === "orders") {
      panelHtml = `
        <div class="card-panel">
          <h3>ประวัติการสั่งซื้อ (${orders.length})</h3>
          ${
            orders.length === 0
              ? `<div class="empty-state"><div class="empty-state-icon">📦</div><p>คุณยังไม่มีคำสั่งซื้อ</p></div>`
              : orders
                  .map(
                    (o) => `
              <div class="order-card">
                <div class="order-card-head">
                  <div>
                    <strong>${esc(o.id)}</strong>
                    <span style="color:var(--text-muted);font-size:12.5px;margin-left:8px;">${fmtDateTime(o.createdAt)}</span>
                  </div>
                  <div style="display:flex;align-items:center;gap:8px;">
                    <span class="status-badge status-${o.status}">${esc(STATUS_LABEL[o.status])}</span>
                    <strong>${baht(o.total)}</strong>
                  </div>
                </div>
                <div style="font-size:13px;color:var(--text-secondary);margin-bottom:10px;">
                  ${o.items.map((i) => `${esc(i.name)}${i.size ? ` (${esc(i.size)})` : ""} × ${i.qty}`).join(" • ")}
                  ${o.trackingNo ? `<div style="margin-top:4px;color:var(--primary);">🚚 เลขพัสดุ: <strong>${esc(o.trackingNo)}</strong></div>` : ""}
                </div>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-xs btn-outline" data-view-rc="${o.id}">ดูใบเสร็จ / พิมพ์</button>
                  ${o.status === "pending" ? `<button type="button" class="btn btn-xs btn-danger" data-cancel-ord="${o.id}">ยกเลิกคำสั่งซื้อ</button>` : ""}
                </div>
              </div>
            `
                  )
                  .join("")
          }
        </div>
      `;
    } else {
      panelHtml = `
        <div class="card-panel">
          <h3>รายการสินค้าที่ชอบ (${wishProducts.length})</h3>
          ${
            wishProducts.length === 0
              ? `<div class="empty-state"><div class="empty-state-icon">❤️</div><p>ยังไม่มีสินค้าในรายการที่ชอบ</p></div>`
              : `<div class="product-grid" style="grid-template-columns:repeat(auto-fill,minmax(210px,1fr));">
                  ${wishProducts
                    .map(
                      (p) => `
                    <article class="product-card">
                      <div class="product-media" data-wdetail="${p.id}">${Art.renderProductSVG(p)}</div>
                      <div class="product-body">
                        <strong class="product-title" data-wdetail="${p.id}">${esc(p.name)}</strong>
                        <div class="price-now" style="margin:6px 0 10px;">${baht(p.price)}</div>
                        <div style="display:flex;gap:6px;">
                          <button type="button" class="btn btn-primary btn-xs" style="flex:1;" data-wadd="${p.id}">ใส่ตะกร้า</button>
                          <button type="button" class="btn btn-outline btn-xs" data-wrem="${p.id}">ลบ</button>
                        </div>
                      </div>
                    </article>
                  `
                    )
                    .join("")}
                </div>`
          }
        </div>
      `;
    }

    root.innerHTML = `
      <div class="container page-wrap">
        <div class="account-layout">
          <aside class="card-panel">
            <div class="tier-card">
              <small style="opacity:.85;">ระดับสมาชิก</small>
              <h3 style="margin:2px 0 6px;color:#fff;">${esc(user.tier)} Member</h3>
              <div style="font-size:26px;font-family:var(--font-display);font-weight:700;">${user.points} <span style="font-size:13px;font-weight:400;">แต้ม</span></div>
            </div>
            <nav class="account-nav">
              <button type="button" class="nav-tab-btn ${state.accountTab === "profile" ? "active" : ""}" data-acctab="profile">👤 ข้อมูลส่วนตัว</button>
              <button type="button" class="nav-tab-btn ${state.accountTab === "orders" ? "active" : ""}" data-acctab="orders">📦 ประวัติคำสั่งซื้อ (${orders.length})</button>
              <button type="button" class="nav-tab-btn ${state.accountTab === "wishlist" ? "active" : ""}" data-acctab="wishlist">❤️ รายการที่ชอบ (${wishProducts.length})</button>
              ${user.role === "admin" ? `<button type="button" class="nav-tab-btn" id="acc-go-admin" style="color:var(--purple);">🛡️ ไปหน้าจัดการร้าน (Admin)</button>` : ""}
              <button type="button" class="nav-tab-btn" id="acc-back-shop">← กลับหน้าร้าน</button>
            </nav>
          </aside>
          <div>${panelHtml}</div>
        </div>
      </div>
    `;

    root.querySelectorAll("[data-acctab]").forEach((b) => {
      b.onclick = () => {
        state.accountTab = b.dataset.acctab;
        renderAccount();
      };
    });
    document.getElementById("acc-go-admin")?.addEventListener("click", () => navigate("admin"));
    document.getElementById("acc-back-shop").onclick = () => navigate("home");

    document.getElementById("profile-form")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target;
      const res = S.updateProfile(user.id, {
        name: f.name.value,
        phone: f.phone.value,
        email: f.email.value,
        address: f.address.value,
        newPassword: f.newPassword.value
      });
      if (!res.ok) return toast(res.error, "error");
      syncHeader();
      toast("อัปเดตข้อมูลสมาชิกเรียบร้อย", "success");
      renderAccount();
    });

    root.querySelectorAll("[data-view-rc]").forEach((b) => {
      b.onclick = () => openReceiptModal(b.dataset.viewRc);
    });
    root.querySelectorAll("[data-cancel-ord]").forEach((b) => {
      b.onclick = () => {
        if (confirm("ยืนยันยกเลิกคำสั่งซื้อนี้? สินค้าจะถูกคืนเข้าสต็อกอัตโนมัติ")) {
          S.updateOrderStatus(b.dataset.cancelOrd, "cancelled");
          toast("ยกเลิกคำสั่งซื้อเรียบร้อย", "info");
          renderAccount();
        }
      };
    });
    root.querySelectorAll("[data-wdetail]").forEach((el) => {
      el.onclick = () => openProductDetail(el.dataset.wdetail);
    });
    root.querySelectorAll("[data-wadd]").forEach((b) => {
      b.onclick = () => {
        handleAddToCart(b.dataset.wadd, 1);
        openCart();
      };
    });
    root.querySelectorAll("[data-wrem]").forEach((b) => {
      b.onclick = () => handleToggleWishlist(b.dataset.wrem);
    });
  }

  // ===== Admin Portal (Protected) =====
  function renderAdmin() {
    const root = document.getElementById("app-root");
    const user = S.getCurrentUser();
    if (!user || user.role !== "admin") {
      root.innerHTML = `
        <div class="container page-wrap">
          <div class="card-panel empty-state" style="max-width:520px;margin:0 auto;">
            <div class="empty-state-icon">🛡️</div>
            <h2>พื้นที่สำหรับผู้ดูแลระบบเท่านั้น</h2>
            <p>กรุณาเข้าสู่ระบบด้วยบัญชีแอดมิน (เช่น <code>admin@velvetline.th</code> / <code>admin1234</code>)</p>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:14px;">
              <button type="button" class="btn btn-primary" id="adm-login-btn">เข้าสู่ระบบแอดมิน</button>
              <button type="button" class="btn btn-outline" id="adm-home-btn">กลับหน้าร้าน</button>
            </div>
          </div>
        </div>
      `;
      document.getElementById("adm-login-btn").onclick = () => openAuthModal("login", "ใช้บัญชี admin@velvetline.th / admin1234");
      document.getElementById("adm-home-btn").onclick = () => navigate("home");
      return;
    }

    const tabs = [
      ["dashboard", "📊 แดชบอร์ดภาพรวม"],
      ["products", "📦 จัดการสินค้า & ราคา"],
      ["members", "👥 จัดการสมาชิก"],
      ["promotions", "🎟️ โปรโมชั่น & คูปอง"],
      ["orders", "🧾 คำสั่งซื้อทั้งหมด"],
      ["settings", "⚙️ ตั้งค่าร้าน & สำรองข้อมูล"],
      ["logs", "🕒 ประวัติการทำงาน"]
    ];

    root.innerHTML = `
      <div class="admin-shell">
        <aside class="admin-sidebar">
          <div class="admin-sidebar-title">
            <strong>🛡️ Admin Control</strong>
            <small>${esc(user.name)}</small>
          </div>
          <nav class="account-nav">
            ${tabs
              .map(
                ([id, label]) => `<button type="button" class="nav-tab-btn ${state.adminTab === id ? "active" : ""}" data-admtab="${id}">${label}</button>`
              )
              .join("")}
            <hr style="border:none;border-top:1px solid var(--border);margin:10px 0;" />
            <button type="button" class="nav-tab-btn" id="adm-back-store">← ดูหน้าร้านจริง</button>
          </nav>
        </aside>
        <section class="admin-main" id="admin-main-body"></section>
      </div>
    `;

    root.querySelectorAll("[data-admtab]").forEach((b) => {
      b.onclick = () => {
        state.adminTab = b.dataset.admtab;
        renderAdmin();
      };
    });
    document.getElementById("adm-back-store").onclick = () => navigate("home");

    const body = document.getElementById("admin-main-body");
    if (state.adminTab === "dashboard") renderAdminDashboard(body);
    else if (state.adminTab === "products") renderAdminProducts(body);
    else if (state.adminTab === "members") renderAdminMembers(body);
    else if (state.adminTab === "promotions") renderAdminPromos(body);
    else if (state.adminTab === "orders") renderAdminOrders(body);
    else if (state.adminTab === "settings") renderAdminSettings(body);
    else if (state.adminTab === "logs") renderAdminLogs(body);
  }

  // --- Admin: Dashboard ---
  function renderAdminDashboard(body) {
    const orders = S.getOrders();
    const products = S.getProducts();
    const users = S.getUsers();
    const validOrders = orders.filter((o) => o.status !== "cancelled");
    const revenue = validOrders.reduce((s, o) => s + o.total, 0);
    const lowStock = products.filter((p) => p.stock <= 10);

    // Revenue by category SVG bar chart
    const catTotals = {};
    for (const c of S.CATEGORIES) catTotals[c.id] = 0;
    for (const o of validOrders) {
      for (const item of o.items) {
        const p = products.find((x) => x.id === item.productId);
        if (p) catTotals[p.category] = (catTotals[p.category] || 0) + item.price * item.qty;
      }
    }
    const maxCat = Math.max(1000, ...Object.values(catTotals));

    // Order status counts
    const statusCounts = { pending: 0, paid: 0, shipped: 0, delivered: 0, cancelled: 0 };
    orders.forEach((o) => (statusCounts[o.status] = (statusCounts[o.status] || 0) + 1));

    body.innerHTML = `
      <div class="admin-header-bar">
        <div>
          <h2>แดชบอร์ดภาพรวมร้านค้า</h2>
          <small style="color:var(--text-muted);">สรุปข้อมูลจริงแบบเรียลไทม์จากระบบ</small>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="dash-add-prod">+ เพิ่มสินค้าใหม่</button>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">ยอดขายรวม (ไม่รวมยกเลิก) <span>💰</span></div>
          <div class="kpi-value" style="color:var(--primary);">${baht(revenue)}</div>
          <div class="kpi-sub">เฉลี่ย ${baht(validOrders.length ? Math.round(revenue / validOrders.length) : 0)} / ออเดอร์</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">คำสั่งซื้อทั้งหมด <span>🧾</span></div>
          <div class="kpi-value">${orders.length}</div>
          <div class="kpi-sub">รอตรวจสอบ ${statusCounts.pending} รายการ</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">สมาชิกทั้งหมด <span>👥</span></div>
          <div class="kpi-value">${users.filter((u) => u.role === "member").length}</div>
          <div class="kpi-sub">รวมแอดมิน ${users.filter((u) => u.role === "admin").length} บัญชี</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">สินค้าใกล้หมด (≤10) <span>⚠️</span></div>
          <div class="kpi-value" style="color:${lowStock.length ? "var(--amber)" : "var(--success)"};">${lowStock.length}</div>
          <div class="kpi-sub">จากสินค้าทั้งหมด ${products.length} รายการ</div>
        </div>
      </div>

      <div class="charts-grid">
        <div class="card-panel">
          <h3>ยอดขายแยกตามหมวดหมู่</h3>
          <div style="display:flex;flex-direction:column;gap:12px;margin-top:10px;">
            ${S.CATEGORIES.map((c) => {
              const val = catTotals[c.id] || 0;
              const pct = Math.max(2, Math.round((val / maxCat) * 100));
              return `
                <div>
                  <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px;">
                    <span>${c.emoji} ${esc(c.name)}</span>
                    <strong>${baht(val)}</strong>
                  </div>
                  <div style="height:10px;background:var(--surface-2);border-radius:999px;overflow:hidden;">
                    <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#0ea5e9,#2563eb);border-radius:999px;"></div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <div class="card-panel">
          <h3>แจ้งเตือนสินค้าใกล้หมด</h3>
          ${
            lowStock.length === 0
              ? `<p style="color:var(--success);font-size:14px;">✅ สินค้าทุกรายการมีสต็อกเพียงพอ</p>`
              : lowStock
                  .map(
                    (p) => `
                <div style="display:flex;align-items:center;justify-content:space-between;padding:9px 0;border-bottom:1px solid var(--border);gap:10px;">
                  <div>
                    <strong style="font-size:13.5px;display:block;">${esc(p.name)}</strong>
                    <small style="color:var(--danger);">เหลือ ${p.stock} ชิ้น</small>
                  </div>
                  <button type="button" class="btn btn-xs btn-outline" data-restock="${p.id}">+20 ชิ้น</button>
                </div>
              `
                  )
                  .join("")
          }
        </div>
      </div>

      <div class="card-panel">
        <h3>คำสั่งซื้อล่าสุด</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>รหัส</th><th>ลูกค้า</th><th>วันที่</th><th>ชำระเงิน</th><th>ยอดสุทธิ</th><th>สถานะ</th></tr>
            </thead>
            <tbody>
              ${orders
                .slice(0, 6)
                .map(
                  (o) => `
                <tr>
                  <td><strong>${esc(o.id)}</strong></td>
                  <td>${esc(o.customerName)}</td>
                  <td>${fmtDateTime(o.createdAt)}</td>
                  <td>${esc(PAY_LABEL[o.paymentMethod] || o.paymentMethod)}</td>
                  <td><strong>${baht(o.total)}</strong></td>
                  <td><span class="status-badge status-${o.status}">${esc(STATUS_LABEL[o.status])}</span></td>
                </tr>
              `
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById("dash-add-prod").onclick = () => openProductFormModal(null);
    body.querySelectorAll("[data-restock]").forEach((b) => {
      b.onclick = () => {
        const p = S.getProducts().find((x) => x.id === b.dataset.restock);
        if (p) {
          S.saveProduct({ ...p, stock: p.stock + 20 });
          toast(`เติมสต็อก ${p.name} +20 ชิ้นเรียบร้อย`, "success");
          renderAdminDashboard(body);
        }
      };
    });
  }

  // --- Admin: Products CRUD (with inline price & stock quick-edit!) ---
  function renderAdminProducts(body) {
    let list = [...S.getProducts()];
    if (state.adminProductCat !== "all") list = list.filter((p) => p.category === state.adminProductCat);
    if (state.adminProductSearch.trim()) {
      const q = state.adminProductSearch.trim().toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || (p.sku || "").toLowerCase().includes(q));
    }

    body.innerHTML = `
      <div class="admin-header-bar">
        <div>
          <h2>จัดการสินค้า ราคา &amp; จำนวนสต็อก (${list.length})</h2>
          <small style="color:var(--text-muted);">แก้ราคาหรือจำนวนได้ทันทีในตาราง หรือกด "แก้ไข" เพื่อปรับรายละเอียดทั้งหมด</small>
        </div>
        <button type="button" class="btn btn-primary" id="adm-new-prod">+ เพิ่มสินค้าใหม่</button>
      </div>

      <div class="catalog-toolbar">
        <input type="search" class="text-input" id="adm-prod-search" placeholder="ค้นหาชื่อสินค้า / SKU..." value="${esc(state.adminProductSearch)}" style="min-width:240px;" />
        <select class="select-input" id="adm-prod-cat">
          <option value="all">ทุกหมวดหมู่</option>
          ${S.CATEGORIES.map((c) => `<option value="${c.id}" ${state.adminProductCat === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
        </select>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr><th>สินค้า</th><th>หมวดหมู่</th><th>ราคา (฿)</th><th>ราคาเดิม</th><th>จำนวนสต็อก</th><th>สถานะ</th><th>จัดการ</th></tr>
          </thead>
          <tbody>
            ${list
              .map(
                (p) => `
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:10px;">
                    <div class="tbl-thumb">${Art.renderProductSVG(p)}</div>
                    <div>
                      <strong>${esc(p.name)}</strong>
                      <div style="font-size:11.5px;color:var(--text-muted);">${esc(p.sku)}</div>
                    </div>
                  </div>
                </td>
                <td>${esc(catName(p.category))}</td>
                <td><input type="number" min="0" class="inline-num-input" data-qprice="${p.id}" value="${p.price}" /></td>
                <td><input type="number" min="0" class="inline-num-input" data-qcmp="${p.id}" value="${p.comparePrice || 0}" /></td>
                <td><input type="number" min="0" class="inline-num-input" data-qstock="${p.id}" value="${p.stock}" style="${p.stock <= 10 ? "border-color:var(--amber);color:#b45309;font-weight:700;" : ""}" /></td>
                <td>
                  <button type="button" class="status-badge ${p.active ? "status-active" : "status-cancelled"}" style="border:none;cursor:pointer;" data-toggle-prod="${p.id}">
                    ${p.active ? "เปิดขาย" : "ซ่อนอยู่"}
                  </button>
                </td>
                <td>
                  <div class="action-group">
                    <button type="button" class="btn btn-xs btn-outline" data-edit-prod="${p.id}">แก้ไข</button>
                    <button type="button" class="btn btn-xs btn-danger" data-del-prod="${p.id}">ลบ</button>
                  </div>
                </td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById("adm-new-prod").onclick = () => openProductFormModal(null);
    document.getElementById("adm-prod-search").oninput = (e) => {
      state.adminProductSearch = e.target.value;
      renderAdminProducts(body);
      const inp = document.getElementById("adm-prod-search");
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    };
    document.getElementById("adm-prod-cat").onchange = (e) => {
      state.adminProductCat = e.target.value;
      renderAdminProducts(body);
    };

    // Quick inline saves
    body.querySelectorAll("[data-qprice]").forEach((inp) => {
      inp.onchange = () => {
        const p = S.getProducts().find((x) => x.id === inp.dataset.qprice);
        if (p) {
          S.saveProduct({ ...p, price: Number(inp.value) });
          toast(`อัปเดตราคา ${p.name} เป็น ${baht(inp.value)}`, "success");
        }
      };
    });
    body.querySelectorAll("[data-qcmp]").forEach((inp) => {
      inp.onchange = () => {
        const p = S.getProducts().find((x) => x.id === inp.dataset.qcmp);
        if (p) {
          S.saveProduct({ ...p, comparePrice: Number(inp.value) });
          toast(`อัปเดตราคาเดิม ${p.name}`, "info");
        }
      };
    });
    body.querySelectorAll("[data-qstock]").forEach((inp) => {
      inp.onchange = () => {
        const p = S.getProducts().find((x) => x.id === inp.dataset.qstock);
        if (p) {
          S.saveProduct({ ...p, stock: Number(inp.value) });
          toast(`อัปเดตสต็อก ${p.name} เหลือ ${inp.value} ชิ้น`, "success");
          renderAdminProducts(body);
        }
      };
    });
    body.querySelectorAll("[data-toggle-prod]").forEach((b) => {
      b.onclick = () => {
        const p = S.getProducts().find((x) => x.id === b.dataset.toggleProd);
        if (p) {
          S.saveProduct({ ...p, active: !p.active });
          toast(`${p.name}: ${!p.active ? "เปิดขายแล้ว" : "ซ่อนจากหน้าร้านแล้ว"}`, "info");
          renderAdminProducts(body);
        }
      };
    });
    body.querySelectorAll("[data-edit-prod]").forEach((b) => {
      b.onclick = () => openProductFormModal(b.dataset.editProd);
    });
    body.querySelectorAll("[data-del-prod]").forEach((b) => {
      b.onclick = () => {
        const p = S.getProducts().find((x) => x.id === b.dataset.delProd);
        if (p && confirm(`ยืนยันลบสินค้า "${p.name}" ?`)) {
          S.deleteProduct(p.id);
          toast(`ลบสินค้า ${p.name} แล้ว`, "info");
          renderAdminProducts(body);
        }
      };
    });
  }

  function openProductFormModal(productId) {
    const existing = productId ? S.getProducts().find((p) => p.id === productId) : null;
    let customImg = existing?.imageDataUrl || "";
    const specsText = existing?.specs ? existing.specs.map(([k, v]) => `${k}: ${v}`).join("\n") : "";

    const html = `
      <div class="modal-header">
        <h3>${existing ? "แก้ไขสินค้า" : "เพิ่มสินค้าใหม่"}</h3>
        <button type="button" class="icon-close" id="pf-close">✕</button>
      </div>
      <form id="prod-form">
        <div class="form-row">
          <div class="form-group">
            <label>ชื่อสินค้า *</label>
            <input type="text" class="text-input" name="name" value="${esc(existing?.name || "")}" required />
          </div>
          <div class="form-group">
            <label>รหัสสินค้า (SKU)</label>
            <input type="text" class="text-input" name="sku" value="${esc(existing?.sku || "")}" placeholder="VL-NEW-001" />
          </div>
        </div>
        <div class="form-row-3">
          <div class="form-group">
            <label>หมวดหมู่</label>
            <select class="select-input" name="category">
              ${S.CATEGORIES.map((c) => `<option value="${c.id}" ${existing?.category === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label>ราคาขาย (฿) *</label>
            <input type="number" min="0" class="text-input" name="price" value="${existing?.price ?? 100}" required />
          </div>
          <div class="form-group">
            <label>ราคาเดิม/เต็ม (฿)</label>
            <input type="number" min="0" class="text-input" name="comparePrice" value="${existing?.comparePrice ?? 0}" />
          </div>
        </div>
        <div class="form-row-3">
          <div class="form-group">
            <label>จำนวนสต็อก *</label>
            <input type="number" min="0" class="text-input" name="stock" value="${existing?.stock ?? 10}" required />
          </div>
          <div class="form-group">
            <label>รูปแบบภาพสตูดิโอ</label>
            <select class="select-input" name="art">
              ${Art.artOptions.map((o) => `<option value="${o.value}" ${existing?.art === o.value ? "selected" : ""}>${esc(o.label)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label>โทนสีพื้นหลัง</label>
            <select class="select-input" name="palette">
              ${Art.paletteOptions.map((o) => `<option value="${o.value}" ${existing?.palette === o.value ? "selected" : ""}>${esc(o.label)}</option>`).join("")}
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>ไซส์ที่มี (คั่นด้วยจุลภาค เช่น S, M, L, XL)</label>
            <input type="text" class="text-input" name="sizes" value="${esc((existing?.sizes || ["S", "M", "L", "XL"]).join(", "))}" />
          </div>
          <div class="form-group">
            <label>สีหลักของสินค้า</label>
            <input type="text" class="text-input" name="color" value="${esc(existing?.color || "")}" placeholder="เช่น เบอร์กันดี, ดำ, ขาวครีม" />
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>เงื่อนไขการเปลี่ยน/รับประกัน</label>
            <input type="text" class="text-input" name="warranty" value="${esc(existing?.warranty || "เปลี่ยนไซส์ฟรี 7 วัน")}" />
          </div>
          <div class="form-group">
            <label>อัปโหลดรูปสินค้าจริง (ไม่บังคับ)</label>
            <input type="file" accept="image/*" id="pf-img-file" class="text-input" />
          </div>
        </div>
        <div class="form-group">
          <label>รายละเอียดสินค้า</label>
          <textarea class="textarea-input" name="description" rows="2">${esc(existing?.description || "")}</textarea>
        </div>
        <div class="form-group">
          <label>รายละเอียดเนื้อผ้า/การดูแล (บรรทัดละ 1 รายการ รูปแบบ หัวข้อ: รายละเอียด)</label>
          <textarea class="textarea-input" name="specs" rows="3" placeholder="เนื้อผ้า: 100% Cotton&#10;ทรงเสื้อ: Relaxed Fit">${esc(specsText)}</textarea>
        </div>
        <div style="display:flex;gap:18px;margin-bottom:16px;">
          <label class="checkbox-chip"><input type="checkbox" name="featured" ${existing?.featured ? "checked" : ""} /> แนะนำบนหน้าแรก</label>
          <label class="checkbox-chip"><input type="checkbox" name="active" ${existing?.active !== false ? "checked" : ""} /> เปิดขาย</label>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-outline" id="pf-cancel">ยกเลิก</button>
          <button type="submit" class="btn btn-primary">${existing ? "บันทึกการแก้ไข" : "เพิ่มสินค้า"}</button>
        </div>
      </form>
    `;
    openModal(html, true);
    document.getElementById("pf-close").onclick = closeModal;
    document.getElementById("pf-cancel").onclick = closeModal;
    document.getElementById("pf-img-file").onchange = (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => (customImg = String(reader.result || ""));
      reader.readAsDataURL(f);
    };
    document.getElementById("prod-form").onsubmit = (e) => {
      e.preventDefault();
      const f = e.target;
      const specs = f.specs.value
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [k, ...rest] = line.split(":");
          return [k.trim(), rest.join(":").trim() || "-"];
        });
      const res = S.saveProduct({
        id: existing?.id,
        name: f.name.value,
        sku: f.sku.value,
        category: f.category.value,
        price: Number(f.price.value),
        comparePrice: Number(f.comparePrice.value || 0),
        stock: Number(f.stock.value),
        art: f.art.value,
        palette: f.palette.value,
        sizes: f.sizes.value,
        color: f.color.value,
        imageDataUrl: customImg,
        warranty: f.warranty.value,
        description: f.description.value,
        specs,
        featured: f.featured.checked,
        active: f.active.checked
      });
      if (!res.ok) return toast(res.error, "error");
      closeModal();
      toast(existing ? "แก้ไขสินค้าเรียบร้อย" : "เพิ่มสินค้าใหม่เรียบร้อย", "success");
      renderAdmin();
    };
  }

  // --- Admin: Members CRUD ---
  function renderAdminMembers(body) {
    const orders = S.getOrders();
    let users = [...S.getUsers()];
    if (state.adminMemberSearch.trim()) {
      const q = state.adminMemberSearch.trim().toLowerCase();
      users = users.filter((u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (u.phone || "").includes(q));
    }

    body.innerHTML = `
      <div class="admin-header-bar">
        <div>
          <h2>จัดการสมาชิก &amp; บัญชีแอดมิน (${users.length})</h2>
          <small style="color:var(--text-muted);">เพิ่ม แก้ไข ระงับการใช้งาน ลบ และปรับแต้มสมาชิก</small>
        </div>
        <button type="button" class="btn btn-primary" id="adm-new-mem">+ เพิ่มสมาชิกใหม่</button>
      </div>

      <div class="catalog-toolbar">
        <input type="search" class="text-input" id="adm-mem-search" placeholder="ค้นหาชื่อ / อีเมล / เบอร์โทร..." value="${esc(state.adminMemberSearch)}" style="min-width:260px;" />
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr><th>สมาชิก</th><th>เบอร์โทร</th><th>สิทธิ์</th><th>ระดับ / แต้ม</th><th>ยอดซื้อสะสม</th><th>สถานะ</th><th>จัดการ</th></tr>
          </thead>
          <tbody>
            ${users
              .map((u) => {
                const uOrders = orders.filter((o) => o.userId === u.id && o.status !== "cancelled");
                const spent = uOrders.reduce((s, o) => s + o.total, 0);
                return `
                <tr>
                  <td>
                    <div style="display:flex;align-items:center;gap:10px;">
                      <span class="avatar ${u.role === "admin" ? "admin" : ""}">${esc(u.name.charAt(0).toUpperCase())}</span>
                      <div><strong>${esc(u.name)}</strong><div style="font-size:12px;color:var(--text-muted);">${esc(u.email)}</div></div>
                    </div>
                  </td>
                  <td>${esc(u.phone || "-")}</td>
                  <td><span class="status-badge status-${u.role}">${u.role === "admin" ? "แอดมิน" : "สมาชิก"}</span></td>
                  <td><strong>${esc(u.tier)}</strong> • ${u.points} แต้ม</td>
                  <td>${baht(spent)} <small style="color:var(--text-muted);">(${uOrders.length})</small></td>
                  <td><span class="status-badge status-${u.status}">${u.status === "active" ? "ปกติ" : "ระงับ"}</span></td>
                  <td>
                    <div class="action-group">
                      <button type="button" class="btn btn-xs btn-outline" data-edit-mem="${u.id}">แก้ไข</button>
                      <button type="button" class="btn btn-xs btn-danger" data-del-mem="${u.id}">ลบ</button>
                    </div>
                  </td>
                </tr>
              `;
              })
              .join("")}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById("adm-new-mem").onclick = () => openMemberFormModal(null);
    document.getElementById("adm-mem-search").oninput = (e) => {
      state.adminMemberSearch = e.target.value;
      renderAdminMembers(body);
      const inp = document.getElementById("adm-mem-search");
      inp.focus();
      inp.setSelectionRange(inp.value.length, inp.value.length);
    };
    body.querySelectorAll("[data-edit-mem]").forEach((b) => {
      b.onclick = () => openMemberFormModal(b.dataset.editMem);
    });
    body.querySelectorAll("[data-del-mem]").forEach((b) => {
      b.onclick = () => {
        const u = S.getUsers().find((x) => x.id === b.dataset.delMem);
        if (u && confirm(`ยืนยันลบบัญชี "${u.name}" (${u.email}) ?`)) {
          const res = S.deleteMember(u.id);
          if (!res.ok) return toast(res.error, "error");
          toast("ลบบัญชีสมาชิกเรียบร้อย", "info");
          renderAdminMembers(body);
        }
      };
    });
  }

  function openMemberFormModal(userId) {
    const existing = userId ? S.getUsers().find((u) => u.id === userId) : null;
    const html = `
      <div class="modal-header">
        <h3>${existing ? "แก้ไขข้อมูลสมาชิก" : "เพิ่มสมาชิก / แอดมินใหม่"}</h3>
        <button type="button" class="icon-close" id="mf-close">✕</button>
      </div>
      <form id="mem-form">
        <div class="form-row">
          <div class="form-group">
            <label>ชื่อ-นามสกุล *</label>
            <input type="text" class="text-input" name="name" value="${esc(existing?.name || "")}" required />
          </div>
          <div class="form-group">
            <label>เบอร์โทรศัพท์</label>
            <input type="tel" class="text-input" name="phone" value="${esc(existing?.phone || "")}" />
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>อีเมล *</label>
            <input type="email" class="text-input" name="email" value="${esc(existing?.email || "")}" required />
          </div>
          <div class="form-group">
            <label>รหัสผ่าน ${existing ? "(เว้นว่างหากไม่เปลี่ยน)" : "*"}</label>
            <input type="password" class="text-input" name="password" minlength="6" ${existing ? "" : "required"} placeholder="อย่างน้อย 6 ตัวอักษร" />
          </div>
        </div>
        <div class="form-row-3">
          <div class="form-group">
            <label>สิทธิ์การใช้งาน</label>
            <select class="select-input" name="role">
              <option value="member" ${existing?.role === "member" ? "selected" : ""}>สมาชิก (Member)</option>
              <option value="admin" ${existing?.role === "admin" ? "selected" : ""}>แอดมิน (Admin)</option>
            </select>
          </div>
          <div class="form-group">
            <label>แต้มสะสม</label>
            <input type="number" min="0" class="text-input" name="points" value="${existing?.points ?? 0}" />
          </div>
          <div class="form-group">
            <label>สถานะบัญชี</label>
            <select class="select-input" name="status">
              <option value="active" ${existing?.status !== "suspended" ? "selected" : ""}>ปกติ (Active)</option>
              <option value="suspended" ${existing?.status === "suspended" ? "selected" : ""}>ระงับการใช้งาน</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>ที่อยู่</label>
          <textarea class="textarea-input" name="address" rows="2">${esc(existing?.address || "")}</textarea>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-outline" id="mf-cancel">ยกเลิก</button>
          <button type="submit" class="btn btn-primary">${existing ? "บันทึกการแก้ไข" : "เพิ่มบัญชี"}</button>
        </div>
      </form>
    `;
    openModal(html);
    document.getElementById("mf-close").onclick = closeModal;
    document.getElementById("mf-cancel").onclick = closeModal;
    document.getElementById("mem-form").onsubmit = (e) => {
      e.preventDefault();
      const f = e.target;
      const res = S.saveMember({
        id: existing?.id,
        name: f.name.value,
        phone: f.phone.value,
        email: f.email.value,
        password: f.password.value,
        role: f.role.value,
        points: Number(f.points.value),
        status: f.status.value,
        address: f.address.value
      });
      if (!res.ok) return toast(res.error, "error");
      closeModal();
      syncHeader();
      toast(existing ? "แก้ไขบัญชีเรียบร้อย" : "เพิ่มบัญชีใหม่เรียบร้อย", "success");
      renderAdminMembers(document.getElementById("admin-main-body"));
    };
  }

  // --- Admin: Promotions & Coupons CRUD ---
  function renderAdminPromos(body) {
    const promos = S.getPromotions();
    const settings = S.getSettings();

    body.innerHTML = `
      <div class="admin-header-bar">
        <div>
          <h2>จัดการโปรโมชั่น &amp; คูปองส่วนลด (${promos.length})</h2>
          <small style="color:var(--text-muted);">สร้างโค้ดลด %, ลดบาท, ส่งฟรี กำหนดยอดขั้นต่ำ วันหมดอายุ และจำกัดจำนวนสิทธิ์ได้</small>
        </div>
        <button type="button" class="btn btn-primary" id="adm-new-promo">+ สร้างโปรโมชั่นใหม่</button>
      </div>

      <div class="card-panel" style="margin-bottom:18px;">
        <h3 style="margin-bottom:10px;">🔥 ข้อความ Flash Sale หน้าแรก</h3>
        <form id="flash-form" style="display:flex;gap:10px;flex-wrap:wrap;align-items:end;">
          <div class="form-group" style="flex:1;min-width:220px;margin:0;">
            <label>หัวข้อแบนเนอร์ Flash Sale</label>
            <input type="text" class="text-input" name="flashSaleTitle" value="${esc(settings.flashSaleTitle)}" />
          </div>
          <button type="submit" class="btn btn-secondary">บันทึกข้อความ</button>
        </form>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr><th>โค้ด</th><th>ชื่อโปรโมชั่น</th><th>ส่วนลด</th><th>ขั้นต่ำ</th><th>ใช้แล้ว / จำกัด</th><th>หมดเขต</th><th>สถานะ</th><th>จัดการ</th></tr>
          </thead>
          <tbody>
            ${promos
              .map(
                (pr) => `
              <tr>
                <td><span class="coupon-badge" style="margin:0;">${esc(pr.code)}</span></td>
                <td><strong>${esc(pr.title)}</strong>${pr.showOnHome ? `<div style="font-size:11px;color:var(--primary);">แสดงหน้าแรก</div>` : ""}</td>
                <td>${pr.type === "percent" ? `${pr.value}%` : pr.type === "fixed" ? baht(pr.value) : "ส่งฟรี"}${pr.maxDiscount && pr.type === "percent" ? `<div style="font-size:11px;color:var(--text-muted);">สูงสุด ${baht(pr.maxDiscount)}</div>` : ""}</td>
                <td>${baht(pr.minSpend)}</td>
                <td>${pr.usedCount || 0} / ${pr.usageLimit || "∞"}</td>
                <td>${pr.expiryDate ? fmtDate(pr.expiryDate) : "ไม่จำกัด"}</td>
                <td>
                  <button type="button" class="status-badge ${pr.active ? "status-active" : "status-cancelled"}" style="border:none;cursor:pointer;" data-toggle-promo="${pr.id}">
                    ${pr.active ? "เปิดใช้" : "ปิดอยู่"}
                  </button>
                </td>
                <td>
                  <div class="action-group">
                    <button type="button" class="btn btn-xs btn-outline" data-edit-promo="${pr.id}">แก้ไข</button>
                    <button type="button" class="btn btn-xs btn-danger" data-del-promo="${pr.id}">ลบ</button>
                  </div>
                </td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;

    document.getElementById("adm-new-promo").onclick = () => openPromoFormModal(null);
    document.getElementById("flash-form").onsubmit = (e) => {
      e.preventDefault();
      S.updateSettings({ flashSaleTitle: e.target.flashSaleTitle.value });
      toast("อัปเดตข้อความ Flash Sale แล้ว", "success");
    };
    body.querySelectorAll("[data-toggle-promo]").forEach((b) => {
      b.onclick = () => {
        const pr = S.getPromotions().find((x) => x.id === b.dataset.togglePromo);
        if (pr) {
          S.savePromotion({ ...pr, active: !pr.active });
          toast(`${pr.code}: ${!pr.active ? "เปิดใช้งานแล้ว" : "ปิดใช้งานแล้ว"}`, "info");
          renderAdminPromos(body);
        }
      };
    });
    body.querySelectorAll("[data-edit-promo]").forEach((b) => {
      b.onclick = () => openPromoFormModal(b.dataset.editPromo);
    });
    body.querySelectorAll("[data-del-promo]").forEach((b) => {
      b.onclick = () => {
        const pr = S.getPromotions().find((x) => x.id === b.dataset.delPromo);
        if (pr && confirm(`ยืนยันลบโปรโมชั่น "${pr.code}" ?`)) {
          S.deletePromotion(pr.id);
          toast(`ลบโปรโมชั่น ${pr.code} แล้ว`, "info");
          renderAdminPromos(body);
        }
      };
    });
  }

  function openPromoFormModal(promoId) {
    const existing = promoId ? S.getPromotions().find((p) => p.id === promoId) : null;
    const html = `
      <div class="modal-header">
        <h3>${existing ? "แก้ไขโปรโมชั่น" : "สร้างโปรโมชั่น / คูปองใหม่"}</h3>
        <button type="button" class="icon-close" id="prf-close">✕</button>
      </div>
      <form id="promo-form">
        <div class="form-row">
          <div class="form-group">
            <label>รหัสคูปอง * (ภาษาอังกฤษตัวพิมพ์ใหญ่)</label>
            <input type="text" class="text-input" name="code" value="${esc(existing?.code || "")}" placeholder="SAVE15" required style="text-transform:uppercase;" />
          </div>
          <div class="form-group">
            <label>สีการ์ดหน้าแรก</label>
            <select class="select-input" name="theme">
              <option value="blue" ${existing?.theme === "blue" ? "selected" : ""}>น้ำเงินไฟฟ้า</option>
              <option value="amber" ${existing?.theme === "amber" ? "selected" : ""}>ส้ม/ทอง Flash</option>
              <option value="green" ${existing?.theme === "green" ? "selected" : ""}>เขียวส่งฟรี</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label>ชื่อโปรโมชั่น / คำอธิบาย *</label>
          <input type="text" class="text-input" name="title" value="${esc(existing?.title || "")}" placeholder="ลดทันที 15% เมื่อซื้อครบ 1,000 บาท" required />
        </div>
        <div class="form-row-3">
          <div class="form-group">
            <label>ประเภทส่วนลด</label>
            <select class="select-input" name="type">
              <option value="percent" ${existing?.type === "percent" ? "selected" : ""}>ลดเป็นเปอร์เซ็นต์ (%)</option>
              <option value="fixed" ${existing?.type === "fixed" ? "selected" : ""}>ลดเป็นบาท (฿)</option>
              <option value="freeship" ${existing?.type === "freeship" ? "selected" : ""}>ส่งฟรี</option>
            </select>
          </div>
          <div class="form-group">
            <label>มูลค่าส่วนลด (% หรือ ฿)</label>
            <input type="number" min="0" class="text-input" name="value" value="${existing?.value ?? 10}" />
          </div>
          <div class="form-group">
            <label>ลดสูงสุด (฿, 0=ไม่จำกัด)</label>
            <input type="number" min="0" class="text-input" name="maxDiscount" value="${existing?.maxDiscount ?? 500}" />
          </div>
        </div>
        <div class="form-row-3">
          <div class="form-group">
            <label>ยอดขั้นต่ำ (฿)</label>
            <input type="number" min="0" class="text-input" name="minSpend" value="${existing?.minSpend ?? 0}" />
          </div>
          <div class="form-group">
            <label>จำกัดจำนวนสิทธิ์ (0=ไม่จำกัด)</label>
            <input type="number" min="0" class="text-input" name="usageLimit" value="${existing?.usageLimit ?? 100}" />
          </div>
          <div class="form-group">
            <label>วันหมดอายุ</label>
            <input type="date" class="text-input" name="expiryDate" value="${esc(existing?.expiryDate || "")}" />
          </div>
        </div>
        <div style="display:flex;gap:18px;margin-bottom:16px;">
          <label class="checkbox-chip"><input type="checkbox" name="showOnHome" ${existing?.showOnHome !== false ? "checked" : ""} /> แสดงในหน้าแรก</label>
          <label class="checkbox-chip"><input type="checkbox" name="active" ${existing?.active !== false ? "checked" : ""} /> เปิดใช้งาน</label>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:10px;">
          <button type="button" class="btn btn-outline" id="prf-cancel">ยกเลิก</button>
          <button type="submit" class="btn btn-primary">${existing ? "บันทึกการแก้ไข" : "สร้างคูปอง"}</button>
        </div>
      </form>
    `;
    openModal(html);
    document.getElementById("prf-close").onclick = closeModal;
    document.getElementById("prf-cancel").onclick = closeModal;
    document.getElementById("promo-form").onsubmit = (e) => {
      e.preventDefault();
      const f = e.target;
      const res = S.savePromotion({
        id: existing?.id,
        code: f.code.value,
        theme: f.theme.value,
        title: f.title.value,
        type: f.type.value,
        value: Number(f.value.value),
        maxDiscount: Number(f.maxDiscount.value),
        minSpend: Number(f.minSpend.value),
        usageLimit: Number(f.usageLimit.value),
        expiryDate: f.expiryDate.value,
        showOnHome: f.showOnHome.checked,
        active: f.active.checked
      });
      if (!res.ok) return toast(res.error, "error");
      closeModal();
      toast(existing ? "แก้ไขโปรโมชั่นแล้ว" : "สร้างโปรโมชั่นใหม่แล้ว", "success");
      renderAdminPromos(document.getElementById("admin-main-body"));
    };
  }

  // --- Admin: Orders Management ---
  function renderAdminOrders(body) {
    let orders = [...S.getOrders()];
    if (state.adminOrderStatus !== "all") orders = orders.filter((o) => o.status === state.adminOrderStatus);

    body.innerHTML = `
      <div class="admin-header-bar">
        <div>
          <h2>จัดการคำสั่งซื้อทั้งหมด (${orders.length})</h2>
          <small style="color:var(--text-muted);">ตรวจสอบสลิป อัปเดตสถานะจัดส่ง และใส่เลขพัสดุ</small>
        </div>
      </div>

      <div class="catalog-toolbar">
        <div class="filter-pills">
          ${["all", "pending", "paid", "shipped", "delivered", "cancelled"]
            .map(
              (st) => `<button type="button" class="pill ${state.adminOrderStatus === st ? "active" : ""}" data-ordflt="${st}">${st === "all" ? "ทั้งหมด" : STATUS_LABEL[st]}</button>`
            )
            .join("")}
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr><th>รหัส</th><th>ลูกค้า</th><th>ยอดสุทธิ</th><th>ช่องทางจ่าย</th><th>เลขพัสดุ</th><th>สถานะ</th><th>รายละเอียด</th></tr>
          </thead>
          <tbody>
            ${orders
              .map(
                (o) => `
              <tr>
                <td><strong>${esc(o.id)}</strong><div style="font-size:11.5px;color:var(--text-muted);">${fmtDateTime(o.createdAt)}</div></td>
                <td>${esc(o.customerName)}<div style="font-size:11.5px;color:var(--text-muted);">${esc(o.customerPhone)}</div></td>
                <td><strong>${baht(o.total)}</strong>${o.promoCode ? `<div style="font-size:11px;color:var(--success);">โค้ด ${esc(o.promoCode)}</div>` : ""}</td>
                <td>${esc(PAY_LABEL[o.paymentMethod] || o.paymentMethod)}${o.slipDataUrl ? `<div style="font-size:11px;color:var(--primary);">📎 มีสลิปแนบ</div>` : ""}</td>
                <td><input type="text" class="inline-num-input" style="width:120px;" data-trk="${o.id}" value="${esc(o.trackingNo || "")}" placeholder="ใส่เลขพัสดุ" /></td>
                <td>
                  <select class="select-input" style="padding:5px 8px;font-size:12.5px;" data-ostatus="${o.id}">
                    ${Object.entries(STATUS_LABEL)
                      .map(([k, v]) => `<option value="${k}" ${o.status === k ? "selected" : ""}>${v}</option>`)
                      .join("")}
                  </select>
                </td>
                <td><button type="button" class="btn btn-xs btn-outline" data-ordrc="${o.id}">ดู/พิมพ์</button></td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;

    body.querySelectorAll("[data-ordflt]").forEach((b) => {
      b.onclick = () => {
        state.adminOrderStatus = b.dataset.ordflt;
        renderAdminOrders(body);
      };
    });
    body.querySelectorAll("[data-ostatus]").forEach((sel) => {
      sel.onchange = () => {
        const oid = sel.dataset.ostatus;
        const trk = body.querySelector(`[data-trk="${oid}"]`)?.value || "";
        S.updateOrderStatus(oid, sel.value, trk);
        toast(`อัปเดตสถานะ ${oid} → ${STATUS_LABEL[sel.value]}`, "success");
        renderAdminOrders(body);
      };
    });
    body.querySelectorAll("[data-trk]").forEach((inp) => {
      inp.onchange = () => {
        const oid = inp.dataset.trk;
        const o = S.getOrders().find((x) => x.id === oid);
        if (o) {
          S.updateOrderStatus(oid, o.status, inp.value);
          toast(`บันทึกเลขพัสดุ ${oid} แล้ว`, "success");
        }
      };
    });
    body.querySelectorAll("[data-ordrc]").forEach((b) => {
      b.onclick = () => openReceiptModal(b.dataset.ordrc);
    });
  }

  // --- Admin: Store Settings & Backup ---
  function renderAdminSettings(body) {
    const s = S.getSettings();
    body.innerHTML = `
      <div class="admin-header-bar">
        <div>
          <h2>ตั้งค่าร้านค้า &amp; สำรองข้อมูล</h2>
          <small style="color:var(--text-muted);">ปรับข้อความหน้าร้าน บัญชีรับเงิน ค่าจัดส่ง และส่งออกข้อมูล JSON</small>
        </div>
      </div>

      <div class="card-panel">
        <form id="settings-form">
          <div class="form-row">
            <div class="form-group">
              <label>ชื่อร้านค้า</label>
              <input type="text" class="text-input" name="storeName" value="${esc(s.storeName)}" required />
            </div>
            <div class="form-group">
              <label>คำบรรยายใต้ชื่อร้าน</label>
              <input type="text" class="text-input" name="storeSub" value="${esc(s.storeSub)}" />
            </div>
          </div>
          <div class="form-group">
            <label>แถบประกาศด้านบนสุด (Announcement Bar)</label>
            <input type="text" class="text-input" name="announcement" value="${esc(s.announcement)}" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>หมายเลขพร้อมเพย์ (PromptPay)</label>
              <input type="text" class="text-input" name="promptPayId" value="${esc(s.promptPayId)}" />
            </div>
            <div class="form-group">
              <label>ชื่อบัญชีพร้อมเพย์</label>
              <input type="text" class="text-input" name="promptPayName" value="${esc(s.promptPayName)}" />
            </div>
          </div>
          <div class="form-row-3">
            <div class="form-group">
              <label>ชื่อธนาคาร</label>
              <input type="text" class="text-input" name="bankName" value="${esc(s.bankName)}" />
            </div>
            <div class="form-group">
              <label>เลขที่บัญชี</label>
              <input type="text" class="text-input" name="bankAccount" value="${esc(s.bankAccount)}" />
            </div>
            <div class="form-group">
              <label>ชื่อบัญชีธนาคาร</label>
              <input type="text" class="text-input" name="bankAccountName" value="${esc(s.bankAccountName)}" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>ค่าจัดส่งมาตรฐาน (฿)</label>
              <input type="number" min="0" class="text-input" name="defaultShippingFee" value="${s.defaultShippingFee}" />
            </div>
            <div class="form-group">
              <label>ยอดซื้อขั้นต่ำส่งฟรี (฿)</label>
              <input type="number" min="0" class="text-input" name="freeShippingMin" value="${s.freeShippingMin}" />
            </div>
          </div>
          <button type="submit" class="btn btn-primary">บันทึกการตั้งค่า</button>
        </form>
      </div>

      <div class="card-panel">
        <h3>สำรองและกู้คืนข้อมูล (Backup / Restore)</h3>
        <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:12px;">
          <button type="button" class="btn btn-outline" id="btn-export-json">⬇️ ดาวน์โหลดข้อมูลสำรอง (JSON)</button>
          <label class="btn btn-secondary" style="cursor:pointer;">
            ⬆️ นำเข้าไฟล์ JSON
            <input type="file" accept=".json,application/json" id="input-import-json" class="hidden" />
          </label>
          <button type="button" class="btn btn-danger" id="btn-reset-demo">🔄 รีเซ็ตเป็นข้อมูลเริ่มต้น</button>
        </div>
      </div>
    `;

    document.getElementById("settings-form").onsubmit = (e) => {
      e.preventDefault();
      const f = e.target;
      S.updateSettings({
        storeName: f.storeName.value,
        storeSub: f.storeSub.value,
        announcement: f.announcement.value,
        promptPayId: f.promptPayId.value,
        promptPayName: f.promptPayName.value,
        bankName: f.bankName.value,
        bankAccount: f.bankAccount.value,
        bankAccountName: f.bankAccountName.value,
        defaultShippingFee: Number(f.defaultShippingFee.value),
        freeShippingMin: Number(f.freeShippingMin.value)
      });
      syncHeader();
      toast("บันทึกการตั้งค่าร้านค้าแล้ว", "success");
    };

    document.getElementById("btn-export-json").onclick = () => {
      const blob = new Blob([S.exportJSON()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `velvetline-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast("ดาวน์โหลดไฟล์สำรองแล้ว", "success");
    };

    document.getElementById("input-import-json").onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = S.importJSON(String(reader.result || ""));
        if (!res.ok) return toast(res.error, "error");
        syncHeader();
        toast("นำเข้าข้อมูลเรียบร้อย!", "success");
        renderAdmin();
      };
      reader.readAsText(file);
    };

    document.getElementById("btn-reset-demo").onclick = () => {
      if (confirm("ยืนยันรีเซ็ตสินค้า สมาชิก โปรโมชั่น และคำสั่งซื้อทั้งหมดกลับเป็นข้อมูลตัวอย่างเริ่มต้น?")) {
        S.resetAllData();
        syncHeader();
        toast("รีเซ็ตข้อมูลเริ่มต้นแล้ว", "info");
        renderAdmin();
      }
    };
  }

  // --- Admin: Audit Log ---
  function renderAdminLogs(body) {
    const logs = S.getAuditLogs();
    body.innerHTML = `
      <div class="admin-header-bar">
        <div>
          <h2>ประวัติการทำงานระบบ (Audit Log)</h2>
          <small style="color:var(--text-muted);">ติดตามการเพิ่ม/แก้ไข/ลบสินค้า สมาชิก โปรโมชั่น และคำสั่งซื้อ</small>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>เวลา</th><th>ผู้ดำเนินการ</th><th>รายละเอียด</th></tr></thead>
          <tbody>
            ${logs
              .map(
                (l) => `
              <tr>
                <td style="white-space:nowrap;">${fmtDateTime(l.createdAt)}</td>
                <td><strong>${esc(l.actor)}</strong></td>
                <td>${esc(l.action)}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  // ===== Main Router Render =====
  function render() {
    state.route = parseHash();
    syncHeader();
    window.scrollTo({ top: 0, behavior: "instant" });
    if (state.route === "checkout") renderCheckout();
    else if (state.route === "account") renderAccount();
    else if (state.route === "admin") renderAdmin();
    else renderHome();
  }

  // ===== Global Event Wiring =====
  function init() {
    S.setTheme(S.getTheme());

    document.getElementById("theme-toggle").onclick = () => {
      const next = S.getTheme() === "dark" ? "light" : "dark";
      S.setTheme(next);
      toast(next === "dark" ? "เปิดโหมดมืด" : "เปิดโหมดสว่าง", "info");
    };

    document.getElementById("cart-open-btn").onclick = openCart;
    document.getElementById("cart-close-btn").onclick = closeCart;
    document.getElementById("cart-backdrop").onclick = closeCart;
    document.getElementById("modal-backdrop").onclick = closeModal;

    document.getElementById("announcement-cta").onclick = () => {
      navigate("home");
      setTimeout(() => document.getElementById("promos-section")?.scrollIntoView({ behavior: "smooth" }), 60);
    };

    document.getElementById("wishlist-nav-btn").onclick = () => {
      if (!S.getCurrentUser()) return openAuthModal("login", "เข้าสู่ระบบเพื่อดูรายการที่ชอบ");
      state.accountTab = "wishlist";
      navigate("account");
      render();
    };

    // Quick Demo buttons in footer
    document.getElementById("quick-demo-member").onclick = () => {
      const res = S.login("pim@email.com", "123456");
      if (res.ok) onAuthSuccess(res.user, "ล็อกอินบัญชีสมาชิกทดลองแล้ว");
    };
    document.getElementById("quick-demo-admin").onclick = () => {
      const res = S.login("admin@velvetline.th", "admin1234");
      if (res.ok) {
        syncHeader();
        toast("ล็อกอินแอดมินสำเร็จ!", "success");
        navigate("admin");
      }
    };

    // Footer links
    document.querySelectorAll("[data-nav]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const target = a.dataset.nav;
        if (target === "wishlist") {
          state.accountTab = "wishlist";
          navigate("account");
        } else if (target === "promos") {
          navigate("home");
          setTimeout(() => document.getElementById("promos-section")?.scrollIntoView({ behavior: "smooth" }), 80);
        } else if (target === "catalog") {
          navigate("home");
          setTimeout(() => document.getElementById("catalog-section")?.scrollIntoView({ behavior: "smooth" }), 80);
        } else {
          navigate(target);
        }
      });
    });

    // Global Live Search
    const searchInput = document.getElementById("global-search");
    const searchDD = document.getElementById("search-dropdown");
    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim().toLowerCase();
      state.searchQuery = searchInput.value;
      if (!q) {
        searchDD.classList.add("hidden");
        if (state.route === "home") renderHome();
        return;
      }
      const hits = S.getProducts()
        .filter((p) => p.active && (p.name.toLowerCase().includes(q) || (p.sku || "").toLowerCase().includes(q)))
        .slice(0, 6);
      if (hits.length === 0) {
        searchDD.innerHTML = `<div style="padding:14px;text-align:center;color:var(--text-muted);font-size:13px;">ไม่พบสินค้า "${esc(q)}"</div>`;
      } else {
        searchDD.innerHTML = hits
          .map(
            (p) => `
          <div class="search-item" data-shit="${p.id}">
            <div class="search-item-thumb">${Art.renderProductSVG(p)}</div>
            <div class="search-item-info">
              <strong>${esc(p.name)}</strong>
              <small>${esc(catName(p.category))} • เหลือ ${p.stock} ชิ้น</small>
            </div>
            <strong style="color:var(--primary);font-size:13.5px;">${baht(p.price)}</strong>
          </div>
        `
          )
          .join("");
        searchDD.querySelectorAll("[data-shit]").forEach((el) => {
          el.onclick = () => {
            searchDD.classList.add("hidden");
            openProductDetail(el.dataset.shit);
          };
        });
      }
      searchDD.classList.remove("hidden");
      if (state.route === "home") renderHome();
    });

    // Close dropdowns on outside click
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-wrapper")) searchDD.classList.add("hidden");
      if (!e.target.closest("#auth-area")) document.getElementById("user-menu-dropdown")?.classList.add("hidden");
    });

    // ESC closes modals/drawers
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeModal();
        closeCart();
      }
    });

    window.addEventListener("hashchange", render);
    render();
  }

  init();
})();
