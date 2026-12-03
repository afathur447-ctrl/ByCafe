/* ByCafe POS — satu sistem sidebar untuk Owner dan Karyawan */
(function () {
  'use strict';

  const ICONS = {
    dashboard: 'layout-dashboard',
    kasir: 'shopping-cart',
    menu: 'utensils',
    transaksi: 'receipt-text',
    laporan: 'chart-no-axes-combined',
    profil: 'user-round',
    website: 'globe-2',
    collapse: 'panel-left-close',
    expand: 'panel-left-open',
    coffee: 'coffee',
    soundOn: 'volume-2',
    soundOff: 'volume-x',
    logout: 'log-out',
  };

  const safe = (value) => String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));

  function readUser() {
    try {
      const raw = localStorage.getItem('bycafe_user') || localStorage.getItem('bycafe_staff');
      return raw ? JSON.parse(raw) : null;
    } catch (_) { return null; }
  }

  function activePage() {
    const file = location.pathname.split('/').pop().toLowerCase();
    return ({
      'kasir.html': 'kasir',
      'kelola-menu.html': 'kelola-menu',
      'transaksi.html': 'transaksi',
      'dashboard.html': 'laporan',
      'laporan-karyawan.html': 'laporan',
      'profil.html': 'profil'
    })[file] || '';
  }

  function refreshIcons(scope = document) {
    if (window.lucide?.createIcons) {
      window.lucide.createIcons({
        attrs: { 'stroke-width': 2, 'class': 'lucide-icon' },
        root: scope
      });
    }
  }

  // Susunan slot sama pada semua halaman dan untuk kedua role.
  function renderNavItem(item, current) {
    const isActive = item.id === current;
    return `<li class="bc-item ${isActive ? 'active' : ''}">
      <a class="bc-link" href="${item.href}" title="${safe(item.label)}" ${isActive ? 'aria-current="page"' : ''}>
        <span class="bc-ico"><i data-lucide="${item.icon}"></i></span>
        <span class="bc-label">${safe(item.label)}</span>
      </a>
    </li>`;
  }


  // Buka / tutup sidebar: pin (desktop), peek saat hover, laci geser (mobile).
  const PIN_KEY = 'bycafe_sidebar_pinned';
  const isMobile = () => window.innerWidth <= 768;

  function setupPanel(sidebar) {
    const rail = sidebar.querySelector('#bcRail');
    if (!rail) return;
    let pinned = localStorage.getItem(PIN_KEY) === 'true' && !isMobile();
    let peek = false, kbd = false, resizeTimer = 0;

    sidebar.insertAdjacentHTML('beforeend', `
      <button type="button" class="bc-edge-toggle" id="bcEdgeToggle" aria-controls="bcRail"
        aria-expanded="${pinned}" aria-label="${pinned ? 'Ciutkan menu' : 'Perluas menu'}"
        title="Ciutkan / perluas menu (Ctrl+B)"><i data-lucide="chevron-right"></i></button>`);
    const toggle = sidebar.querySelector('#bcEdgeToggle');

    const sync = () => {
      const open = pinned || peek || kbd;
      rail.classList.toggle('is-open', open);
      sidebar.classList.toggle('is-open', open);
      sidebar.classList.toggle('is-pinned', pinned);
    };
    const announce = () => {
      toggle.setAttribute('aria-expanded', String(pinned));
      toggle.setAttribute('aria-label', pinned ? 'Ciutkan menu' : 'Perluas menu');
      clearTimeout(resizeTimer);                       // chart / peta menyesuaikan ukuran baru
      resizeTimer = setTimeout(() => window.dispatchEvent(new Event('resize')), 520);
    };

    function toggleSidebar() {
      if (isMobile()) { sidebar.classList.toggle('open-mobile'); return; }
      pinned = !pinned;
      if (!pinned) peek = false;                       // langsung menciut meski kursor masih di atasnya
      localStorage.setItem(PIN_KEY, String(pinned));
      sync(); announce();
    }
    toggle.addEventListener('click', toggleSidebar);

    // peek saat hover (hanya mouse/pen), fokus keyboard pada menu ikut membuka rail
    rail.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') { peek = true; sync(); } });
    sidebar.addEventListener('pointerleave', () => { peek = false; sync(); });
    rail.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) { kbd = true; sync(); } });
    rail.addEventListener('focusout', () => { kbd = false; sync(); });

    document.addEventListener('keydown', e => {
      const tag = (document.activeElement?.tagName || '').toLowerCase();
      const typing = ['input', 'textarea', 'select'].includes(tag) || document.activeElement?.isContentEditable;
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'b' && !typing) {
        e.preventDefault(); toggleSidebar();
      }
      if (e.key === 'Escape' && sidebar.classList.contains('open-mobile')) sidebar.classList.remove('open-mobile');
    });
    window.addEventListener('resize', () => { if (!isMobile()) sidebar.classList.remove('open-mobile'); });

    sync();
  }

  function render(user, sidebar) {
    const isOwner = user.role === 'owner';
    const current = activePage();
    const soundOn = localStorage.getItem('bycafe_sound_enabled') === 'true';
    const name = safe(user.nama || 'Pengguna');
    const avatar = safe(user.avatar || (user.nama || 'U').charAt(0).toUpperCase());
    const roleLabel = isOwner ? 'Owner & Founder' : safe(user.roleLabel || 'Tim operasional');

    const items = [
      { id: 'kasir', href: 'kasir.html', icon: ICONS.kasir, label: 'Menu Pemesanan' },
      ...(isOwner ? [{ id: 'kelola-menu', href: 'kelola-menu.html', icon: ICONS.menu, label: 'Kelola Menu' }] : []),
      { id: 'transaksi', href: 'transaksi.html', icon: ICONS.transaksi, label: 'Riwayat Transaksi' },
      { id: 'laporan', href: isOwner ? 'dashboard.html' : 'laporan-karyawan.html', icon: ICONS.laporan, label: 'Laporan' },
      { id: 'profil', href: 'profil.html', icon: ICONS.profil, label: 'Profil Saya' }
    ];

    sidebar.classList.remove('collapsed');
    sidebar.innerHTML = `
      <div class="bc-rail" id="bcRail">
        <a href="home.html" class="bc-brand" title="ByCafe POS" aria-label="ByCafe POS">
          <span class="bc-brand-mark"><i data-lucide="${ICONS.coffee}"></i></span>
          <span class="bc-brand-copy"><strong>ByCafe<span>POS</span></strong><small>COFFEE • WORKSPACE</small></span>
        </a>

        <nav class="bc-nav" aria-label="Navigasi utama">
          <ul class="bc-list">
            ${items.map(item => renderNavItem(item, current)).join('')}
            <li class="bc-sep" role="separator"></li>
            ${renderNavItem({ id: 'website', href: 'home.html', icon: ICONS.website, label: 'Website Utama' }, current)}
          </ul>
        </nav>

        <div class="bc-foot">
          <div class="bc-item">
            <button type="button" class="bc-link" id="btnSoundEffects" aria-pressed="${soundOn}" title="Aktifkan atau matikan efek suara">
              <span class="bc-ico"><i data-lucide="${soundOn ? ICONS.soundOn : ICONS.soundOff}"></i></span>
              <span class="bc-label">Efek suara</span>
              <span class="bc-state ${soundOn ? 'is-on' : ''}"></span>
            </button>
          </div>
          <div class="bc-profile" id="userProfileBadge">
            <div class="bc-avatar">${avatar}</div>
            <div class="bc-who"><b>${name}</b><small>${roleLabel}</small></div>
            <button type="button" class="bc-logout" id="btnSidebarLogout" title="Keluar" aria-label="Keluar">
              <i data-lucide="${ICONS.logout}"></i>
            </button>
          </div>
        </div>
      </div>`;

    sidebar.querySelector('#btnSoundEffects')?.addEventListener('click', event => {
      const enabled = window.ByAudio?.toggle?.();
      const button = event.currentTarget;
      button.setAttribute('aria-pressed', String(Boolean(enabled)));
      const icon = button.querySelector('.bc-ico');
      button.querySelector('.bc-state')?.classList.toggle('is-on', Boolean(enabled));
      if (icon) icon.innerHTML = `<i data-lucide="${enabled ? ICONS.soundOn : ICONS.soundOff}"></i>`;
      refreshIcons(button);
    });

    sidebar.querySelector('#btnSidebarLogout')?.addEventListener('click', () => {
      ['bycafe_user', 'bycafe_staff', 'bycafe_owner_token'].forEach(key => localStorage.removeItem(key));
      location.replace('login.html');
    });

    setupPanel(sidebar);
    refreshIcons(sidebar);
    document.dispatchEvent(new CustomEvent('bycafe:sidebar-ready', { detail: { sidebar } }));
  }

  function init() {
    const page = location.pathname.split('/').pop().toLowerCase();
    const protectedPages = [
      'kasir.html', 'kelola-menu.html', 'transaksi.html',
      'dashboard.html', 'laporan-karyawan.html', 'profil.html'
    ];
    if (!protectedPages.includes(page)) return;

    const user = readUser();
    if (!user || !user.role) {
      location.replace('login.html');
      return;
    }
    if (user.role !== 'owner' && ['kelola-menu.html', 'dashboard.html'].includes(page)) {
      location.replace('kasir.html');
      return;
    }

    let sidebar = document.querySelector('.pos-sidebar');
    if (!sidebar) {
      sidebar = document.createElement('aside');
      sidebar.className = 'pos-sidebar';
      document.body.insertBefore(sidebar, document.body.firstChild);
    }
    render(user, sidebar);

    if (!document.querySelector('.bc-backdrop')) {
      const backdrop = document.createElement('div');
      backdrop.className = 'bc-backdrop';
      backdrop.addEventListener('click', () => sidebar.classList.remove('open-mobile'));
      sidebar.after(backdrop);
    }

    if (!document.getElementById('btnMobileSidebar')) {
      const trigger = document.createElement('button');
      trigger.type = 'button';
      trigger.id = 'btnMobileSidebar';
      trigger.className = 'bycafe-mobile-sidebar-trigger';
      trigger.setAttribute('aria-label', 'Buka navigasi');
      trigger.innerHTML = '<i data-lucide="menu"></i>';
      document.body.appendChild(trigger);
      trigger.addEventListener('click', () => sidebar.classList.toggle('open-mobile'));
      refreshIcons(trigger);
    }

    document.addEventListener('click', event => {
      if (window.innerWidth <= 768 && sidebar.classList.contains('open-mobile') &&
          !sidebar.contains(event.target) && !event.target.closest('#btnMobileSidebar')) {
        sidebar.classList.remove('open-mobile');
      }
    });
  }

  window.refreshLucideIcons = refreshIcons;
  window.initGlobalSidebar = init;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
