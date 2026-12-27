(() => {
  const DATA = window.GWM_DATA;
  if (!DATA) return;

  const ROOT = document.body.dataset.root || "./";
  const url = (p) => ROOT + String(p).replace(/^\/+/, "");

  let lang = localStorage.getItem("gwm_sy_lang") || "ar";
  if (lang !== "ar" && lang !== "en") lang = "ar";

  const t = (key) => (DATA.i18n[lang] && DATA.i18n[lang][key]) || key;
  const fmtUSD = (n) => "$" + Math.round(n).toLocaleString("en-US");
  const wrapNums = (str) => String(str).replace(/(\d+(?:\.\d+)?(?:[TL%])?)/g, '<span class="num ltr">$1</span>');

  /* Conversion tracking hook ready for GWM Syria Meta Pixel #1040361778589508 & GA4 G-Q18N2252T9 */
  function fireConversion(eventName, payload) {
    if (typeof window.fbq === "function") {
      window.fbq("track", eventName, {
        content_name: payload.vehicle || "GWM Syria Inquiry",
        content_category: payload.category || "Automotive",
        value: payload.value || 0,
        currency: "USD"
      });
    }
    if (typeof window.gtag === "function") {
      window.gtag("event", "generate_lead", {
        event_category: "whatsapp_conversion",
        event_label: payload.vehicle || "GWM Syria",
        value: payload.value || 0
      });
    }
    window.__GWM_LAST_CONVERSION = { eventName, pixelId: DATA.brand.pixelId, ga4Id: DATA.brand.ga4Id, ...payload };
  }

  function buildWhatsAppLink(lines) {
    const msg = lines.filter(Boolean).join("\n");
    return `https://wa.me/${DATA.brand.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  }

  function openVehicleWhatsApp({ vehicle, color, trim, branch, calcSummary }) {
    const vName = typeof vehicle === "string" ? vehicle : (lang === "ar" ? vehicle.nameAr : vehicle.nameEn);
    fireConversion("Lead", { vehicle: vName, category: vehicle.cat || "Automotive" });
    const lines = lang === "ar"
      ? [
          "مرحباً فريق GWM سوريا (غسان عبود للسيارات)، أرغب بحجز تجربة قيادة وطلب عرض سعر رسمي:",
          `- الطراز: ${vName}`,
          color ? `- اللون الخارجي: ${color}` : null,
          trim ? `- الفئة: ${trim}` : null,
          branch ? `- المعرض: ${branch}` : null,
          calcSummary ? `- ملخص حاسبة المرابحة: ${calcSummary}` : null,
          "(ملاحظة: طلب تجريبي مرسل من النسخة التفاعلية المقترحة لموقع GWM سوريا)"
        ]
      : [
          "Hello GWM Syria (Ghassan Aboud Automotive), I would like to book a test drive and request an official quote:",
          `- Model: ${vName}`,
          color ? `- Exterior Color: ${color}` : null,
          trim ? `- Trim: ${trim}` : null,
          branch ? `- Showroom: ${branch}` : null,
          calcSummary ? `- Murabaha Estimate: ${calcSummary}` : null,
          "(Note: Demo inquiry sent from the interactive redesign preview for GWM Syria)"
        ];
    window.open(buildWhatsAppLink(lines), "_blank", "noopener");
  }

  function computeMurabaha(price, downPct, months, annualRatePct) {
    const downPayment = Math.round(price * (downPct / 100));
    const principal = Math.max(0, price - downPayment);
    const years = months / 12;
    const totalProfit = Math.round(principal * (annualRatePct / 100) * years);
    const totalFinanced = principal + totalProfit;
    const monthly = Math.round(totalFinanced / months);
    return { downPayment, principal, totalFinanced, monthly };
  }

  function renderVehicleCard(v, compareSelected = []) {
    const name = lang === "ar" ? v.nameAr : v.nameEn;
    const tagline = lang === "ar" ? v.taglineAr : v.taglineEn;
    const promo = lang === "ar" ? v.promoLabelAr : v.promoLabelEn;
    const isPromoCrimson = v.promoRate === 0 || v.slug === "haval-jolion";
    const inCmp = compareSelected.includes(v.slug);
    return `
      <article class="vehicle-card">
        <a href="${url(`models/${v.slug}/`)}" class="v-stage">
          <div class="v-badges">
            <span class="v-brand-tag">${v.brand}</span>
            ${promo ? `<span class="v-promo-tag ${isPromoCrimson ? "crimson" : "bronze"}">${wrapNums(promo)}</span>` : ""}
          </div>
          <img src="${url(v.colors[0].img)}" alt="${name}" loading="lazy" width="380" height="220">
        </a>
        <div class="v-body">
          <div class="v-meta-row">
            <span class="v-code">${v.nameEn}</span>
            <div class="v-swatches" aria-hidden="true">
              ${v.colors.slice(0, 5).map((c) => `<span class="v-dot" style="background:${c.hex}" title="${lang === "ar" ? c.ar : c.en}"></span>`).join("")}
            </div>
          </div>
          <h3 class="v-title"><a href="${url(`models/${v.slug}/`)}">${name}</a></h3>
          <p class="v-tagline">${tagline}</p>
          <div class="v-specs-bar">
            <div>
              <span class="v-spec-val num">${v.hp}</span>
              <span class="v-spec-lbl">${t("card.hp")}</span>
            </div>
            <div>
              <span class="v-spec-val num">${v.torque}</span>
              <span class="v-spec-lbl">${t("card.nm")}</span>
            </div>
            <div>
              <span class="v-spec-val"><span class="num">${v.seats}</span> ${t("card.seats")}</span>
              <span class="v-spec-lbl">${v.drive === "4wd" ? (lang === "ar" ? "دفع رباعي" : "4WD / 4x4") : (lang === "ar" ? "دفع ثنائي" : "2WD")}</span>
            </div>
          </div>
          <div class="v-actions">
            <a href="${url(`models/${v.slug}/`)}" class="btn btn-dark btn-sm btn-detail">${t("card.details")}</a>
            <button type="button" class="btn btn-outline btn-sm" data-cmp-pick="${v.slug}">${inCmp ? t("card.comparing") : t("card.compare")}</button>
            <button type="button" class="btn btn-wa btn-sm" data-quick-wa="${v.slug}">${t("card.wa")}</button>
          </div>
        </div>
      </article>
    `;
  }

  function applyStaticI18n() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    const langBtn = document.getElementById("langToggle");
    if (langBtn) langBtn.textContent = lang === "ar" ? "English" : "العربية";

    document.querySelectorAll(".brand-ga-img").forEach((img) => {
      img.src = url(lang === "ar" ? "assets/ga-mark-ar.webp" : "assets/ga-mark-en.webp");
      img.alt = lang === "ar" ? "غسان عبود للسيارات سوريا" : "Ghassan Aboud Automotive";
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (DATA.i18n[lang][k]) el.textContent = DATA.i18n[lang][k];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const k = el.getAttribute("data-i18n-placeholder");
      if (DATA.i18n[lang][k]) el.setAttribute("placeholder", DATA.i18n[lang][k]);
    });
  }

  /* ================= HEADER SCROLL TRANSITION (HOME OVERLAY -> SOLID #0B0D10) ================= */
  const siteHeader = document.getElementById("siteHeader");
  if (siteHeader && document.body.classList.contains("is-home")) {
    const syncHeaderScroll = () => {
      siteHeader.classList.toggle("is-scrolled", window.scrollY > 36);
    };
    window.addEventListener("scroll", syncHeaderScroll, { passive: true });
    syncHeaderScroll();
  }

  /* ================= HOME PAGE ================= */
  let activeSlide = 0;
  let activeHomeCat = "suv";
  function initHome() {
    const heroTitle = document.getElementById("heroTitle");
    if (!heroTitle) return;

    const renderSlide = (idx, immediate = false) => {
      activeSlide = (idx + DATA.heroSlides.length) % DATA.heroSlides.length;
      const s = DATA.heroSlides[activeSlide];
      const img = document.getElementById("heroBgImg");
      const nextSrc = url(s.img);
      if (immediate) {
        img.src = nextSrc;
        img.alt = lang === "ar" ? s.titleAr : s.titleEn;
        img.style.opacity = "1";
      } else {
        img.style.opacity = "0.28";
        setTimeout(() => {
          img.src = nextSrc;
          img.alt = lang === "ar" ? s.titleAr : s.titleEn;
          img.style.opacity = "1";
        }, 110);
      }

      document.getElementById("heroBadge").textContent = lang === "ar" ? s.badgeAr : s.badgeEn;
      heroTitle.textContent = lang === "ar" ? s.titleAr : s.titleEn;
      document.getElementById("heroSub").textContent = lang === "ar" ? s.subAr : s.subEn;
      document.getElementById("heroExploreLink").href = url(`models/${s.slug}/`);
      document.getElementById("heroSpecs").innerHTML = s.specs.map((sp) => `
        <div class="hero-spec-cell">
          <span class="hero-spec-k">${lang === "ar" ? sp.kAr : sp.kEn}</span>
          <span class="hero-spec-v">${wrapNums(lang === "ar" ? sp.vAr : sp.vEn)}</span>
        </div>
      `).join("");

      const counterEl = document.getElementById("heroCounter");
      if (counterEl) {
        counterEl.textContent = `${String(activeSlide + 1).padStart(2, "0")} / ${String(DATA.heroSlides.length).padStart(2, "0")}`;
      }

      const tabsEl = document.getElementById("heroTabs");
      tabsEl.innerHTML = DATA.heroSlides.map((sl, i) => `
        <button type="button" class="hero-tab ${i === activeSlide ? "active" : ""}" data-slide="${i}">
          ${lang === "ar" ? sl.tabAr : sl.tabEn}
        </button>
      `).join("");
      tabsEl.querySelectorAll("[data-slide]").forEach((b) => {
        b.addEventListener("click", () => renderSlide(Number(b.dataset.slide), false));
      });
    };

    const renderLineup = () => {
      const tabWrap = document.getElementById("homeCatTabs");
      const grid = document.getElementById("homeVehicleGrid");
      if (!tabWrap || !grid) return;

      tabWrap.innerHTML = DATA.categories.map((c) => {
        const count = DATA.vehicles.filter((v) => v.cat === c.id).length;
        return `
          <button type="button" class="cat-tab ${c.id === activeHomeCat ? "active" : ""}" data-cat="${c.id}">
            <span>${lang === "ar" ? c.nameAr : c.nameEn}</span>
            <span class="tab-count num">${String(count).padStart(2, "0")}</span>
          </button>
        `;
      }).join("");
      tabWrap.querySelectorAll("[data-cat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeHomeCat = btn.dataset.cat;
          renderLineup();
        });
      });

      const list = DATA.vehicles.filter((v) => v.cat === activeHomeCat);
      grid.innerHTML = list.map((v) => renderVehicleCard(v)).join("");
    };

    // Home interactive Murabaha calculator
    let calcSlug = "haval-jolion";
    let calcPrice = 22000;
    let calcDown = 30;
    let calcMonths = 48;
    let calcRate = 5;

    const modelSel = document.getElementById("homeCalcModel");
    const priceInput = document.getElementById("homeCalcPrice");
    const downInput = document.getElementById("homeCalcDown");
    const termInput = document.getElementById("homeCalcTerm");
    const rateWrap = document.getElementById("homeCalcRates");

    const syncCalc = () => {
      const v = DATA.vehicles.find((x) => x.slug === calcSlug) || DATA.vehicles[0];
      const res = computeMurabaha(calcPrice, calcDown, calcMonths, calcRate);
      document.getElementById("homeCalcPriceVal").textContent = fmtUSD(calcPrice);
      document.getElementById("homeCalcDownVal").textContent = `${calcDown}%`;
      document.getElementById("homeCalcTermVal").innerHTML = `<span class="num">${calcMonths}</span> ${t("pdp.months")}`;
      document.getElementById("homeCalcImg").src = url(v.colors[0].img);
      document.getElementById("homeCalcImg").alt = lang === "ar" ? v.nameAr : v.nameEn;
      document.getElementById("homeCalcCarName").textContent = lang === "ar" ? v.nameAr : v.nameEn;
      document.getElementById("homeCalcCarSpec").innerHTML = `<span class="num">${v.hp}</span> ${t("card.hp")} | <span class="num">${v.torque}</span> ${t("card.nm")} | ${lang === "ar" ? v.driveAr : v.driveEn}`;
      document.getElementById("homeCalcResDown").textContent = fmtUSD(res.downPayment);
      document.getElementById("homeCalcResFin").textContent = fmtUSD(res.totalFinanced);
      document.getElementById("homeCalcResMonthly").textContent = fmtUSD(res.monthly);
      document.getElementById("homeCalcDetailLink").href = url(`models/${v.slug}/`);
      rateWrap.querySelectorAll("[data-rate]").forEach((b) => {
        const rateNum = Number(b.dataset.rate);
        b.innerHTML = lang === "ar"
          ? `مرابحة <span class="num">${rateNum}%</span>`
          : `<span class="num">${rateNum}%</span> Murabaha`;
        b.classList.toggle("active", rateNum === calcRate);
      });
    };

    const populateCalcSelect = () => {
      modelSel.innerHTML = DATA.vehicles.map((v) => `
        <option value="${v.slug}" ${v.slug === calcSlug ? "selected" : ""}>
          ${lang === "ar" ? `${v.nameAr} (${v.promoLabelAr})` : `${v.nameEn} (${v.promoLabelEn})`}
        </option>
      `).join("");
    };

    modelSel.addEventListener("change", () => {
      calcSlug = modelSel.value;
      const v = DATA.vehicles.find((x) => x.slug === calcSlug);
      if (v) {
        calcPrice = v.defaultCalcPrice;
        calcRate = v.promoRate === 0 ? 0 : 5;
        priceInput.value = calcPrice;
      }
      syncCalc();
    });
    priceInput.addEventListener("input", () => { calcPrice = Number(priceInput.value); syncCalc(); });
    downInput.addEventListener("input", () => { calcDown = Number(downInput.value); syncCalc(); });
    termInput.addEventListener("input", () => { calcMonths = Number(termInput.value); syncCalc(); });
    rateWrap.querySelectorAll("[data-rate]").forEach((b) => {
      b.addEventListener("click", () => { calcRate = Number(b.dataset.rate); syncCalc(); });
    });

    document.getElementById("homeCalcWaBtn").addEventListener("click", () => {
      const v = DATA.vehicles.find((x) => x.slug === calcSlug) || DATA.vehicles[0];
      const res = computeMurabaha(calcPrice, calcDown, calcMonths, calcRate);
      const summary = lang === "ar"
        ? `مرابحة ${calcRate}% | قيمة تقديرية ${fmtUSD(calcPrice)} | دفعة أولى ${calcDown}% (${fmtUSD(res.downPayment)}) | ${calcMonths} شهر | قسط تقديري ${fmtUSD(res.monthly)}/شهرياً`
        : `${calcRate}% Murabaha | Est. Value ${fmtUSD(calcPrice)} | Down ${calcDown}% (${fmtUSD(res.downPayment)}) | ${calcMonths} mo | Est. ${fmtUSD(res.monthly)}/mo`;
      openVehicleWhatsApp({ vehicle: v, branch: t("pdp.branchDam"), calcSummary: summary });
    });

    document.getElementById("heroPrev").addEventListener("click", () => renderSlide(activeSlide - 1, false));
    document.getElementById("heroNext").addEventListener("click", () => renderSlide(activeSlide + 1, false));
    document.getElementById("heroWaCta").addEventListener("click", () => {
      const s = DATA.heroSlides[activeSlide];
      const v = DATA.vehicles.find((x) => x.slug === s.slug) || DATA.vehicles[0];
      openVehicleWhatsApp({ vehicle: v, branch: t("pdp.branchDam") });
    });

    window._rerenderPage = () => {
      renderSlide(activeSlide, true);
      renderLineup();
      populateCalcSelect();
      syncCalc();
    };
    window._rerenderPage();
  }

  /* ================= MODELS & COMPARISON PAGE (/models/) ================= */
  function initModelsPage() {
    const grid = document.getElementById("modelsGrid");
    if (!grid) return;

    const params = new URLSearchParams(window.location.search);
    let activeCat = params.get("category") || "all";
    let activeFuel = "all";
    let activeDrive = "all";
    let searchQ = "";
    const cmpParam = (params.get("compare") || "").split(",").filter(Boolean);
    let carA = DATA.vehicles.some((v) => v.slug === cmpParam[0]) ? cmpParam[0] : "tank-300";
    let carB = DATA.vehicles.some((v) => v.slug === cmpParam[1]) ? cmpParam[1] : "tank-500";

    const selA = document.getElementById("cmpSelectA");
    const selB = document.getElementById("cmpSelectB");
    const fuelSel = document.getElementById("filterFuel");
    const driveSel = document.getElementById("filterDrive");
    const searchInput = document.getElementById("filterSearch");
    const countEl = document.getElementById("modelsCount");
    const emptyEl = document.getElementById("modelsEmpty");

    const renderComparison = () => {
      const opts = (selected) => DATA.vehicles.map((v) => `
        <option value="${v.slug}" ${v.slug === selected ? "selected" : ""}>${lang === "ar" ? v.nameAr : v.nameEn} (${v.hp} ${t("card.hp")})</option>
      `).join("");
      selA.innerHTML = opts(carA);
      selB.innerHTML = opts(carB);

      const a = DATA.vehicles.find((v) => v.slug === carA) || DATA.vehicles[0];
      const b = DATA.vehicles.find((v) => v.slug === carB) || DATA.vehicles[1];
      const nameA = lang === "ar" ? a.nameAr : a.nameEn;
      const nameB = lang === "ar" ? b.nameAr : b.nameEn;

      document.getElementById("compareTableBody").innerHTML = `
        <tr>
          <th></th>
          <td class="compare-car-head">
            <img src="${url(a.colors[0].img)}" alt="${nameA}">
            <strong><a href="${url(`models/${a.slug}/`)}">${nameA}</a></strong>
          </td>
          <td class="compare-car-head">
            <img src="${url(b.colors[0].img)}" alt="${nameB}">
            <strong><a href="${url(`models/${b.slug}/`)}">${nameB}</a></strong>
          </td>
        </tr>
        <tr>
          <th>${t("cmp.specBrand")}</th>
          <td class="tech-title">${a.brand}</td>
          <td class="tech-title">${b.brand}</td>
        </tr>
        <tr>
          <th>${t("cmp.specOffer")}</th>
          <td>${wrapNums(lang === "ar" ? a.promoLabelAr : a.promoLabelEn)}</td>
          <td>${wrapNums(lang === "ar" ? b.promoLabelAr : b.promoLabelEn)}</td>
        </tr>
        <tr>
          <th>${t("cmp.specEngine")}</th>
          <td>${lang === "ar" ? a.engineAr : a.engineEn}</td>
          <td>${lang === "ar" ? b.engineAr : b.engineEn}</td>
        </tr>
        <tr>
          <th>${t("cmp.specPower")}</th>
          <td class="${a.hp > b.hp ? "compare-win" : ""}"><span class="num">${a.hp}</span> ${t("card.hp")}</td>
          <td class="${b.hp > a.hp ? "compare-win" : ""}"><span class="num">${b.hp}</span> ${t("card.hp")}</td>
        </tr>
        <tr>
          <th>${t("cmp.specTorque")}</th>
          <td class="${a.torque > b.torque ? "compare-win" : ""}"><span class="num">${a.torque}</span> ${t("card.nm")}</td>
          <td class="${b.torque > a.torque ? "compare-win" : ""}"><span class="num">${b.torque}</span> ${t("card.nm")}</td>
        </tr>
        <tr>
          <th>${t("cmp.specTrans")}</th>
          <td>${lang === "ar" ? a.transAr : a.transEn}</td>
          <td>${lang === "ar" ? b.transAr : b.transEn}</td>
        </tr>
        <tr>
          <th>${t("cmp.specDrive")}</th>
          <td>${lang === "ar" ? a.driveAr : a.driveEn}</td>
          <td>${lang === "ar" ? b.driveAr : b.driveEn}</td>
        </tr>
        <tr>
          <th>${t("cmp.specSeats")}</th>
          <td class="${a.seats > b.seats ? "compare-win" : ""}"><span class="num">${a.seats}</span> ${t("card.seats")}</td>
          <td class="${b.seats > a.seats ? "compare-win" : ""}"><span class="num">${b.seats}</span> ${t("card.seats")}</td>
        </tr>
        <tr>
          <th>${t("cmp.specFuel")}</th>
          <td>${lang === "ar" ? a.fuelAr : a.fuelEn}</td>
          <td>${lang === "ar" ? b.fuelAr : b.fuelEn}</td>
        </tr>
        <tr>
          <th>${t("cmp.specAction")}</th>
          <td>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <a href="${url(`models/${a.slug}/`)}" class="btn btn-dark btn-xs">${t("card.details")}</a>
              <button type="button" class="btn btn-wa btn-xs" data-quick-wa="${a.slug}">${t("card.wa")}</button>
            </div>
          </td>
          <td>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <a href="${url(`models/${b.slug}/`)}" class="btn btn-dark btn-xs">${t("card.details")}</a>
              <button type="button" class="btn btn-wa btn-xs" data-quick-wa="${b.slug}">${t("card.wa")}</button>
            </div>
          </td>
        </tr>
      `;
    };

    const renderGrid = () => {
      const pillsWrap = document.getElementById("modelsCatPills");
      const items = [
        { id: "all", label: t("models.catAll") },
        ...DATA.categories.map((c) => ({
          id: c.id,
          label: `${lang === "ar" ? c.nameAr : c.nameEn} (${DATA.vehicles.filter((v) => v.cat === c.id).length})`
        }))
      ];
      pillsWrap.innerHTML = items.map((it) => `
        <button type="button" class="filter-pill ${it.id === activeCat ? "active" : ""}" data-cat-filter="${it.id}">${it.label}</button>
      `).join("");
      pillsWrap.querySelectorAll("[data-cat-filter]").forEach((btn) => {
        btn.addEventListener("click", () => { activeCat = btn.dataset.catFilter; renderGrid(); });
      });

      const q = searchQ.trim().toLowerCase();
      const list = DATA.vehicles.filter((v) => {
        if (activeCat !== "all" && v.cat !== activeCat) return false;
        if (activeFuel !== "all" && v.fuel !== activeFuel) return false;
        if (activeDrive !== "all" && v.drive !== activeDrive) return false;
        if (q && !`${v.nameAr} ${v.nameEn} ${v.brand} ${v.taglineAr} ${v.taglineEn}`.toLowerCase().includes(q)) return false;
        return true;
      });

      countEl.innerHTML = lang === "ar"
        ? `عرض <span class="num">${list.length}</span> من أصل <span class="num">${DATA.vehicles.length}</span> طرازاً متوفراً في سوريا`
        : `Showing <span class="num">${list.length}</span> of <span class="num">${DATA.vehicles.length}</span> official GWM Syria models`;

      if (!list.length) {
        grid.innerHTML = "";
        emptyEl.hidden = false;
        return;
      }
      emptyEl.hidden = true;
      grid.innerHTML = list.map((v) => renderVehicleCard(v, [carA, carB])).join("");
    };

    selA.addEventListener("change", () => { carA = selA.value; renderComparison(); renderGrid(); });
    selB.addEventListener("change", () => { carB = selB.value; renderComparison(); renderGrid(); });
    fuelSel.addEventListener("change", () => { activeFuel = fuelSel.value; renderGrid(); });
    driveSel.addEventListener("change", () => { activeDrive = driveSel.value; renderGrid(); });
    searchInput.addEventListener("input", () => { searchQ = searchInput.value; renderGrid(); });
    document.getElementById("modelsResetBtn").addEventListener("click", () => {
      activeCat = "all"; activeFuel = "all"; activeDrive = "all"; searchQ = "";
      fuelSel.value = "all"; driveSel.value = "all"; searchInput.value = "";
      renderGrid();
    });

    document.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cmp-pick]");
      if (!btn) return;
      const slug = btn.dataset.cmpPick;
      if (slug !== carA && slug !== carB) {
        carB = slug;
        renderComparison();
        renderGrid();
      }
      document.getElementById("compareSection").scrollIntoView({ behavior: "smooth" });
    });

    window._rerenderPage = () => {
      renderComparison();
      renderGrid();
    };
    window._rerenderPage();

    if (window.location.hash === "#compareSection") {
      requestAnimationFrame(() => {
        const el = document.getElementById("compareSection");
        if (el) el.scrollIntoView({ behavior: "instant" });
      });
    }
  }

  /* ================= VEHICLE DETAIL PAGE (/models/[slug]/) ================= */
  function initVehicleDetail() {
    const root = document.getElementById("pdpRoot");
    if (!root) return;
    const slug = root.dataset.slug;
    const v = DATA.vehicles.find((x) => x.slug === slug);
    if (!v) return;

    let selectedColorIdx = 0;
    let selectedTrimIdx = 0;
    let selectedGalleryIdx = 0;
    let selectedBranch = "damascus";
    let calcPrice = v.defaultCalcPrice;
    let calcDown = 30;
    let calcMonths = 48;
    let calcRate = v.promoRate === 0 ? 0 : 5;

    const render = () => {
      const name = lang === "ar" ? v.nameAr : v.nameEn;
      const tagline = lang === "ar" ? v.taglineAr : v.taglineEn;
      const desc = lang === "ar" ? v.descAr : v.descEn;
      const catObj = DATA.categories.find((c) => c.id === v.cat);
      const bcCat = document.getElementById("pdpBreadcrumbCat");
      const bcName = document.getElementById("pdpBreadcrumbName");
      if (bcCat && catObj) bcCat.textContent = lang === "ar" ? catObj.nameAr : catObj.nameEn;
      if (bcName) bcName.textContent = name;

      const curColor = v.colors[selectedColorIdx] || v.colors[0];
      const curTrim = v.trims[selectedTrimIdx] || v.trims[0];
      const galleryItems = [
        { img: curColor.img, labelAr: `اللون: ${curColor.ar}`, labelEn: `Color: ${curColor.en}`, isStudio: true },
        ...v.gallery.slice(1).map((g) => ({ ...g, isStudio: g.img.includes("-side") || g.img.includes("-rear") }))
      ];
      const mainImg = galleryItems[selectedGalleryIdx] || galleryItems[0];
      const m = computeMurabaha(calcPrice, calcDown, calcMonths, calcRate);
      const isPromoCrimson = v.promoRate === 0 || v.slug === "haval-jolion";

      root.innerHTML = `
        <div class="pdp-grid">
          <div>
            <div class="pdp-gallery-main">
              <img src="${url(mainImg.img)}" alt="${name}" class="${mainImg.isStudio ? "" : "is-photo"}">
            </div>
            <div class="pdp-thumbs">
              ${galleryItems.map((g, i) => `
                <button type="button" class="pdp-thumb ${i === selectedGalleryIdx ? "active" : ""}" data-gidx="${i}">
                  <img src="${url(g.img)}" alt="${lang === "ar" ? g.labelAr : g.labelEn}" loading="lazy">
                  <span>${lang === "ar" ? g.labelAr : g.labelEn}</span>
                </button>
              `).join("")}
            </div>

            <div class="pdp-spec-strip">
              <div class="pdp-spec-tile">
                <span>${t("cmp.specPower")}</span>
                <strong><span class="num">${v.hp}</span> ${t("card.hp")}</strong>
              </div>
              <div class="pdp-spec-tile">
                <span>${t("cmp.specTorque")}</span>
                <strong><span class="num">${v.torque}</span> ${t("card.nm")}</strong>
              </div>
              <div class="pdp-spec-tile">
                <span>${t("cmp.specDrive")}</span>
                <strong>${lang === "ar" ? v.driveAr : v.driveEn}</strong>
              </div>
              <div class="pdp-spec-tile">
                <span>${t("cmp.specSeats")}</span>
                <strong><span class="num">${v.seats}</span> ${t("card.seats")}</strong>
              </div>
            </div>

            <div class="pdp-highlights">
              <span class="eyebrow">${t("pdp.specsTitle")}</span>
              <h2>${t("pdp.highlightsTitle")}</h2>
              <p style="margin:0 0 14px;font-size:14px;color:var(--ink-2)">${desc}</p>
              <ul>
                ${(lang === "ar" ? v.highlightsAr : v.highlightsEn).map((h) => `<li>${h}</li>`).join("")}
              </ul>
              <table class="compare-table" style="margin-top:18px">
                <tbody>
                  <tr><th>${t("cmp.specEngine")}</th><td>${lang === "ar" ? v.engineAr : v.engineEn}</td></tr>
                  <tr><th>${t("cmp.specTrans")}</th><td>${lang === "ar" ? v.transAr : v.transEn}</td></tr>
                  <tr><th>${t("cmp.specFuel")}</th><td>${lang === "ar" ? v.fuelAr : v.fuelEn}</td></tr>
                  <tr><th>${t("cmp.specDrive")}</th><td>${lang === "ar" ? v.driveAr : v.driveEn}</td></tr>
                </tbody>
              </table>
            </div>
          </div>

          <aside class="config-box">
            <div class="config-head">
              <div class="config-head-tags">
                <span class="v-brand-tag">${v.brand}</span>
                <span class="v-promo-tag ${isPromoCrimson ? "crimson" : "bronze"}">${wrapNums(lang === "ar" ? v.promoLabelAr : v.promoLabelEn)}</span>
              </div>
              ${lang === "ar" ? `<span class="v-code">${v.nameEn}</span>` : ""}
              <h1>${name}</h1>
              <p>${tagline}</p>
            </div>

            <div class="config-step">
              <h2 class="config-step-title">
                <span>${wrapNums(t("pdp.step1"))}</span>
                <span style="color:var(--crimson);font-size:12px">${lang === "ar" ? curColor.ar : curColor.en}</span>
              </h2>
              <div class="color-swatches">
                ${v.colors.map((c, i) => `
                  <button type="button" class="swatch-btn ${i === selectedColorIdx ? "active" : ""}" data-cidx="${i}">
                    <span class="swatch-circle" style="background:${c.hex}"></span>
                    <span>${lang === "ar" ? c.ar : c.en}</span>
                  </button>
                `).join("")}
              </div>
            </div>

            <div class="config-step">
              <h2 class="config-step-title"><span>${wrapNums(t("pdp.step2"))}</span></h2>
              <div class="trim-grid">
                ${v.trims.map((tr, i) => `
                  <button type="button" class="trim-btn ${i === selectedTrimIdx ? "active" : ""}" data-tidx="${i}">
                    ${lang === "ar" ? tr.ar : tr.en}
                  </button>
                `).join("")}
              </div>
              <select id="pdpBranchSel" class="branch-select" aria-label="Showroom">
                <option value="damascus" ${selectedBranch === "damascus" ? "selected" : ""}>${t("pdp.branchDam")}</option>
                <option value="aleppo" ${selectedBranch === "aleppo" ? "selected" : ""}>${t("pdp.branchAlp")}</option>
              </select>
            </div>

            <div class="config-step">
              <h2 class="config-step-title"><span>${wrapNums(t("pdp.step3"))}</span></h2>
              <div class="calc-panel-light">
                <div class="calc-row">
                  <div class="calc-label-row">
                    <span>${t("pdp.rateLabel")}</span>
                  </div>
                  <div class="rate-pills">
                    <button type="button" class="rate-pill ${calcRate === 5 ? "active" : ""}" data-pdp-rate="5">${lang === "ar" ? 'مرابحة <span class="num">5%</span>' : '<span class="num">5%</span> Murabaha'}</button>
                    <button type="button" class="rate-pill ${calcRate === 0 ? "active" : ""}" data-pdp-rate="0">${lang === "ar" ? 'مرابحة <span class="num">0%</span>' : '<span class="num">0%</span> Murabaha'}</button>
                  </div>
                </div>

                <div class="calc-row">
                  <div class="calc-label-row">
                    <span>${t("pdp.priceLabel")}</span>
                    <span class="calc-val-badge num" id="pdpPriceBadge">${fmtUSD(calcPrice)}</span>
                  </div>
                  <input type="range" id="pdpPriceRange" class="calc-range" min="15000" max="90000" step="1000" value="${calcPrice}">
                </div>

                <div class="calc-row">
                  <div class="calc-label-row">
                    <span>${t("pdp.downLabel")}</span>
                    <span class="calc-val-badge num" id="pdpDownBadge">${calcDown}% (${fmtUSD(m.downPayment)})</span>
                  </div>
                  <input type="range" id="pdpDownRange" class="calc-range" min="20" max="60" step="5" value="${calcDown}">
                </div>

                <div class="calc-row" style="margin-bottom:14px">
                  <div class="calc-label-row">
                    <span>${t("pdp.termLabel")}</span>
                    <span class="calc-val-badge" id="pdpTermBadge"><span class="num">${calcMonths}</span> ${t("pdp.months")}</span>
                  </div>
                  <input type="range" id="pdpTermRange" class="calc-range" min="12" max="60" step="12" value="${calcMonths}">
                </div>

                <div class="calc-numbers" style="margin-bottom:10px">
                  <div class="calc-stat highlight">
                    <span>${t("pdp.resMonthly")}</span>
                    <strong class="num" id="pdpMonthlyVal">${fmtUSD(m.monthly)}</strong>
                  </div>
                </div>
                <p class="calc-disclaimer" style="margin:0">${t("home.calcDisclaimer")}</p>
              </div>
            </div>

            <div class="pdp-cta-stack">
              <button type="button" class="btn btn-wa btn-block" id="pdpWaCta">${t("pdp.waCta")}</button>
              <a href="${url(`models/?compare=${v.slug},${v.slug === "tank-300" ? "tank-500" : "tank-300"}#compareSection`)}" class="btn btn-outline btn-block">${t("pdp.compareBtn")}</a>
              <p class="pixel-note">Meta Pixel #${DATA.brand.pixelId} Lead Event Ready | GA4 ${DATA.brand.ga4Id}</p>
            </div>
          </aside>
        </div>
      `;

      root.querySelectorAll("[data-gidx]").forEach((b) => {
        b.addEventListener("click", () => { selectedGalleryIdx = Number(b.dataset.gidx); render(); });
      });
      root.querySelectorAll("[data-cidx]").forEach((b) => {
        b.addEventListener("click", () => { selectedColorIdx = Number(b.dataset.cidx); selectedGalleryIdx = 0; render(); });
      });
      root.querySelectorAll("[data-tidx]").forEach((b) => {
        b.addEventListener("click", () => { selectedTrimIdx = Number(b.dataset.tidx); render(); });
      });
      root.querySelectorAll("[data-pdp-rate]").forEach((b) => {
        b.addEventListener("click", () => { calcRate = Number(b.dataset.pdpRate); render(); });
      });
      root.querySelector("#pdpBranchSel").addEventListener("change", (e) => { selectedBranch = e.target.value; });

      const updateSliderDisplays = () => {
        const res = computeMurabaha(calcPrice, calcDown, calcMonths, calcRate);
        root.querySelector("#pdpPriceBadge").textContent = fmtUSD(calcPrice);
        root.querySelector("#pdpDownBadge").textContent = `${calcDown}% (${fmtUSD(res.downPayment)})`;
        root.querySelector("#pdpTermBadge").innerHTML = `<span class="num">${calcMonths}</span> ${t("pdp.months")}`;
        root.querySelector("#pdpMonthlyVal").textContent = fmtUSD(res.monthly);
      };
      root.querySelector("#pdpPriceRange").addEventListener("input", (e) => { calcPrice = Number(e.target.value); updateSliderDisplays(); });
      root.querySelector("#pdpDownRange").addEventListener("input", (e) => { calcDown = Number(e.target.value); updateSliderDisplays(); });
      root.querySelector("#pdpTermRange").addEventListener("input", (e) => { calcMonths = Number(e.target.value); updateSliderDisplays(); });

      root.querySelector("#pdpWaCta").addEventListener("click", () => {
        const res = computeMurabaha(calcPrice, calcDown, calcMonths, calcRate);
        const branchLabel = selectedBranch === "damascus" ? t("pdp.branchDam") : t("pdp.branchAlp");
        const summary = lang === "ar"
          ? `مرابحة ${calcRate}% | قيمة تقديرية ${fmtUSD(calcPrice)} | دفعة أولى ${calcDown}% (${fmtUSD(res.downPayment)}) | ${calcMonths} شهر | قسط تقديري ${fmtUSD(res.monthly)}/شهرياً`
          : `${calcRate}% Murabaha | Est. Value ${fmtUSD(calcPrice)} | Down ${calcDown}% (${fmtUSD(res.downPayment)}) | ${calcMonths} mo | Est. ${fmtUSD(res.monthly)}/mo`;
        openVehicleWhatsApp({
          vehicle: v,
          color: lang === "ar" ? curColor.ar : curColor.en,
          trim: lang === "ar" ? curTrim.ar : curTrim.en,
          branch: branchLabel,
          calcSummary: summary
        });
      });

      const relGrid = document.getElementById("pdpRelatedGrid");
      if (relGrid) {
        const related = DATA.vehicles.filter((x) => x.slug !== v.slug && (x.cat === v.cat || x.featured)).slice(0, 3);
        relGrid.innerHTML = related.map((x) => renderVehicleCard(x)).join("");
      }
    };

    window._rerenderPage = render;
    render();
  }

  /* ================= AFTER-SALES PAGE (/after-sales/) ================= */
  function initAfterSales() {
    const form = document.getElementById("serviceBookingForm");
    if (!form) return;

    const modelSel = document.getElementById("asModel");
    const populateModels = () => {
      modelSel.innerHTML = DATA.vehicles.map((v) => `
        <option value="${lang === "ar" ? v.nameAr : v.nameEn}">${lang === "ar" ? v.nameAr : v.nameEn}</option>
      `).join("");
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("asName").value.trim() || (lang === "ar" ? "عميل GWM" : "GWM Owner");
      const phone = document.getElementById("asPhone").value.trim();
      const model = modelSel.value;
      const srv = document.getElementById("asService").value;
      const date = document.getElementById("asDate").value || (lang === "ar" ? "أقرب موعد متاح" : "Earliest available");
      const slot = document.getElementById("asTime").value;
      const plate = document.getElementById("asPlate").value.trim();
      const branch = document.getElementById("asBranch").value;

      fireConversion("Schedule", { vehicle: model, category: "After-Sales" });
      const lines = lang === "ar"
        ? [
            "مرحباً مركز خدمات ما بعد البيع GWM سوريا (غسان عبود للسيارات)، أرغب بحجز موعد صيانة:",
            `- الاسم: ${name}`,
            phone ? `- رقم التواصل: ${phone}` : null,
            `- طراز المركبة: ${model}`,
            `- نوع الخدمة: ${srv}`,
            `- المركز: ${branch}`,
            `- التاريخ والوقت المفضّل: ${date} | ${slot}`,
            plate ? `- رقم اللوحة: ${plate}` : null,
            "(ملاحظة: حجز تجريبي من النسخة التفاعلية المقترحة لموقع GWM سوريا)"
          ]
        : [
            "Hello GWM Syria After-Sales (Ghassan Aboud Automotive), I would like to book a service appointment:",
            `- Name: ${name}`,
            phone ? `- Phone: ${phone}` : null,
            `- Vehicle Model: ${model}`,
            `- Service Type: ${srv}`,
            `- Center: ${branch}`,
            `- Preferred Date & Time: ${date} | ${slot}`,
            plate ? `- Plate Number: ${plate}` : null,
            "(Note: Demo service booking sent from the interactive redesign preview for GWM Syria)"
          ];
      const fb = document.getElementById("asFeedback");
      fb.hidden = false;
      fb.textContent = lang === "ar"
        ? "تم تجهيز طلب حجز الصيانة وفتح واتساب مركز الخدمة."
        : "Your service booking has been prepared and opened in WhatsApp.";
      window.open(buildWhatsAppLink(lines), "_blank", "noopener");
    });

    window._rerenderPage = populateModels;
    populateModels();
  }

  /* ================= SHOWROOM PAGE (/showroom/) ================= */
  function initShowroom() {
    const cardsWrap = document.getElementById("showroomCards");
    if (!cardsWrap) return;

    const modelSel = document.getElementById("shModel");
    const render = () => {
      cardsWrap.innerHTML = DATA.showrooms.map((sh) => `
        <article class="showroom-card">
          <span class="eyebrow">${lang === "ar" ? sh.badgeAr : sh.badgeEn}</span>
          <h3>${lang === "ar" ? sh.nameAr : sh.nameEn}</h3>
          <p class="sh-addr">${lang === "ar" ? sh.addressAr : sh.addressEn}</p>
          <div class="sh-meta">
            <div>${lang === "ar" ? "هاتف المعرض:" : "Showroom:"} <a href="tel:${sh.phone.replace(/\s+/g, "")}" class="ltr num">${sh.phone}</a> | <span class="ltr num">${sh.hotline}</span></div>
            <div>${lang === "ar" ? "البريد الرسمي:" : "Email:"} <a href="mailto:${sh.email}" class="ltr">${sh.email}</a></div>
          </div>
          <ul class="sh-services">
            ${(lang === "ar" ? sh.servicesAr : sh.servicesEn).map((s) => `<li>${s}</li>`).join("")}
          </ul>
          <div class="sh-actions">
            <a href="${sh.mapsUrl}" target="_blank" rel="noopener" class="btn btn-dark btn-sm">${t("sh.openMaps")}</a>
            <button type="button" class="btn btn-wa btn-sm" data-sh-wa="${sh.id}">${t("sh.waBook")}</button>
          </div>
        </article>
      `).join("");

      cardsWrap.querySelectorAll("[data-sh-wa]").forEach((b) => {
        b.addEventListener("click", () => {
          const sh = DATA.showrooms.find((x) => x.id === b.dataset.shWa);
          openVehicleWhatsApp({
            vehicle: lang === "ar" ? "استفسار عام / تجربة قيادة" : "General Showroom Inquiry / Test Drive",
            branch: lang === "ar" ? sh.nameAr : sh.nameEn
          });
        });
      });

      if (modelSel) {
        modelSel.innerHTML = DATA.vehicles.map((v) => `
          <option value="${lang === "ar" ? v.nameAr : v.nameEn}">${lang === "ar" ? v.nameAr : v.nameEn}</option>
        `).join("");
      }
    };

    const form = document.getElementById("showroomQuoteForm");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("shName").value.trim() || (lang === "ar" ? "زائر المعرض" : "Showroom Visitor");
        const model = modelSel.value;
        const branch = document.getElementById("shBranch").value;
        const notes = document.getElementById("shNotes").value.trim();
        fireConversion("Lead", { vehicle: model, category: "Showroom Quote" });
        const lines = lang === "ar"
          ? [
              "مرحباً معرض GWM سوريا (غسان عبود للسيارات)، أرغب بطلب عرض سعر وتجربة قيادة:",
              `- الاسم: ${name}`,
              `- الطراز المطلوب: ${model}`,
              `- المعرض: ${branch}`,
              notes ? `- ملاحظات: ${notes}` : null,
              "(ملاحظة: طلب تجريبي من النسخة التفاعلية المقترحة لموقع GWM سوريا)"
            ]
          : [
              "Hello GWM Syria Showroom (Ghassan Aboud Automotive), I would like to request a quote and test drive:",
              `- Name: ${name}`,
              `- Preferred Model: ${model}`,
              `- Showroom: ${branch}`,
              notes ? `- Notes: ${notes}` : null,
              "(Note: Demo inquiry sent from the interactive redesign preview for GWM Syria)"
            ];
        const fb = document.getElementById("shFeedback");
        fb.hidden = false;
        fb.textContent = lang === "ar"
          ? "تم تجهيز طلبك وفتح محادثة واتساب المعرض."
          : "Your request is ready and opened in showroom WhatsApp.";
        window.open(buildWhatsAppLink(lines), "_blank", "noopener");
      });
    }

    window._rerenderPage = render;
    render();
  }

  /* ================= GLOBAL HANDLERS ================= */
  document.addEventListener("click", (e) => {
    const waBtn = e.target.closest("[data-quick-wa]");
    if (waBtn) {
      const v = DATA.vehicles.find((x) => x.slug === waBtn.dataset.quickWa);
      if (v) openVehicleWhatsApp({ vehicle: v, branch: t("pdp.branchDam") });
      return;
    }
    const cmpCardBtn = e.target.closest("[data-cmp-pick]");
    if (cmpCardBtn && !document.getElementById("compareSection")) {
      const slug = cmpCardBtn.dataset.cmpPick;
      const other = slug === "tank-300" ? "tank-500" : "tank-300";
      window.location.href = url(`models/?compare=${slug},${other}#compareSection`);
    }
  });

  const headerWa = document.getElementById("headerTestDriveBtn");
  if (headerWa) {
    headerWa.addEventListener("click", () => {
      openVehicleWhatsApp({
        vehicle: lang === "ar" ? "حجز تجربة قيادة في صالة حرستا" : "Test Drive Booking at Harasta Showroom",
        branch: t("pdp.branchDam")
      });
    });
  }
  const mobileWa = document.getElementById("mobileTestDriveBtn");
  if (mobileWa) {
    mobileWa.addEventListener("click", () => {
      openVehicleWhatsApp({
        vehicle: lang === "ar" ? "حجز تجربة قيادة في صالة حرستا" : "Test Drive Booking at Harasta Showroom",
        branch: t("pdp.branchDam")
      });
    });
  }

  const menuBtn = document.getElementById("mobileMenuBtn");
  const drawer = document.getElementById("mobileDrawer");
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
  }

  const langBtn = document.getElementById("langToggle");
  if (langBtn) {
    langBtn.addEventListener("click", () => {
      lang = lang === "ar" ? "en" : "ar";
      localStorage.setItem("gwm_sy_lang", lang);
      applyStaticI18n();
      if (typeof window._rerenderPage === "function") window._rerenderPage();
    });
  }

  applyStaticI18n();
  initHome();
  initModelsPage();
  initVehicleDetail();
  initAfterSales();
  initShowroom();
})();
