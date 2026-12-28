/* Single-rAF Scroll Engine (Lenis + pinProgress + drive + reveals + fitText) */
(() => {
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const range = (v, a, b) => clamp((v - a) / (b - a));
  const smoothstep = (t) => t * t * (3 - 2 * t);
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  function pinProgress(el) {
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight;
    const span = Math.max(1, rect.height - vh);
    return { p: clamp(-rect.top / span), rect, vh };
  }

  const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reducedMotion = mqReduced.matches;
  const subscribers = new Set();
  const forceCallbacks = new Set();
  let lenis = null;
  let rafId = 0;

  function startScroll() {
    if (!reducedMotion && typeof window.Lenis === "function") {
      lenis = new window.Lenis({
        lerp: 0.09,
        smoothWheel: true,
        wheelMultiplier: 0.92
      });
    }

    const loop = (time) => {
      if (lenis) lenis.raf(time);
      subscribers.forEach((fn) => fn(time));
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);

    mqReduced.addEventListener("change", (e) => {
      reducedMotion = e.matches;
      if (reducedMotion && lenis) {
        lenis.destroy();
        lenis = null;
      } else if (!reducedMotion && !lenis && typeof window.Lenis === "function") {
        lenis = new window.Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.92 });
      }
      refreshAll();
    });

    window.addEventListener("resize", () => refreshAll(), { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      if (lenis) {
        lenis.destroy();
        lenis = null;
      }
    };
  }

  function onFrame(fn) {
    subscribers.add(fn);
    return () => subscribers.delete(fn);
  }

  function drive(section, render) {
    if (!section) return () => {};
    let last = -1;
    const tick = () => {
      const { p, rect, vh } = pinProgress(section);
      if (rect.bottom < -vh * 0.25 || rect.top > vh * 1.25) return;
      if (Math.abs(p - last) < 0.00005) return;
      last = p;
      render(p, rect, vh);
    };
    const force = () => {
      last = -1;
      const { p, rect, vh } = pinProgress(section);
      last = p;
      render(p, rect, vh);
    };
    forceCallbacks.add(force);
    const unsub = onFrame(tick);
    force();
    return () => {
      forceCallbacks.delete(force);
      unsub();
    };
  }

  function refreshAll() {
    forceCallbacks.forEach((fn) => fn());
  }

  function scrollToTarget(targetOrY, opts = {}) {
    if (typeof targetOrY === "number") {
      if (lenis) lenis.scrollTo(targetOrY, { duration: opts.duration ?? 1.25 });
      else window.scrollTo({ top: targetOrY, behavior: reducedMotion ? "auto" : "smooth" });
      return;
    }
    const el = typeof targetOrY === "string" ? document.querySelector(targetOrY) : targetOrY;
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: opts.duration ?? 1.35, offset: opts.offset ?? -72 });
    else el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  }

  /* Reveals visible without JS: .js class added inline in <head> before CSS */
  function watchReveals(root = document) {
    const showAll = () => {
      root.querySelectorAll("[data-reveal]").forEach((el) => el.classList.add("is-in"));
    };
    if (reducedMotion || !("IntersectionObserver" in window)) {
      showAll();
      return () => {};
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.01 }
    );
    const scan = () => {
      root.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.96 && r.bottom > 0) {
          el.classList.add("is-in");
        } else {
          io.observe(el);
        }
      });
    };
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(root === document ? document.body : root, { childList: true, subtree: true });
    // Safety net: ensure reveals already scrolled past are always visible
    const unsubScroll = onFrame(() => {
      root.querySelectorAll("[data-reveal]:not(.is-in)").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.96) {
          el.classList.add("is-in");
          io.unobserve(el);
        }
      });
    });
    return () => {
      mo.disconnect();
      io.disconnect();
      unsubScroll();
    };
  }

  /* Measured edge-to-edge closing wordmark */
  function fitText(el) {
    if (!el || !el.parentElement) return () => {};
    const parent = el.parentElement;
    const PROBE = 100;
    const fit = () => {
      el.style.fontSize = `${PROBE}px`;
      const cs = getComputedStyle(parent);
      const available = parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      const natural = el.offsetWidth;
      if (natural > 0 && available > 0) {
        el.style.fontSize = `${(PROBE * available) / natural}px`;
      }
    };
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    const ro = new ResizeObserver(fit);
    ro.observe(parent);
    return () => ro.disconnect();
  }

  /* Global reading progress hairline + brand hero parallax + smooth hash links */
  function initGlobalChromeMotion() {
    const bar = document.getElementById("scrollProgressBar");
    const header = document.getElementById("siteHeader");
    const isHome = document.body.classList.contains("is-home");
    let lastScrollY = -1;

    onFrame(() => {
      const sy = window.scrollY;
      if (Math.abs(sy - lastScrollY) < 0.5) return;
      lastScrollY = sy;

      if (bar) {
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        bar.style.transform = `scaleX(${clamp(sy / max)})`;
      }
      if (header && isHome) {
        header.classList.toggle("is-scrolled", sy > 40);
      }

      // Subtle parallax on inner brand heroes (.brand-hero-bg)
      if (!reducedMotion) {
        const bg = document.querySelector(".brand-hero-bg");
        if (bg) {
          const hero = bg.parentElement;
          const r = hero.getBoundingClientRect();
          if (r.bottom > 0 && r.top < window.innerHeight) {
            const prog = clamp(-r.top / Math.max(1, r.height));
            bg.style.transform = `translate3d(0, ${lerp(0, 14, prog)}%, 0) scale(${lerp(1.06, 1.13, prog)})`;
          }
        }
      }
    });

    // Smooth anchor glide through Lenis
    document.addEventListener("click", (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const hash = a.getAttribute("href");
      if (!hash || hash.length < 2) return;
      const target = document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      scrollToTarget(target);
      history.replaceState(null, "", hash);
    });

    // Fit any edge-to-edge closing wordmarks
    document.querySelectorAll("[data-fit-wordmark]").forEach((el) => fitText(el));
  }

  window.GWM_SCROLL = {
    clamp,
    lerp,
    range,
    smoothstep,
    easeOutCubic,
    pinProgress,
    startScroll,
    onFrame,
    drive,
    refreshAll,
    scrollToTarget,
    watchReveals,
    fitText,
    isReduced: () => reducedMotion
  };

  startScroll();
  initGlobalChromeMotion();
  watchReveals(document);
})();
