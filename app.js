(() => {
  const DATA = window.GWM_DATA;
  const SCROLL = window.GWM_SCROLL;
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
    fireConversion("Lead", { vehicle: vName, category: (vehicle && vehicle.cat) || "Automotive" });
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

  function renderVehicleCard(v, compareSelected = [], idx = 0) {
    const name = lang === "ar" ? v.nameAr : v.nameEn;
    const tagline = lang === "ar" ? v.taglineAr : v.taglineEn;
    const promo = lang === "ar" ? v.promoLabelAr : v.promoLabelEn;
    const isPromoCrimson = v.promoRate === 0 || v.promoRate === 5 || v.promoRate === 10;
    const inCmp = compareSelected.includes(v.slug);
    return `
      <article class="vehicle-card" data-reveal style="--i:${idx % 3}">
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

  /* ================= SHARED INTERACTIVE MURABAHA CALCULATOR (HOME + OFFERS) ================= */
  let sharedCalcApi = null;
  function initSharedCalculator() {
    const modelSel = document.getElementById("homeCalcModel");
    if (!modelSel) return null;

    let calcSlug = "haval-jolion";
    let calcPrice = 22000;
    let calcDown = 30;
    let calcMonths = 48;
    let calcRate = 5;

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

    const selectOffer = (slug, rate, price) => {
      calcSlug = slug;
      const v = DATA.vehicles.find((x) => x.slug === slug);
      calcPrice = price || (v ? v.defaultCalcPrice : 22000);
      calcRate = typeof rate === "number" ? rate : (v ? v.promoRate : 5);
      priceInput.value = calcPrice;
      populateCalcSelect();
      syncCalc();
    };

    modelSel.addEventListener("change", () => {
      calcSlug = modelSel.value;
      const v = DATA.vehicles.find((x) => x.slug === calcSlug);
      if (v) {
        calcPrice = v.defaultCalcPrice;
        calcRate = [0, 5, 10, 15].includes(v.promoRate) ? v.promoRate : 5;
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

    const refresh = () => { populateCalcSelect(); syncCalc(); };
    refresh();
    return { refresh, selectOffer };
  }

  /* ================= HOME PAGE: 3 PINNED SCROLL STAGES + LINEUP + CALCULATOR ================= */
  let activeSlide = 0;
  let activeHomeCat = "suv";
  function initHome() {
    const heroStage = document.getElementById("heroStage");
    const heroTitle = document.getElementById("heroTitle");
    if (!heroStage || !heroTitle || !SCROLL) return;

    sharedCalcApi = initSharedCalculator();

    // Live Damascus showroom clock readout
    const clockEl = document.getElementById("heroDamascusClock");
    const updateDamascusClock = () => {
      if (!clockEl) return;
      try {
        const now = new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Damascus" });
        clockEl.textContent = `${now} DAMASCUS`;
      } catch {
        clockEl.textContent = "DAMASCUS HQ";
      }
    };
    updateDamascusClock();
    setInterval(updateDamascusClock, 60000);

    // ---- STAGE 1: PINNED 4-CHAPTER CINEMATIC SHOWROOM (360svh) ----
    // 0.00-0.25 Haval Jolion | 0.25-0.50 Tank 500 | 0.50-0.75 Tank 300 | 0.75-1.00 Tank 700
    const heroLayers = [...heroStage.querySelectorAll("[data-hero-layer]")];
    const heroCopyEl = document.getElementById("heroCopyBlock");
    const heroCueEl = document.getElementById("heroScrollCue");
    const N = DATA.heroSlides.length;

    const jumpToChapter = (idx) => {
      const targetIdx = (idx + N) % N;
      if (SCROLL.isReduced()) {
        currentHeroChapter = targetIdx;
        renderChapterCopy(targetIdx);
        heroLayers.forEach((layer, i) => {
          layer.style.opacity = i === targetIdx ? "1" : "0";
          layer.style.transform = "none";
        });
        document.querySelectorAll("[data-tab-fill]").forEach((fill, i) => {
          fill.style.transform = `scaleX(${i <= targetIdx ? 1 : 0})`;
        });
        return;
      }
      const stageTop = heroStage.getBoundingClientRect().top + window.scrollY;
      const span = Math.max(1, heroStage.offsetHeight - window.innerHeight);
      const targetP = targetIdx === 0 ? 0 : (targetIdx + 0.28) / N;
      SCROLL.scrollToTarget(stageTop + targetP * span, { duration: 1.05 });
    };

    const renderHeroTabs = () => {
      const tabsEl = document.getElementById("heroTabs");
      tabsEl.innerHTML = DATA.heroSlides.map((sl, i) => `
        <button type="button" class="hero-tab ${i === activeSlide ? "active" : ""}" data-slide="${i}">
          <span class="hero-tab-track"><span class="hero-tab-fill" data-tab-fill="${i}"></span></span>
          ${lang === "ar" ? sl.tabAr : sl.tabEn}
        </button>
      `).join("");
      tabsEl.querySelectorAll("[data-slide]").forEach((b) => {
        b.addEventListener("click", () => jumpToChapter(Number(b.dataset.slide)));
      });
    };

    const renderChapterCopy = (idx) => {
      activeSlide = idx;
      const s = DATA.heroSlides[idx];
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
        counterEl.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")}`;
      }
      document.querySelectorAll("#heroTabs .hero-tab").forEach((el, i) => {
        el.classList.toggle("active", i === idx);
      });
    };

    let currentHeroChapter = -1;
    const driveHero = (p) => {
      const reduced = SCROLL.isReduced();
      if (reduced) {
        if (currentHeroChapter < 0) {
          currentHeroChapter = 0;
          renderChapterCopy(0);
          heroLayers.forEach((layer, i) => {
            layer.style.opacity = i === 0 ? "1" : "0";
            layer.style.transform = "none";
          });
          document.querySelectorAll("[data-tab-fill]").forEach((fill, i) => {
            fill.style.transform = `scaleX(${i === 0 ? 1 : 0})`;
          });
        }
        return;
      }
      const scaled = p * N;
      const idx = SCROLL.clamp(Math.floor(scaled), 0, N - 1);
      const local = SCROLL.clamp(scaled - idx, 0, 1);

      if (idx !== currentHeroChapter) {
        currentHeroChapter = idx;
        renderChapterCopy(idx);
      }

      // Fade scroll cue out once the visitor starts scrolling
      if (heroCueEl) {
        heroCueEl.style.opacity = String(1 - SCROLL.range(p, 0, 0.08));
      }

      // GPU-composited Ken Burns parallax + cross-dissolve across all 4 vehicle frames
      heroLayers.forEach((layer, i) => {
        const segStart = i / N;
        const segEnd = (i + 1) / N;
        const fadeW = 0.065;
        let op = 0;
        if (i === 0) {
          op = 1 - SCROLL.smoothstep(SCROLL.range(p, segEnd - fadeW, segEnd + fadeW * 0.5));
        } else if (i === N - 1) {
          op = SCROLL.smoothstep(SCROLL.range(p, segStart - fadeW, segStart + fadeW * 0.5));
        } else {
          const fadeIn = SCROLL.smoothstep(SCROLL.range(p, segStart - fadeW, segStart + fadeW * 0.5));
          const fadeOut = 1 - SCROLL.smoothstep(SCROLL.range(p, segEnd - fadeW, segEnd + fadeW * 0.5));
          op = fadeIn * fadeOut;
        }
        const segProg = SCROLL.range(p, Math.max(0, segStart - fadeW), Math.min(1, segEnd + fadeW));
        const sc = reduced ? 1 : SCROLL.lerp(1.0, 1.09, segProg);
        const ty = reduced ? 0 : SCROLL.lerp(1.5, -2.5, segProg);
        layer.style.opacity = String(op);
        layer.style.transform = `translate3d(0, ${ty}%, 0) scale(${sc})`;
      });

      // Subtle resolving lift on headline during each chapter hold (always 100% legible at rest p=0)
      if (heroCopyEl && !reduced) {
        const holdIn = idx === 0 ? 1 : SCROLL.easeOutCubic(SCROLL.range(local, 0, 0.16));
        const liftY = idx === 0 ? 0 : SCROLL.lerp(14, 0, holdIn);
        heroCopyEl.style.opacity = String(SCROLL.lerp(0.65, 1, holdIn));
        heroCopyEl.style.transform = `translate3d(0, ${liftY}px, 0)`;
      }

      // Continuous crimson fill across the 4 chapter tabs
      document.querySelectorAll("[data-tab-fill]").forEach((fill, i) => {
        const k = i < idx ? 1 : i === idx ? Math.max(0.08, local) : 0;
        fill.style.transform = `scaleX(${k})`;
      });
    };

    renderHeroTabs();
    SCROLL.drive(heroStage, driveHero);

    document.getElementById("heroPrev").addEventListener("click", () => jumpToChapter(activeSlide - 1));
    document.getElementById("heroNext").addEventListener("click", () => jumpToChapter(activeSlide + 1));
    document.getElementById("heroWaCta").addEventListener("click", () => {
      const s = DATA.heroSlides[activeSlide];
      const v = DATA.vehicles.find((x) => x.slug === s.slug) || DATA.vehicles[0];
      openVehicleWhatsApp({ vehicle: v, branch: t("pdp.branchDam") });
    });

    // ---- ORDINARY SECTION 1: LINEUP ----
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
      grid.innerHTML = list.map((v, idx) => renderVehicleCard(v, [], idx)).join("");
    };

    // ---- STAGE 2: PINNED SIDEWAYS MURABAHA REEL (320svh) ----
    const reelStage = document.getElementById("offersReel");
    const reelTrack = document.getElementById("reelTrack");
    const reelViewport = document.getElementById("reelViewport");
    const reelBarFill = document.getElementById("reelBarFill");
    const reelNow = document.getElementById("reelNow");

    const renderReelCards = () => {
      if (!reelTrack) return;
      reelTrack.innerHTML = DATA.offers.map((o, i) => {
        const v = DATA.vehicles.find((x) => x.slug === o.slug) || DATA.vehicles[0];
        const est = computeMurabaha(o.defaultPrice, 30, 48, o.rate);
        return `
          <li class="reel-card">
            <article class="reel-card-box">
              <div class="reel-frame">
                <img src="${url(o.img)}" alt="${lang === "ar" ? o.titleAr : o.titleEn}" width="640" height="400" loading="lazy" decoding="async">
                <span class="reel-tag">${wrapNums(lang === "ar" ? o.rateLabelAr : o.rateLabelEn)}</span>
                <span class="reel-idx num ltr">0${i + 1}</span>
              </div>
              <div class="reel-body">
                <span class="reel-brand">${o.brand}</span>
                <h3>${lang === "ar" ? o.titleAr : o.titleEn}</h3>
                <div class="reel-metrics">
                  <span><strong class="num">${v.hp}</strong> ${t("card.hp")}</span>
                  <span><strong class="num">${v.torque}</strong> ${t("card.nm")}</span>
                  <span class="num ltr"><strong>${fmtUSD(est.monthly)}</strong>/mo</span>
                </div>
                <div class="reel-card-links">
                  <a href="${url(`models/${o.slug}/`)}" class="btn btn-white btn-xs">${t("hero.ctaExplore")}</a>
                  <a href="${url(`book-a-test-drive/?model=${o.slug}`)}" class="btn btn-wa btn-xs">${t("offers.ctaTest")}</a>
                </div>
              </div>
            </article>
          </li>
        `;
      }).join("");
    };

    if (reelStage && reelTrack) {
      renderReelCards();
      SCROLL.drive(reelStage, (p) => {
        const cards = [...reelTrack.querySelectorAll(".reel-card")];
        const imgs = cards.map((c) => c.querySelector(".reel-frame img"));
        if (!cards.length) return;

        const reduced = SCROLL.isReduced();
        if (reduced) {
          reelTrack.style.transform = "none";
          cards.forEach((c, i) => {
            c.style.opacity = "1";
            c.style.transform = "none";
            if (imgs[i]) imgs[i].style.transform = "none";
          });
          if (reelBarFill) reelBarFill.style.transform = "scaleX(1)";
          if (reelNow) reelNow.textContent = "06";
          return;
        }

        const vw = window.innerWidth;
        const isRtl = document.documentElement.dir === "rtl";
        const k = SCROLL.range(p, 0.04, 0.96);
        const visW = reelViewport ? reelViewport.clientWidth : vw;
        const maxTravel = Math.max(0, reelTrack.scrollWidth - visW);
        const tx = isRtl ? k * maxTravel : -k * maxTravel;
        reelTrack.style.transform = `translate3d(${tx}px, 0, 0)`;

        const focusX = vw * 0.5;
        let nearest = 0;
        let best = Infinity;
        const rects = cards.map((c) => c.getBoundingClientRect());
        rects.forEach((r, i) => {
          const off = (r.left + r.width / 2 - focusX) / vw;
          const a = SCROLL.clamp(Math.abs(off) * 1.15);
          cards[i].style.opacity = String(1 - a * 0.34);
          cards[i].style.transform = `scale(${1 - a * 0.04})`;
          if (imgs[i]) {
            imgs[i].style.transform = `translate3d(${off * -42}px, 0, 0) scale(1.12)`;
          }
          if (Math.abs(off) < best) {
            best = Math.abs(off);
            nearest = i;
          }
        });
        if (reelBarFill) reelBarFill.style.transform = `scaleX(${k})`;
        if (reelNow) reelNow.textContent = `0${nearest + 1}`;
      });
    }

    // ---- STAGE 3: PINNED SELF-DRAWING OWNERSHIP ROUTE (300svh) ----
    const routeStage = document.getElementById("ownershipRoute");
    if (routeStage && DATA.ownershipLegs) {
      const legPaths = [...routeStage.querySelectorAll("#routeLegs path")];
      const nodes = [...routeStage.querySelectorAll("[data-rnode]")];
      const rider = document.getElementById("routeRider");
      const pctEl = document.getElementById("routePct");
      const tagEl = document.getElementById("routeLegTag");
      const titleEl = document.getElementById("routeLegTitle");
      const bodyEl = document.getElementById("routeLegBody");
      const ctaEl = document.getElementById("routeLegCta");
      const metricValEl = document.getElementById("routeMetricVal");
      const metricLblEl = document.getElementById("routeMetricLbl");
      const stepBtns = [...routeStage.querySelectorAll("[data-rstep]")];

      let currentLeg = -1;
      const updateRouteLegText = (idx) => {
        const leg = DATA.ownershipLegs[idx] || DATA.ownershipLegs[0];
        tagEl.textContent = lang === "ar" ? leg.tagAr : leg.tagEn;
        titleEl.textContent = lang === "ar" ? leg.titleAr : leg.titleEn;
        bodyEl.textContent = lang === "ar" ? leg.bodyAr : leg.bodyEn;
        ctaEl.textContent = lang === "ar" ? leg.ctaAr : leg.ctaEn;
        ctaEl.href = url(leg.href);
        metricValEl.textContent = leg.metricVal;
        metricLblEl.textContent = lang === "ar" ? leg.metricLabelAr : leg.metricLabelEn;
        stepBtns.forEach((b, i) => b.classList.toggle("active", i <= idx));
        nodes.forEach((n, i) => {
          n.classList.toggle("is-active", i === idx);
          n.classList.toggle("is-done", i < idx);
        });
      };

      const updateNodeLabels = () => {
        nodes.forEach((n, i) => {
          const lbl = n.querySelector(".rnode-lbl");
          const leg = DATA.ownershipLegs[i];
          if (lbl && leg) lbl.textContent = lang === "ar" ? leg.nodeAr : leg.nodeEn;
        });
      };
      updateNodeLabels();

      stepBtns.forEach((b) => {
        b.addEventListener("click", () => {
          const i = Number(b.dataset.rstep);
          if (SCROLL.isReduced()) {
            currentLeg = i;
            updateRouteLegText(i);
            return;
          }
          const top = routeStage.getBoundingClientRect().top + window.scrollY;
          const span = Math.max(1, routeStage.offsetHeight - window.innerHeight);
          const targetP = 0.08 + ((i + 0.35) / legPaths.length) * 0.84;
          SCROLL.scrollToTarget(top + targetP * span, { duration: 1.0 });
        });
      });

      SCROLL.drive(routeStage, (p) => {
        if (SCROLL.isReduced()) {
          if (currentLeg < 0) {
            currentLeg = legPaths.length - 1;
            updateRouteLegText(currentLeg);
          }
          legPaths.forEach((pathEl) => {
            pathEl.style.strokeDashoffset = "0";
          });
          const last = legPaths[legPaths.length - 1];
          if (last && rider) {
            const pt = last.getPointAtLength(last.getTotalLength());
            rider.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
          }
          if (pctEl) pctEl.textContent = "100%";
          return;
        }
        const u = SCROLL.range(p, 0.06, 0.92) * legPaths.length;
        const active = SCROLL.clamp(Math.floor(u), 0, legPaths.length - 1);
        if (active !== currentLeg) {
          currentLeg = active;
          updateRouteLegText(active);
        }
        legPaths.forEach((pathEl, i) => {
          const k = SCROLL.easeOutCubic(SCROLL.clamp(u - i));
          pathEl.style.strokeDashoffset = String(1 - k);
          if (i === active && rider) {
            const pt = pathEl.getPointAtLength(pathEl.getTotalLength() * k);
            rider.setAttribute("transform", `translate(${pt.x} ${pt.y})`);
          }
        });
        if (pctEl) {
          pctEl.textContent = `${String(Math.round(SCROLL.range(p, 0.06, 0.92) * 100)).padStart(2, "0")}%`;
        }
      });

      window._rerenderHomeExtras = () => {
        updateNodeLabels();
        updateRouteLegText(Math.max(0, currentLeg));
      };
    }

    window._rerenderPage = () => {
      renderHeroTabs();
      renderChapterCopy(activeSlide);
      renderLineup();
      renderReelCards();
      if (sharedCalcApi) sharedCalcApi.refresh();
      if (typeof window._rerenderHomeExtras === "function") window._rerenderHomeExtras();
      SCROLL.refreshAll();
    };
    window._rerenderPage();
  }

  /* ================= OFFERS PAGE (/offers/) ================= */
  function initOffersPage() {
    const grid = document.getElementById("offersGrid");
    if (!grid) return;

    sharedCalcApi = initSharedCalculator();
    let rateFilter = "all";

    const render = () => {
      const filterWrap = document.getElementById("offersRateFilter");
      const tabs = [
        { id: "all", label: t("offers.filterAll") },
        { id: "0", label: lang === "ar" ? "مرابحة 0%" : "0% Murabaha" },
        { id: "5", label: lang === "ar" ? "مرابحة 5%" : "5% Murabaha" },
        { id: "10", label: lang === "ar" ? "مرابحة 10%" : "10% Murabaha" },
        { id: "15", label: lang === "ar" ? "مرابحة 15%" : "15% Murabaha" }
      ];
      filterWrap.innerHTML = tabs.map((tb) => `
        <button type="button" class="filter-pill ${tb.id === rateFilter ? "active" : ""}" data-offer-rate="${tb.id}">${wrapNums(tb.label)}</button>
      `).join("");
      filterWrap.querySelectorAll("[data-offer-rate]").forEach((b) => {
        b.addEventListener("click", () => { rateFilter = b.dataset.offerRate; render(); });
      });

      const list = DATA.offers.filter((o) => rateFilter === "all" || String(o.rate) === rateFilter);
      grid.innerHTML = list.map((o, idx) => {
        const v = DATA.vehicles.find((x) => x.slug === o.slug) || DATA.vehicles[0];
        const est = computeMurabaha(o.defaultPrice, 30, 48, o.rate);
        return `
          <article class="offer-card" data-reveal style="--i:${idx % 2}">
            <div class="offer-visual">
              <img src="${url(o.img)}" alt="${lang === "ar" ? o.titleAr : o.titleEn}" loading="lazy" width="640" height="328">
              <div class="offer-overlay-top">
                <span class="offer-brand-badge">${o.brand}</span>
                <span class="offer-rate-badge">${wrapNums(lang === "ar" ? o.rateLabelAr : o.rateLabelEn)}</span>
              </div>
              <div class="offer-overlay-bottom">
                <h2>${lang === "ar" ? o.titleAr : o.titleEn}</h2>
              </div>
            </div>
            <div class="offer-body">
              <p>${lang === "ar" ? o.subAr : o.subEn}</p>
              <div class="offer-specs-inline">
                <div>
                  <span>${t("cmp.specPower")}</span>
                  <strong><span class="num">${v.hp}</span> ${t("card.hp")}</strong>
                </div>
                <div>
                  <span>${t("cmp.specTorque")}</span>
                  <strong><span class="num">${v.torque}</span> ${t("card.nm")}</strong>
                </div>
                <div>
                  <span>${t("pdp.resMonthly")}</span>
                  <strong class="num">${fmtUSD(est.monthly)}</strong>
                </div>
              </div>
              <div class="offer-actions">
                <a href="${url(`book-a-test-drive/?model=${o.slug}`)}" class="btn btn-wa btn-sm">${t("offers.ctaTest")}</a>
                <a href="${url(`get-a-quote/?model=${o.slug}&rate=${o.rate}`)}" class="btn btn-dark btn-sm">${t("offers.ctaQuote")}</a>
                <button type="button" class="btn btn-outline btn-sm" data-offer-calc="${o.slug}" data-offer-r="${o.rate}" data-offer-p="${o.defaultPrice}">${t("offers.ctaCalc")}</button>
              </div>
            </div>
          </article>
        `;
      }).join("");

      grid.querySelectorAll("[data-offer-calc]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (sharedCalcApi) {
            sharedCalcApi.selectOffer(btn.dataset.offerCalc, Number(btn.dataset.offerR), Number(btn.dataset.offerP));
          }
          if (SCROLL) SCROLL.scrollToTarget("#murabahaCalc");
        });
      });

      if (sharedCalcApi) sharedCalcApi.refresh();
    };

    window._rerenderPage = render;
    render();
  }

  /* ================= 2-STEP BOOK A TEST DRIVE WIZARD (/book-a-test-drive/) ================= */
  function initTestDriveWizard() {
    const root = document.getElementById("testDriveWizardRoot");
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const paramSlug = params.get("model");
    let step = paramSlug && DATA.vehicles.some((v) => v.slug === paramSlug) ? 2 : 1;
    let selectedSlug = DATA.vehicles.some((v) => v.slug === paramSlug) ? paramSlug : "haval-jolion";
    let activeCat = "all";

    const tdPriority = ["haval-jolion", "tank-300", "haval-h6", "haval-h9", "haval-v7"];
    const orderedVehicles = [
      ...tdPriority.map((s) => DATA.vehicles.find((v) => v.slug === s)).filter(Boolean),
      ...DATA.vehicles.filter((v) => !tdPriority.includes(v.slug))
    ];

    const formState = {
      isCompany: false,
      company: "",
      firstName: "",
      lastName: "",
      phone: "+963 ",
      email: "",
      date: "",
      time: "09:00 - 12:00",
      branch: "damascus"
    };

    const render = () => {
      const sel = DATA.vehicles.find((v) => v.slug === selectedSlug) || DATA.vehicles[0];
      const selName = lang === "ar" ? sel.nameAr : sel.nameEn;

      const filtered = orderedVehicles.filter((v) => activeCat === "all" || v.cat === activeCat);
      const cats = [
        { id: "all", label: t("models.catAll") },
        ...DATA.categories.map((c) => ({ id: c.id, label: lang === "ar" ? c.nameAr : c.nameEn }))
      ];

      root.innerHTML = `
        <div class="wizard-stepper" role="tablist">
          <button type="button" class="wizard-step-tab ${step === 1 ? "active" : "done"}" data-wiz-step="1">
            <span>${wrapNums(t("td.step1Title"))}</span>
            <span class="wizard-step-num num ltr">${step > 1 ? "OK" : "01 / 02"}</span>
          </button>
          <button type="button" class="wizard-step-tab ${step === 2 ? "active" : ""}" data-wiz-step="2">
            <span>${wrapNums(t("td.step2Title"))}</span>
            <span class="wizard-step-num num ltr">02 / 02</span>
          </button>
        </div>

        ${step === 1 ? `
          <div class="filter-bar">
            <div class="filter-pills">
              ${cats.map((c) => `<button type="button" class="filter-pill ${c.id === activeCat ? "active" : ""}" data-td-cat="${c.id}">${c.label}</button>`).join("")}
            </div>
          </div>

          <div class="picker-grid">
            ${filtered.map((v) => `
              <button type="button" class="pick-card ${v.slug === selectedSlug ? "active" : ""}" data-td-pick="${v.slug}">
                <div class="pick-card-top">
                  <span class="v-brand-tag">${v.brand}</span>
                  <span class="v-promo-tag ${v.promoRate <= 10 ? "crimson" : "bronze"}">${wrapNums(lang === "ar" ? v.promoLabelAr : v.promoLabelEn)}</span>
                </div>
                <img src="${url(v.colors[0].img)}" alt="${lang === "ar" ? v.nameAr : v.nameEn}" loading="lazy">
                <strong>${lang === "ar" ? v.nameAr : v.nameEn}</strong>
                <span class="pick-meta"><span class="num">${v.hp}</span> ${t("card.hp")} | ${lang === "ar" ? v.driveAr : v.driveEn}</span>
              </button>
            `).join("")}
          </div>

          <div class="wizard-step1-bar">
            <div class="wizard-selected-preview">
              <img src="${url(sel.colors[0].img)}" alt="${selName}">
              <div>
                <h3>${selName}</h3>
                <p><span class="num">${sel.hp}</span> ${t("card.hp")} | <span class="num">${sel.torque}</span> ${t("card.nm")} | ${lang === "ar" ? sel.promoLabelAr : sel.promoLabelEn}</p>
              </div>
            </div>
            <button type="button" class="btn btn-wa" id="tdNextBtn">${t("td.nextBtn")}</button>
          </div>
        ` : `
          <div class="two-col-layout">
            <div class="form-card">
              <span class="eyebrow">${t("td.step2Title")}</span>
              <h2>${selName}</h2>
              <p>${t("td.sub")}</p>
              <form id="tdForm">
                <div class="form-grid">
                  <div class="field full">
                    <label class="checkbox-row">
                      <input type="checkbox" id="tdIsCompany" ${formState.isCompany ? "checked" : ""}>
                      <span>${t("form.isCompany")}</span>
                    </label>
                  </div>
                  <div class="field full" id="tdCompanyWrap" ${formState.isCompany ? "" : "hidden"}>
                    <label for="tdCompany">${t("form.companyName")}</label>
                    <input type="text" id="tdCompany" value="${formState.company}">
                  </div>
                  <div class="field">
                    <label for="tdFirst">${t("form.firstName")}</label>
                    <input type="text" id="tdFirst" required value="${formState.firstName}">
                  </div>
                  <div class="field">
                    <label for="tdLast">${t("form.lastName")}</label>
                    <input type="text" id="tdLast" required value="${formState.lastName}">
                  </div>
                  <div class="field">
                    <label for="tdPhone">${t("form.phone")}</label>
                    <input type="tel" id="tdPhone" dir="ltr" required value="${formState.phone}">
                  </div>
                  <div class="field">
                    <label for="tdEmail">${t("form.email")}</label>
                    <input type="email" id="tdEmail" dir="ltr" required value="${formState.email}" placeholder="name@example.com">
                  </div>
                  <div class="field">
                    <label for="tdDate">${t("as.date")}</label>
                    <input type="date" id="tdDate" value="${formState.date}">
                  </div>
                  <div class="field">
                    <label for="tdTime">${t("as.time")}</label>
                    <select id="tdTime">
                      <option value="${t("as.t1")}">${t("as.t1")}</option>
                      <option value="${t("as.t2")}">${t("as.t2")}</option>
                      <option value="${t("as.t3")}">${t("as.t3")}</option>
                    </select>
                  </div>
                  <div class="field full">
                    <label for="tdBranch">${t("as.branch")}</label>
                    <select id="tdBranch">
                      <option value="damascus" ${formState.branch === "damascus" ? "selected" : ""}>${t("pdp.branchDam")}</option>
                      <option value="aleppo" ${formState.branch === "aleppo" ? "selected" : ""}>${t("pdp.branchAlp")}</option>
                    </select>
                  </div>
                  <div class="field full">
                    <div class="wizard-form-actions">
                      <button type="submit" class="btn btn-wa">${t("td.submit")}</button>
                      <button type="button" class="btn btn-outline" id="tdBackBtn">${t("td.backBtn")}</button>
                    </div>
                  </div>
                </div>
                <div class="form-feedback" id="tdFeedback" hidden></div>
              </form>
            </div>

            <aside class="wizard-summary-box">
              <img src="${url(sel.colors[0].img)}" alt="${selName}">
              <span class="eyebrow" style="color:#b7becb">${sel.brand}</span>
              <h3>${selName}</h3>
              <p class="ws-sub">${lang === "ar" ? sel.taglineAr : sel.taglineEn}</p>
              <div class="ws-rows">
                <div class="ws-row"><span>${t("cmp.specPower")}</span><strong class="num">${sel.hp} ${t("card.hp")}</strong></div>
                <div class="ws-row"><span>${t("cmp.specTorque")}</span><strong class="num">${sel.torque} ${t("card.nm")}</strong></div>
                <div class="ws-row"><span>${t("cmp.specDrive")}</span><strong>${lang === "ar" ? sel.driveAr : sel.driveEn}</strong></div>
                <div class="ws-row"><span>${t("cmp.specOffer")}</span><strong>${lang === "ar" ? sel.promoLabelAr : sel.promoLabelEn}</strong></div>
              </div>
              <a href="${url(`models/${sel.slug}/`)}" class="btn btn-outline-light btn-block">${t("card.details")}</a>
            </aside>
          </div>
        `}
      `;

      root.querySelectorAll("[data-wiz-step]").forEach((b) => {
        b.addEventListener("click", () => { step = Number(b.dataset.wizStep); render(); });
      });
      root.querySelectorAll("[data-td-cat]").forEach((b) => {
        b.addEventListener("click", () => { activeCat = b.dataset.tdCat; render(); });
      });
      root.querySelectorAll("[data-td-pick]").forEach((b) => {
        b.addEventListener("click", () => { selectedSlug = b.dataset.tdPick; render(); });
      });
      const nextBtn = root.querySelector("#tdNextBtn");
      if (nextBtn) nextBtn.addEventListener("click", () => { step = 2; render(); });
      const backBtn = root.querySelector("#tdBackBtn");
      if (backBtn) backBtn.addEventListener("click", () => { step = 1; render(); });

      const compChk = root.querySelector("#tdIsCompany");
      if (compChk) {
        compChk.addEventListener("change", () => {
          formState.isCompany = compChk.checked;
          const wrap = root.querySelector("#tdCompanyWrap");
          if (wrap) wrap.hidden = !compChk.checked;
        });
      }

      const form = root.querySelector("#tdForm");
      if (form) {
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const first = root.querySelector("#tdFirst").value.trim();
          const last = root.querySelector("#tdLast").value.trim();
          const phone = root.querySelector("#tdPhone").value.trim();
          const email = root.querySelector("#tdEmail").value.trim();
          const comp = formState.isCompany ? root.querySelector("#tdCompany").value.trim() : "";
          const date = root.querySelector("#tdDate").value || (lang === "ar" ? "أقرب موعد متاح" : "Earliest available");
          const slot = root.querySelector("#tdTime").value;
          const branch = root.querySelector("#tdBranch").value === "aleppo" ? t("pdp.branchAlp") : t("pdp.branchDam");

          fireConversion("Lead", { vehicle: selName, category: "Test Drive 2-Step" });
          const lines = lang === "ar"
            ? [
                "مرحباً فريق GWM سوريا (غسان عبود للسيارات)، أرغب بتأكيد حجز تجربة قيادة:",
                `- الموديل المختار: ${selName}`,
                comp ? `- الشركة / المؤسسة: ${comp}` : null,
                `- الاسم: ${first} ${last}`,
                `- الهاتف: ${phone}`,
                email ? `- البريد الإلكتروني: ${email}` : null,
                `- المعرض: ${branch}`,
                `- الموعد المفضّل: ${date} | ${slot}`,
                "(ملاحظة: طلب تجريبي مرسل من النسخة التفاعلية المقترحة لموقع GWM سوريا)"
              ]
            : [
                "Hello GWM Syria (Ghassan Aboud Automotive), I would like to confirm a test drive:",
                `- Selected Model: ${selName}`,
                comp ? `- Company / Org: ${comp}` : null,
                `- Name: ${first} ${last}`,
                `- Phone: ${phone}`,
                email ? `- Email: ${email}` : null,
                `- Showroom: ${branch}`,
                `- Preferred Slot: ${date} | ${slot}`,
                "(Note: Demo test-drive booking sent from the interactive redesign preview for GWM Syria)"
              ];
          const fb = root.querySelector("#tdFeedback");
          fb.hidden = false;
          fb.textContent = lang === "ar"
            ? "تم تجهيز ملخص حجز تجربة القيادة وفتح واتساب معرض دمشق."
            : "Your test drive summary is ready and opened in Damascus showroom WhatsApp.";
          window.open(buildWhatsAppLink(lines), "_blank", "noopener");
        });
      }
    };

    window._rerenderPage = render;
    render();
  }

  /* ================= 2-STEP GET A QUOTE WIZARD (/get-a-quote/) ================= */
  function initQuoteWizard() {
    const root = document.getElementById("quoteWizardRoot");
    if (!root) return;

    const params = new URLSearchParams(window.location.search);
    const paramSlug = params.get("model");
    const paramRate = params.get("rate");
    let step = paramSlug && DATA.vehicles.some((v) => v.slug === paramSlug) ? 2 : 1;
    let selectedSlug = DATA.vehicles.some((v) => v.slug === paramSlug) ? paramSlug : "tank-500";
    let financing = paramRate ? `murabaha-${paramRate}` : "murabaha-5";
    let activeCat = "all";
    let isCompany = false;

    const finList = () => [
      { id: "cash", label: t("qt.finCash") },
      { id: "murabaha-0", label: t("qt.fin0") },
      { id: "murabaha-5", label: t("qt.fin5") },
      { id: "murabaha-10", label: t("qt.fin10") },
      { id: "murabaha-15", label: t("qt.fin15") }
    ];

    const render = () => {
      const sel = DATA.vehicles.find((v) => v.slug === selectedSlug) || DATA.vehicles[0];
      const selName = lang === "ar" ? sel.nameAr : sel.nameEn;
      const finLabel = (finList().find((f) => f.id === financing) || finList()[0]).label;
      const filtered = DATA.vehicles.filter((v) => activeCat === "all" || v.cat === activeCat);
      const cats = [
        { id: "all", label: t("models.catAll") },
        ...DATA.categories.map((c) => ({ id: c.id, label: lang === "ar" ? c.nameAr : c.nameEn }))
      ];

      root.innerHTML = `
        <div class="wizard-stepper" role="tablist">
          <button type="button" class="wizard-step-tab ${step === 1 ? "active" : "done"}" data-q-step="1">
            <span>${wrapNums(t("qt.step1Title"))}</span>
            <span class="wizard-step-num num ltr">${step > 1 ? "OK" : "01 / 02"}</span>
          </button>
          <button type="button" class="wizard-step-tab ${step === 2 ? "active" : ""}" data-q-step="2">
            <span>${wrapNums(t("qt.step2Title"))}</span>
            <span class="wizard-step-num num ltr">02 / 02</span>
          </button>
        </div>

        ${step === 1 ? `
          <div style="margin-bottom:22px">
            <div class="calc-label-row" style="margin-bottom:10px"><span>${t("qt.finLabel")}</span></div>
            <div class="fin-options">
              ${finList().map((f) => `<button type="button" class="fin-opt ${f.id === financing ? "active" : ""}" data-q-fin="${f.id}">${wrapNums(f.label)}</button>`).join("")}
            </div>
          </div>

          <div class="filter-bar">
            <div class="filter-pills">
              ${cats.map((c) => `<button type="button" class="filter-pill ${c.id === activeCat ? "active" : ""}" data-q-cat="${c.id}">${c.label}</button>`).join("")}
            </div>
          </div>

          <div class="picker-grid">
            ${filtered.map((v) => `
              <button type="button" class="pick-card ${v.slug === selectedSlug ? "active" : ""}" data-q-pick="${v.slug}">
                <div class="pick-card-top">
                  <span class="v-brand-tag">${v.brand}</span>
                  <span class="v-promo-tag ${v.promoRate <= 10 ? "crimson" : "bronze"}">${wrapNums(lang === "ar" ? v.promoLabelAr : v.promoLabelEn)}</span>
                </div>
                <img src="${url(v.colors[0].img)}" alt="${lang === "ar" ? v.nameAr : v.nameEn}" loading="lazy">
                <strong>${lang === "ar" ? v.nameAr : v.nameEn}</strong>
                <span class="pick-meta"><span class="num">${v.hp}</span> ${t("card.hp")} | <span class="num">${v.torque}</span> ${t("card.nm")}</span>
              </button>
            `).join("")}
          </div>

          <div class="wizard-step1-bar">
            <div class="wizard-selected-preview">
              <img src="${url(sel.colors[0].img)}" alt="${selName}">
              <div>
                <h3>${selName}</h3>
                <p>${finLabel}</p>
              </div>
            </div>
            <button type="button" class="btn btn-wa" id="qNextBtn">${t("td.nextBtn")}</button>
          </div>
        ` : `
          <div class="two-col-layout">
            <div class="form-card">
              <span class="eyebrow">${t("qt.step2Title")}</span>
              <h2>${selName}</h2>
              <p>${finLabel}</p>
              <form id="qForm">
                <div class="form-grid">
                  <div class="field full">
                    <label class="checkbox-row">
                      <input type="checkbox" id="qIsCompany" ${isCompany ? "checked" : ""}>
                      <span>${t("form.isCompany")}</span>
                    </label>
                  </div>
                  <div class="field full" id="qCompanyWrap" ${isCompany ? "" : "hidden"}>
                    <label for="qCompany">${t("form.companyName")}</label>
                    <input type="text" id="qCompany">
                  </div>
                  <div class="field">
                    <label for="qFirst">${t("form.firstName")}</label>
                    <input type="text" id="qFirst" required>
                  </div>
                  <div class="field">
                    <label for="qLast">${t("form.lastName")}</label>
                    <input type="text" id="qLast" required>
                  </div>
                  <div class="field">
                    <label for="qPhone">${t("form.phone")}</label>
                    <input type="tel" id="qPhone" dir="ltr" required value="+963 ">
                  </div>
                  <div class="field">
                    <label for="qEmail">${t("form.email")}</label>
                    <input type="email" id="qEmail" dir="ltr" required placeholder="name@example.com">
                  </div>
                  <div class="field full">
                    <label for="qNotes">${t("form.message")}</label>
                    <textarea id="qNotes" rows="3"></textarea>
                  </div>
                  <div class="field full">
                    <div class="wizard-form-actions">
                      <button type="submit" class="btn btn-wa">${t("qt.submit")}</button>
                      <button type="button" class="btn btn-outline" id="qBackBtn">${t("td.backBtn")}</button>
                    </div>
                  </div>
                </div>
                <div class="form-feedback" id="qFeedback" hidden></div>
              </form>
            </div>

            <aside class="wizard-summary-box">
              <img src="${url(sel.colors[0].img)}" alt="${selName}">
              <span class="eyebrow" style="color:#b7becb">${sel.brand}</span>
              <h3>${selName}</h3>
              <p class="ws-sub">${lang === "ar" ? sel.taglineAr : sel.taglineEn}</p>
              <div class="ws-rows">
                <div class="ws-row"><span>${t("qt.finLabel")}</span><strong>${finLabel}</strong></div>
                <div class="ws-row"><span>${t("cmp.specPower")}</span><strong class="num">${sel.hp} ${t("card.hp")}</strong></div>
                <div class="ws-row"><span>${t("cmp.specTorque")}</span><strong class="num">${sel.torque} ${t("card.nm")}</strong></div>
                <div class="ws-row"><span>${t("cmp.specDrive")}</span><strong>${lang === "ar" ? sel.driveAr : sel.driveEn}</strong></div>
              </div>
              <a href="mailto:${DATA.brand.email}?subject=${encodeURIComponent(`GWM Syria Quote Request: ${sel.nameEn} (${finLabel})`)}" class="btn btn-outline-light btn-block">${t("qt.emailBtn")}</a>
            </aside>
          </div>
        `}
      `;

      root.querySelectorAll("[data-q-step]").forEach((b) => {
        b.addEventListener("click", () => { step = Number(b.dataset.qStep); render(); });
      });
      root.querySelectorAll("[data-q-cat]").forEach((b) => {
        b.addEventListener("click", () => { activeCat = b.dataset.qCat; render(); });
      });
      root.querySelectorAll("[data-q-fin]").forEach((b) => {
        b.addEventListener("click", () => { financing = b.dataset.qFin; render(); });
      });
      root.querySelectorAll("[data-q-pick]").forEach((b) => {
        b.addEventListener("click", () => {
          selectedSlug = b.dataset.qPick;
          const v = DATA.vehicles.find((x) => x.slug === selectedSlug);
          if (v && [0, 5, 10, 15].includes(v.promoRate)) financing = `murabaha-${v.promoRate}`;
          render();
        });
      });

      const nextBtn = root.querySelector("#qNextBtn");
      if (nextBtn) nextBtn.addEventListener("click", () => { step = 2; render(); });
      const backBtn = root.querySelector("#qBackBtn");
      if (backBtn) backBtn.addEventListener("click", () => { step = 1; render(); });

      const compChk = root.querySelector("#qIsCompany");
      if (compChk) {
        compChk.addEventListener("change", () => {
          isCompany = compChk.checked;
          const wrap = root.querySelector("#qCompanyWrap");
          if (wrap) wrap.hidden = !isCompany;
        });
      }

      const form = root.querySelector("#qForm");
      if (form) {
        form.addEventListener("submit", (e) => {
          e.preventDefault();
          const first = root.querySelector("#qFirst").value.trim();
          const last = root.querySelector("#qLast").value.trim();
          const phone = root.querySelector("#qPhone").value.trim();
          const email = root.querySelector("#qEmail").value.trim();
          const comp = isCompany ? root.querySelector("#qCompany").value.trim() : "";
          const notes = root.querySelector("#qNotes").value.trim();

          fireConversion("Lead", { vehicle: selName, category: "Get A Quote 2-Step" });
          const lines = lang === "ar"
            ? [
                "مرحباً فريق GWM سوريا (غسان عبود للسيارات)، أرغب بطلب عرض سعر رسمي ومزيد من التفاصيل:",
                `- الموديل المطلوب: ${selName}`,
                `- برنامج التمويل المفضّل: ${finLabel}`,
                comp ? `- الشركة / المؤسسة: ${comp}` : null,
                `- الاسم: ${first} ${last}`,
                `- الهاتف: ${phone}`,
                email ? `- البريد الإلكتروني: ${email}` : null,
                notes ? `- ملاحظات: ${notes}` : null,
                "(ملاحظة: طلب عرض سعر تجريبي من النسخة التفاعلية المقترحة لموقع GWM سوريا)"
              ]
            : [
                "Hello GWM Syria (Ghassan Aboud Automotive), I would like to request an official quote and full details:",
                `- Requested Model: ${selName}`,
                `- Preferred Financing: ${finLabel}`,
                comp ? `- Company / Org: ${comp}` : null,
                `- Name: ${first} ${last}`,
                `- Phone: ${phone}`,
                email ? `- Email: ${email}` : null,
                notes ? `- Notes: ${notes}` : null,
                "(Note: Demo quote inquiry sent from the interactive redesign preview for GWM Syria)"
              ];
          const fb = root.querySelector("#qFeedback");
          fb.hidden = false;
          fb.textContent = lang === "ar"
            ? "تم تجهيز طلب عرض السعر الرسمي وفتح محادثة واتساب المبيعات."
            : "Your official quote request is ready and opened in sales WhatsApp.";
          window.open(buildWhatsAppLink(lines), "_blank", "noopener");
        });
      }
    };

    window._rerenderPage = render;
    render();
  }

  /* ================= BRAND & ENGINEERING PAGES ================= */
  function initBrandPage() {
    const root = document.getElementById("brandPageRoot");
    if (!root) return;
    const pageKey = root.dataset.page;

    const render = () => {
      if (pageKey === "aboutGwm") {
        const p = DATA.brandPages.aboutGwm;
        root.innerHTML = `
          <section class="brand-hero">
            <img src="${url("assets/about-gwm-hero.webp")}" alt="GWM Global" class="brand-hero-bg" width="1440" height="665">
            <div class="brand-hero-scrim" aria-hidden="true"></div>
            <div class="container brand-hero-inner">
              <nav class="breadcrumb" aria-label="Breadcrumb">
                <a href="${url("")}">${t("nav.home")}</a><span>/</span><span>${t("nav.about")}</span><span>/</span><span>${t("nav.aboutGwm")}</span>
              </nav>
              <span class="eyebrow" style="color:#cfd4de">${lang === "ar" ? p.eyebrowAr : p.eyebrowEn}</span>
              <h1>${lang === "ar" ? p.titleAr : p.titleEn}</h1>
              <p>${lang === "ar" ? p.leadAr : p.leadEn}</p>
            </div>
            <div class="container brand-kpi-wrap">
              <div class="brand-kpi-strip">
                ${p.kpis.map((k) => `<div class="brand-kpi-cell"><strong class="num ltr">${k.val}</strong><span>${lang === "ar" ? k.ar : k.en}</span></div>`).join("")}
              </div>
            </div>
          </section>

          <section class="section section-light">
            <div class="container">
              <div class="editorial-prose" data-reveal>
                ${(lang === "ar" ? p.introAr : p.introEn).map((par) => `<p>${par}</p>`).join("")}
              </div>
            </div>
          </section>

          <section class="section section-stone">
            <div class="container">
              <div class="section-head" data-reveal>
                <div>
                  <span class="eyebrow">${lang === "ar" ? "الابتكار والبحث" : "GLOBAL R&D"}</span>
                  <h2 class="section-title">${lang === "ar" ? p.rdHeadAr : p.rdHeadEn}</h2>
                  <p class="section-sub">${lang === "ar" ? p.rdSubAr : p.rdSubEn}</p>
                </div>
                <a href="${url("innovation/")}" class="btn btn-outline">${t("nav.innovation")}</a>
              </div>
              <div class="feature-cards-3">
                ${p.rdBlocks.map((b, i) => `
                  <article class="feature-card" data-reveal style="--i:${i}">
                    <img src="${url(b.img)}" alt="${lang === "ar" ? b.titleAr : b.titleEn}" loading="lazy">
                    <div class="feature-card-body">
                      <span class="pillar-num num">${b.num}</span>
                      <h3>${lang === "ar" ? b.titleAr : b.titleEn}</h3>
                      <p>${lang === "ar" ? b.bodyAr : b.bodyEn}</p>
                    </div>
                  </article>
                `).join("")}
              </div>
            </div>
          </section>

          <section class="section section-light">
            <div class="container">
              <div class="section-head" data-reveal>
                <div>
                  <span class="eyebrow">${lang === "ar" ? "التصنيع والانتشار العالمي" : "GLOBAL FOOTPRINT"}</span>
                  <h2 class="section-title">${lang === "ar" ? p.mfgHeadAr : p.mfgHeadEn}</h2>
                </div>
                <a href="${url("models/")}" class="btn btn-dark">${t("home.viewAll")}</a>
              </div>
              <div class="heritage-media" data-reveal style="margin-bottom:28px">
                <img src="${url("assets/gwm-mfg-strategy.webp")}" alt="GWM Global Manufacturing Strategy" loading="lazy" style="aspect-ratio:21/8">
              </div>
              <div class="feature-cards-3">
                ${p.mfgBlocks.map((b, i) => `
                  <article class="feature-card" data-reveal style="--i:${i}">
                    <img src="${url(b.img)}" alt="${lang === "ar" ? b.titleAr : b.titleEn}" loading="lazy">
                    <div class="feature-card-body">
                      <span class="pillar-num num">${b.num}</span>
                      <h3>${lang === "ar" ? b.titleAr : b.titleEn}</h3>
                      <p>${lang === "ar" ? b.bodyAr : b.bodyEn}</p>
                    </div>
                  </article>
                `).join("")}
              </div>
            </div>
          </section>
        `;
      } else if (pageKey === "aboutUs") {
        const p = DATA.brandPages.aboutUs;
        root.innerHTML = `
          <section class="brand-hero">
            <img src="${url("assets/showroom-damascus.webp")}" alt="Ghassan Aboud Automotive Syria" class="brand-hero-bg" width="1440" height="810">
            <div class="brand-hero-scrim" aria-hidden="true"></div>
            <div class="container brand-hero-inner">
              <nav class="breadcrumb" aria-label="Breadcrumb">
                <a href="${url("")}">${t("nav.home")}</a><span>/</span><span>${t("nav.about")}</span><span>/</span><span>${t("nav.aboutUs")}</span>
              </nav>
              <span class="eyebrow" style="color:#cfd4de">${lang === "ar" ? p.eyebrowAr : p.eyebrowEn}</span>
              <h1>${lang === "ar" ? p.titleAr : p.titleEn}</h1>
              <p>${lang === "ar" ? p.leadAr : p.leadEn}</p>
            </div>
          </section>

          <section class="section section-light">
            <div class="container">
              <div class="heritage-grid" style="margin-bottom:44px">
                <div data-reveal style="--i:0">
                  <span class="eyebrow">${lang === "ar" ? "30+ عاماً من الخبرة" : "30+ YEARS HERITAGE"}</span>
                  <h2 class="section-title" style="margin-bottom:16px">${lang === "ar" ? p.welcomeTitleAr : p.welcomeTitleEn}</h2>
                  ${(lang === "ar" ? p.welcomeAr : p.welcomeEn).map((par) => `<p class="section-sub" style="margin-bottom:14px">${par}</p>`).join("")}
                  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:22px">
                    <a href="${url("contact/")}" class="btn btn-dark">${t("nav.contact")}</a>
                    <a href="${url("book-a-test-drive/")}" class="btn btn-wa">${t("nav.testDrive")}</a>
                  </div>
                </div>
                <div class="heritage-media" data-reveal style="--i:1">
                  <img src="${url("assets/showroom-damascus.webp")}" alt="Ghassan Aboud Automotive Damascus Showroom" loading="lazy">
                  <div class="heritage-caption">
                    <span>${t("pdp.branchDam")}</span>
                    <span class="ltr num">+963 942 000 884</span>
                  </div>
                </div>
              </div>

              <div class="two-col-layout" style="margin-bottom:44px">
                <div class="form-card" data-reveal style="--i:0">
                  <span class="eyebrow">01</span>
                  <h2>${lang === "ar" ? p.visionTitleAr : p.visionTitleEn}</h2>
                  <p style="margin:0;font-size:14.5px;line-height:1.8">${lang === "ar" ? p.visionAr : p.visionEn}</p>
                </div>
                <div class="form-card" data-reveal style="--i:1">
                  <span class="eyebrow">02</span>
                  <h2>${lang === "ar" ? p.missionTitleAr : p.missionTitleEn}</h2>
                  <p style="margin:0;font-size:14.5px;line-height:1.8">${lang === "ar" ? p.missionAr : p.missionEn}</p>
                </div>
              </div>

              <div class="section-head" data-reveal style="margin-bottom:18px">
                <div>
                  <span class="eyebrow">${lang === "ar" ? "القيم المؤسسية" : "CORE VALUES"}</span>
                  <h2 class="section-title">${lang === "ar" ? "قيم مجموعة غسان عبود للسيارات" : "Our Guiding Values"}</h2>
                  <p class="section-sub">${lang === "ar" ? p.valuesSubAr : p.valuesSubEn}</p>
                </div>
              </div>
              <div class="pillars-grid" style="margin-top:0">
                ${p.values.map((v, i) => `
                  <div class="pillar-card" data-reveal style="--i:${i}">
                    <span class="pillar-num num" style="display:block;margin-bottom:10px">${v.num}</span>
                    <h3>${lang === "ar" ? v.titleAr : v.titleEn}</h3>
                    <p>${lang === "ar" ? v.descAr : v.descEn}</p>
                  </div>
                `).join("")}
              </div>
            </div>
          </section>

          <section class="section section-stone">
            <div class="container">
              <div class="chairman-box" data-reveal>
                <div>
                  <span class="eyebrow" style="color:#b7becb">${lang === "ar" ? "كلمة القيادة" : "LEADERSHIP"}</span>
                  <h2>${lang === "ar" ? p.chairmanTitleAr : p.chairmanTitleEn}</h2>
                  ${(lang === "ar" ? p.chairmanAr : p.chairmanEn).map((par) => `<p>${par}</p>`).join("")}
                  <div class="chairman-sig">
                    <strong>${lang === "ar" ? p.chairmanNameAr : p.chairmanNameEn}</strong>
                    <span>${lang === "ar" ? p.chairmanRoleAr : p.chairmanRoleEn}</span>
                  </div>
                </div>
                <img src="${url("assets/ga-heritage-slide.webp")}" alt="Ghassan Aboud Automotive" loading="lazy">
              </div>
            </div>
          </section>
        `;
      } else if (pageKey === "technology") {
        const p = DATA.brandPages.technology;
        root.innerHTML = `
          <section class="brand-hero">
            <img src="${url("assets/h6-wide.webp")}" alt="GWM Technology" class="brand-hero-bg" width="1440" height="675">
            <div class="brand-hero-scrim" aria-hidden="true"></div>
            <div class="container brand-hero-inner">
              <nav class="breadcrumb" aria-label="Breadcrumb">
                <a href="${url("")}">${t("nav.home")}</a><span>/</span><span>${t("nav.about")}</span><span>/</span><span>${t("nav.technology")}</span>
              </nav>
              <span class="eyebrow" style="color:#cfd4de">${lang === "ar" ? p.eyebrowAr : p.eyebrowEn}</span>
              <h1>${lang === "ar" ? p.titleAr : p.titleEn}</h1>
              <p>${lang === "ar" ? p.leadAr : p.leadEn}</p>
            </div>
            <div class="container brand-kpi-wrap">
              <div class="brand-kpi-strip">
                ${p.kpis.map((k) => `<div class="brand-kpi-cell"><strong class="num ltr">${k.val}</strong><span>${lang === "ar" ? k.ar : k.en}</span></div>`).join("")}
              </div>
            </div>
          </section>

          <section class="section section-light">
            <div class="container">
              <div class="tech-stack">
                ${p.sections.map((s, idx) => `
                  <article class="tech-row ${idx % 2 === 1 ? "is-rev" : ""}" data-reveal style="--i:${idx}">
                    <div class="tech-row-media">
                      <img src="${url(s.img)}" alt="${lang === "ar" ? s.titleAr : s.titleEn}" loading="lazy">
                    </div>
                    <div class="tech-row-body">
                      <span class="eyebrow"><span class="num">${s.num}</span> | ${lang === "ar" ? s.tagAr : s.tagEn}</span>
                      <h2>${lang === "ar" ? s.titleAr : s.titleEn}</h2>
                      <p>${lang === "ar" ? s.bodyAr : s.bodyEn}</p>
                      <ul class="tech-bullets">
                        ${(lang === "ar" ? s.bulletsAr : s.bulletsEn).map((b) => `<li>${wrapNums(b)}</li>`).join("")}
                      </ul>
                    </div>
                  </article>
                `).join("")}
              </div>
            </div>
          </section>

          <section class="section section-stone">
            <div class="container">
              <div class="section-head" data-reveal>
                <div>
                  <span class="eyebrow">TANK / HAVAL / POER</span>
                  <h2 class="section-title">${lang === "ar" ? p.syriaPlatformsTitleAr : p.syriaPlatformsTitleEn}</h2>
                </div>
                <a href="${url("innovation/")}" class="btn btn-outline">${t("nav.innovation")}</a>
              </div>
              <div class="feature-cards-3">
                ${p.syriaPlatforms.map((pl, idx) => `
                  <article class="pillar-card" data-reveal style="--i:${idx};border:1px solid var(--border);border-top:3px solid var(--obsidian)">
                    <span class="pillar-num num" style="display:block;margin-bottom:8px">${pl.code}</span>
                    <h3 style="margin-bottom:8px">${lang === "ar" ? pl.titleAr : pl.titleEn}</h3>
                    <p style="margin-bottom:16px">${wrapNums(lang === "ar" ? pl.descAr : pl.descEn)}</p>
                    <a href="${url(pl.link)}" class="btn btn-dark btn-sm">${t("hero.ctaExplore")}</a>
                  </article>
                `).join("")}
              </div>
            </div>
          </section>
        `;
      } else if (pageKey === "innovation") {
        const p = DATA.brandPages.innovation;
        root.innerHTML = `
          <section class="brand-hero">
            <img src="${url("assets/innov-hero.webp")}" alt="GWM Innovation" class="brand-hero-bg" width="1440" height="513">
            <div class="brand-hero-scrim" aria-hidden="true"></div>
            <div class="container brand-hero-inner">
              <nav class="breadcrumb" aria-label="Breadcrumb">
                <a href="${url("")}">${t("nav.home")}</a><span>/</span><span>${t("nav.about")}</span><span>/</span><span>${t("nav.innovation")}</span>
              </nav>
              <span class="eyebrow" style="color:#cfd4de">${lang === "ar" ? p.eyebrowAr : p.eyebrowEn}</span>
              <h1>${lang === "ar" ? p.titleAr : p.titleEn}</h1>
              <p>${lang === "ar" ? p.leadAr : p.leadEn}</p>
            </div>
            <div class="container brand-kpi-wrap">
              <div class="brand-kpi-strip">
                ${p.kpis.map((k) => `<div class="brand-kpi-cell"><strong class="num ltr">${k.val}</strong><span>${lang === "ar" ? k.ar : k.en}</span></div>`).join("")}
              </div>
            </div>
          </section>

          <section class="section section-light">
            <div class="container">
              <div class="section-head" data-reveal>
                <div>
                  <span class="eyebrow">R&amp;D INVESTMENT</span>
                  <h2 class="section-title">${lang === "ar" ? p.investTitleAr : p.investTitleEn}</h2>
                  <p class="section-sub" style="max-width:860px">${wrapNums(lang === "ar" ? p.investBodyAr : p.investBodyEn)}</p>
                </div>
                <a href="${url("technology/")}" class="btn btn-outline">${t("nav.technology")}</a>
              </div>

              <div class="feature-cards-3">
                ${p.cards.map((c, idx) => `
                  <article class="feature-card" data-reveal style="--i:${idx % 3}">
                    <img src="${url(c.img)}" alt="${lang === "ar" ? c.titleAr : c.titleEn}" loading="lazy">
                    <div class="feature-card-body">
                      <span class="pillar-num num">${c.num}</span>
                      <h3>${lang === "ar" ? c.titleAr : c.titleEn}</h3>
                      <p>${wrapNums(lang === "ar" ? c.bodyAr : c.bodyEn)}</p>
                    </div>
                  </article>
                `).join("")}
              </div>
            </div>
          </section>
        `;
      }
    };

    window._rerenderPage = render;
    render();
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
        <tr><th>${t("cmp.specBrand")}</th><td class="tech-title">${a.brand}</td><td class="tech-title">${b.brand}</td></tr>
        <tr><th>${t("cmp.specOffer")}</th><td>${wrapNums(lang === "ar" ? a.promoLabelAr : a.promoLabelEn)}</td><td>${wrapNums(lang === "ar" ? b.promoLabelAr : b.promoLabelEn)}</td></tr>
        <tr><th>${t("cmp.specEngine")}</th><td>${lang === "ar" ? a.engineAr : a.engineEn}</td><td>${lang === "ar" ? b.engineAr : b.engineEn}</td></tr>
        <tr><th>${t("cmp.specPower")}</th><td class="${a.hp > b.hp ? "compare-win" : ""}"><span class="num">${a.hp}</span> ${t("card.hp")}</td><td class="${b.hp > a.hp ? "compare-win" : ""}"><span class="num">${b.hp}</span> ${t("card.hp")}</td></tr>
        <tr><th>${t("cmp.specTorque")}</th><td class="${a.torque > b.torque ? "compare-win" : ""}"><span class="num">${a.torque}</span> ${t("card.nm")}</td><td class="${b.torque > a.torque ? "compare-win" : ""}"><span class="num">${b.torque}</span> ${t("card.nm")}</td></tr>
        <tr><th>${t("cmp.specTrans")}</th><td>${lang === "ar" ? a.transAr : a.transEn}</td><td>${lang === "ar" ? b.transAr : b.transEn}</td></tr>
        <tr><th>${t("cmp.specDrive")}</th><td>${lang === "ar" ? a.driveAr : a.driveEn}</td><td>${lang === "ar" ? b.driveAr : b.driveEn}</td></tr>
        <tr><th>${t("cmp.specSeats")}</th><td class="${a.seats > b.seats ? "compare-win" : ""}"><span class="num">${a.seats}</span> ${t("card.seats")}</td><td class="${b.seats > a.seats ? "compare-win" : ""}"><span class="num">${b.seats}</span> ${t("card.seats")}</td></tr>
        <tr><th>${t("cmp.specFuel")}</th><td>${lang === "ar" ? a.fuelAr : a.fuelEn}</td><td>${lang === "ar" ? b.fuelAr : b.fuelEn}</td></tr>
        <tr>
          <th>${t("cmp.specAction")}</th>
          <td><div style="display:flex;gap:8px;flex-wrap:wrap"><a href="${url(`models/${a.slug}/`)}" class="btn btn-dark btn-xs">${t("card.details")}</a><button type="button" class="btn btn-wa btn-xs" data-quick-wa="${a.slug}">${t("card.wa")}</button></div></td>
          <td><div style="display:flex;gap:8px;flex-wrap:wrap"><a href="${url(`models/${b.slug}/`)}" class="btn btn-dark btn-xs">${t("card.details")}</a><button type="button" class="btn btn-wa btn-xs" data-quick-wa="${b.slug}">${t("card.wa")}</button></div></td>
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
      grid.innerHTML = list.map((v, idx) => renderVehicleCard(v, [carA, carB], idx)).join("");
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
      if (SCROLL) SCROLL.scrollToTarget("#compareSection");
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
    let calcRate = [0, 5, 10, 15].includes(v.promoRate) ? v.promoRate : 5;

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
      const isPromoCrimson = v.promoRate <= 10;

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

            <div class="pdp-highlights" data-reveal>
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
                  <div class="calc-label-row"><span>${t("pdp.rateLabel")}</span></div>
                  <div class="rate-pills rate-pills-4">
                    ${[0, 5, 10, 15].map((rt) => `
                      <button type="button" class="rate-pill ${calcRate === rt ? "active" : ""}" data-pdp-rate="${rt}">
                        <span class="num">${rt}%</span>
                      </button>
                    `).join("")}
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
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
                <a href="${url(`book-a-test-drive/?model=${v.slug}`)}" class="btn btn-dark btn-sm">${t("offers.ctaTest")}</a>
                <a href="${url(`get-a-quote/?model=${v.slug}&rate=${calcRate}`)}" class="btn btn-outline btn-sm">${t("nav.getQuote")}</a>
              </div>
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
        relGrid.innerHTML = related.map((x, idx) => renderVehicleCard(x, [], idx)).join("");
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
      const first = document.getElementById("asFirstName").value.trim();
      const last = document.getElementById("asLastName").value.trim();
      const email = document.getElementById("asEmail").value.trim();
      const phone = document.getElementById("asPhone").value.trim();
      const model = modelSel.value;
      const srv = document.getElementById("asService").value;
      const date = document.getElementById("asDate").value || (lang === "ar" ? "أقرب موعد متاح" : "Earliest available");
      const slot = document.getElementById("asTime").value;
      const plate = document.getElementById("asPlate").value.trim();
      const branch = document.getElementById("asBranch").value;
      const notes = document.getElementById("asNotes").value.trim();

      fireConversion("Schedule", { vehicle: model, category: "After-Sales" });
      const lines = lang === "ar"
        ? [
            "مرحباً مركز خدمات ما بعد البيع GWM سوريا (غسان عبود للسيارات)، أرغب بحجز موعد صيانة:",
            `- الاسم: ${first} ${last}`,
            email ? `- البريد الإلكتروني: ${email}` : null,
            phone ? `- رقم التواصل: ${phone}` : null,
            `- طراز المركبة: ${model}`,
            plate ? `- رقم اللوحة / الشاسيه: ${plate}` : null,
            `- نوع الخدمة: ${srv}`,
            `- المركز: ${branch}`,
            `- التاريخ والوقت المفضّل: ${date} | ${slot}`,
            notes ? `- ملاحظات إضافية: ${notes}` : null,
            "(ملاحظة: حجز تجريبي من النسخة التفاعلية المقترحة لموقع GWM سوريا)"
          ]
        : [
            "Hello GWM Syria After-Sales (Ghassan Aboud Automotive), I would like to book a service appointment:",
            `- Name: ${first} ${last}`,
            email ? `- Email: ${email}` : null,
            phone ? `- Phone: ${phone}` : null,
            `- Vehicle Model: ${model}`,
            plate ? `- Plate / VIN: ${plate}` : null,
            `- Service Type: ${srv}`,
            `- Center: ${branch}`,
            `- Preferred Date & Time: ${date} | ${slot}`,
            notes ? `- Notes: ${notes}` : null,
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

  /* ================= CONTACT & SHOWROOM PAGE (/contact/ & /showroom/) ================= */
  function initShowroom() {
    const cardsWrap = document.getElementById("showroomCards");
    if (!cardsWrap) return;

    const modelSel = document.getElementById("shModel");
    const render = () => {
      cardsWrap.innerHTML = DATA.showrooms.map((sh, idx) => `
        <article class="showroom-card" data-reveal style="--i:${idx}">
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

    const compChk = document.getElementById("shIsCompany");
    const compWrap = document.getElementById("shCompanyWrap");
    if (compChk && compWrap) {
      compChk.addEventListener("change", () => { compWrap.hidden = !compChk.checked; });
    }

    const form = document.getElementById("showroomQuoteForm");
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const first = document.getElementById("shFirstName").value.trim();
        const last = document.getElementById("shLastName").value.trim();
        const email = document.getElementById("shEmail").value.trim();
        const phone = document.getElementById("shPhone").value.trim();
        const company = compChk && compChk.checked ? document.getElementById("shCompany").value.trim() : "";
        const model = modelSel.value;
        const branch = document.getElementById("shBranch").value;
        const notes = document.getElementById("shNotes").value.trim();

        fireConversion("Lead", { vehicle: model, category: "Contact Us Form" });
        const lines = lang === "ar"
          ? [
              "مرحباً فريق GWM سوريا (غسان عبود للسيارات)، أرغب بالتواصل معكم:",
              company ? `- الشركة / المؤسسة: ${company}` : null,
              `- الاسم: ${first} ${last}`,
              `- البريد الإلكتروني: ${email}`,
              `- الهاتف: ${phone}`,
              `- الطراز المطلوب: ${model}`,
              `- المعرض: ${branch}`,
              notes ? `- الرسالة: ${notes}` : null,
              "(ملاحظة: رسالة تجريبية من النسخة التفاعلية المقترحة لموقع GWM سوريا)"
            ]
          : [
              "Hello GWM Syria Team (Ghassan Aboud Automotive), I would like to get in touch:",
              company ? `- Company / Org: ${company}` : null,
              `- Name: ${first} ${last}`,
              `- Email: ${email}`,
              `- Phone: ${phone}`,
              `- Model of Interest: ${model}`,
              `- Showroom: ${branch}`,
              notes ? `- Message: ${notes}` : null,
              "(Note: Demo inquiry sent from the interactive redesign preview for GWM Syria)"
            ];
        const fb = document.getElementById("shFeedback");
        fb.hidden = false;
        fb.textContent = lang === "ar"
          ? "تم تجهيز رسالتك وفتح محادثة واتساب فريق GWM سوريا."
          : "Your inquiry is ready and opened in GWM Syria WhatsApp.";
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
      if (SCROLL) SCROLL.refreshAll();
    });
  }

  applyStaticI18n();
  initHome();
  initOffersPage();
  initTestDriveWizard();
  initQuoteWizard();
  initBrandPage();
  initModelsPage();
  initVehicleDetail();
  initAfterSales();
  initShowroom();
})();
