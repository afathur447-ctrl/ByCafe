/* ==========================================================================
   BYCAFE — MOTION LAYER (versi ringan)
   - Lenis                : smooth scroll (window untuk halaman publik, area utama untuk halaman POS)
   - GSAP + ScrollTrigger : pemicu scroll untuk judul (h1/h2) dan kartu
   - Motion (motion.dev)  : animasi masuk + hover (judul & sidebar)
   Prinsip performa: hanya animasi transform + opacity (tanpa blur/filter),
   tanpa will-change permanen, tanpa backdrop-filter pada elemen yang ikut ter-scroll.
   Jika library gagal dimuat (offline), halaman tetap tampil normal.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;

  /* ---- CSS performa: aktif di semua halaman (juga bila library gagal dimuat) ---- */
  var css = document.createElement('style');
  css.textContent =
    /* blur di belakang elemen yang ikut ter-scroll = digambar ulang tiap frame → diganti warna solid yang hampir identik */
    'header{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:rgba(251,249,245,.97)!important}' +
    'header.navbar-scroll{background:rgba(255,255,255,.98)!important}' +
    '.badge-gambar,.story-badge,.pos-card-badge,.modal-overlay{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}' +
    '.badge-gambar{background:rgba(255,255,255,.96)!important}' +
    '.story-badge{background:rgba(18,56,44,.94)!important}' +
    '.pos-card-badge{background:rgba(18,56,44,.94)!important;color:#f4e66a!important}' +
    '.modal-overlay{background:rgba(18,56,44,.66)!important}' +
    '.glass-card{will-change:auto!important}' +
    /* dasar animasi judul + Lenis */
    '.bc-pre{opacity:0}' +
    'html.lenis,html.lenis body{height:auto}.lenis.lenis-smooth{scroll-behavior:auto!important}' +
    '.lenis.lenis-stopped{overflow:hidden}[data-bc-scroll]{scroll-behavior:auto!important}';
  document.head.appendChild(css);

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;   // layar sentuh: scroll native sudah halus
  if (reduce) return;                                  // hormati preferensi "kurangi gerakan"

  /* ---- Library dimuat ASYNC dari CDN: halaman & sidebar TIDAK menunggu download library ---- */
  var CDN = {
    gsap: 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
    st: 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js',
    lenis: 'https://cdn.jsdelivr.net/npm/lenis@1.1.20/dist/lenis.min.js',
    motion: 'https://cdn.jsdelivr.net/npm/motion@11.18.2/dist/motion.js'
  };
  function load(src) {
    return new Promise(function (resolve) {
      var el = document.createElement('script');
      el.src = src; el.async = true; el.onload = el.onerror = function () { resolve(); };
      document.head.appendChild(el);
    });
  }
  root.classList.add('bc-motion-on');                  // rail disembunyikan sebentar untuk animasi masuk
  setTimeout(function () { root.classList.remove('bc-motion-on'); }, 1200);   // jangan pernah menunggu CDN lebih lama

  Promise.all([load(CDN.gsap).then(function () { return load(CDN.st); }), load(CDN.lenis), load(CDN.motion)])
    .then(function () {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
    });

  function boot() {
  var late = performance.now() > 1500;                 // library tiba terlambat (jaringan lambat) → jangan animasi ulang yang sudah tampil
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var hasLenis = typeof window.Lenis === 'function';
  var Mo = window.Motion || {};
  var animate = Mo.animate, hover = Mo.hover, stagger = Mo.stagger;
  var hasMotion = typeof animate === 'function';
  var EASE = [0.22, 1, 0.36, 1];

  if (hasGsap) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ limitCallbacks: true, ignoreMobileResize: true });
  }

  /* ---------------------------------------------------------------- Lenis */
  var MAIN_SEL = '.pos-main-content, .dashboard-main, .kelola-main, .trx-main, .karyawan-main, .profil-main';
  var INNER_SEL = '.pos-catalog-scroll, .order-items-list';   // panel scroll di kasir
  var lenises = [];
  var scrollerEl = null;                                        // null = window

  function scrollable(el) {
    var o = getComputedStyle(el).overflowY;
    return o === 'auto' || o === 'scroll';
  }

  // Elemen yang punya scroll sendiri (modal, tabel, peta) dibiarkan scroll native.
  function preventFor(wrapper) {
    return function (node) {
      var n = node;
      while (n && n !== wrapper && n !== document.body && n !== document.documentElement) {
        if (n.nodeType === 1) {
          if (n.hasAttribute('data-lenis-prevent') || n.classList.contains('leaflet-container')) return true;
          if (n.scrollHeight > n.clientHeight + 1 && scrollable(n)) return true;
        }
        n = n.parentElement;
      }
      return false;
    };
  }

  function makeLenis(wrapper) {
    var opts = { lerp: 0.11, smoothWheel: true, wheelMultiplier: 1, allowNestedScroll: true };
    if (wrapper) {
      opts.wrapper = wrapper; opts.content = wrapper;
      wrapper.setAttribute('data-bc-scroll', '');
      wrapper.style.scrollBehavior = 'auto';
    } else {
      opts.anchors = true;
      root.style.scrollBehavior = 'auto';
    }
    opts.prevent = preventFor(wrapper || root);
    var l = new Lenis(opts);
    lenises.push(l);

    // Tinggi konten berubah saat data dimuat / tab diganti / sidebar dibuka → hitung ulang batas scroll.
    // (Tanpa ini Lenis memakai tinggi lama dan scroll bisa tertahan sebelum dasar halaman.)
    if (wrapper && window.MutationObserver) {
      var queued = false;
      new MutationObserver(function () {
        if (queued) return; queued = true;
        setTimeout(function () { queued = false; l.resize(); }, 180);
      }).observe(wrapper, { childList: true, subtree: true });
    }
    window.addEventListener('resize', function () { l.resize(); });
    return l;
  }

  function startSmoothScroll() {
    if (!hasLenis || coarse) return;
    var main = document.querySelector(MAIN_SEL);
    if (main) {
      if (scrollable(main)) { scrollerEl = main; makeLenis(main); }
      document.querySelectorAll(INNER_SEL).forEach(function (el) { if (scrollable(el)) makeLenis(el); });
    } else {
      makeLenis(null);                                   // halaman publik (home, menu)
    }
    if (!lenises.length) return;
    var tick = function (t) { for (var i = 0; i < lenises.length; i++) lenises[i].raf(t); };
    if (hasGsap) gsap.ticker.add(function (t) { tick(t * 1000); });
    else (function loop(t) { tick(t); requestAnimationFrame(loop); })(0);
    window.addEventListener('load', function () { lenises.forEach(function (l) { l.resize(); }); });
  }

  /* --------------------------------------------- Judul: ScrollTrigger + Motion */
  function visible(el) {
    return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
  }

  function inView(el) { return el.getBoundingClientRect().top < window.innerHeight * 0.94; }

  function setupTitles() {
    if (!hasGsap || !hasMotion) return;
    var titles = Array.prototype.filter.call(document.querySelectorAll('h1, h2'), function (el) {
      return !el.closest('#sidebarContainer, [data-no-motion], .modal, [class*="modal"], [role="dialog"], dialog') && visible(el) && !(late && inView(el));
    });
    titles.forEach(function (el) {
      el.classList.add('bc-pre');
      ScrollTrigger.create({
        trigger: el,
        scroller: scrollerEl || undefined,
        start: 'top 94%',
        once: true,
        onEnter: function () {
          // animasi masuk (Motion) — hanya opacity + transform, dipicu ScrollTrigger (GSAP)
          var a = animate(el, { opacity: [0, 1], y: [22, 0] }, { duration: 0.7, ease: EASE });
          var done = function () { el.classList.remove('bc-pre'); };
          if (a && a.finished) a.finished.then(done, done); else done();
        }
      });
      if (typeof hover === 'function' && !coarse) {
        hover(el, function () {
          animate(el, { x: 8 }, { type: 'spring', stiffness: 320, damping: 22 });
          return function () { animate(el, { x: 0 }, { type: 'spring', stiffness: 280, damping: 24 }); };
        });
      }
    });
  }

  /* ---------------------------------------------- Kartu: ScrollTrigger (GSAP) */
  function setupCards() {
    if (!hasGsap) return;
    var sel = '.stats-card-v16, .shift-kpi-card, .card-panel-figma, .card-table-wrap, .card-history-table, .pay-method-card, .order-location-card';
    var cards = Array.prototype.filter.call(document.querySelectorAll(sel), function (el) {
      return !el.closest('#sidebarContainer, .modal, [class*="modal"], [role="dialog"]') && visible(el) && !(late && inView(el));
    });
    if (!cards.length) return;
    gsap.set(cards, { opacity: 0, y: 26, transition: 'none' });
    ScrollTrigger.batch(cards, {
      scroller: scrollerEl || undefined,
      start: 'top 96%',
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, {
          opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.06, overwrite: true,
          clearProps: 'opacity,transform,transition'
        });
      }
    });
  }

  /* ------------------------------------------------------ Sidebar (Motion) */
  function setupSidebar() {
    var rail = document.getElementById('bcRail');
    if (!rail || rail.getAttribute('data-bc-motion')) return;
    rail.setAttribute('data-bc-motion', '1');
    if (!hasMotion || late) { rail.classList.add('bc-in'); root.classList.remove('bc-motion-on'); if (!hasMotion) return; }

    if (!late) {
      var a = animate(rail, { opacity: [0, 1], x: [-48, 0] }, { duration: 0.6, ease: EASE });
      var ready = function () { rail.classList.add('bc-in'); root.classList.remove('bc-motion-on'); };
      if (a && a.finished) a.finished.then(ready, ready); else ready();

      var rows = rail.querySelectorAll('.bc-brand, .bc-item, .bc-sep, .bc-profile');
      animate(rows, { opacity: [0, 1], x: [-18, 0] },
        { duration: 0.5, ease: EASE, delay: stagger ? stagger(0.04, { startDelay: 0.15 }) : 0.15 });
    }

    if (typeof hover !== 'function' || coarse) return;
    hover(rail.querySelectorAll('.bc-link'), function (link) {
      var ico = link.querySelector('.bc-ico');
      if (ico) animate(ico, { scale: 1.18, rotate: -8 }, { type: 'spring', stiffness: 420, damping: 16 });
      return function () { if (ico) animate(ico, { scale: 1, rotate: 0 }, { type: 'spring', stiffness: 360, damping: 22 }); };
    });
    hover((rail.parentElement || rail).querySelectorAll('.bc-brand-mark, .bc-avatar, .bc-logout, .bc-edge-toggle'), function (el) {
      animate(el, { scale: 1.12 }, { type: 'spring', stiffness: 400, damping: 18 });
      return function () { animate(el, { scale: 1 }, { type: 'spring', stiffness: 360, damping: 22 }); };
    });
  }

  /* ----------------------------------------------------------------- Init */
  startSmoothScroll();
  setupSidebar();
  setupTitles();
  setupCards();
  if (hasGsap) window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  document.addEventListener('bycafe:sidebar-ready', setupSidebar);
  } // boot
})();
