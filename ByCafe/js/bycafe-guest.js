/* ByCafe — area tamu: login tamu (guest-login.html) dan menu pelanggan (pelanggan-menu.html) */
(function () {
  'use strict';

  var KEY = 'bycafe_guest';          // sesi tamu: { nama, hp, masuk }
  var FAV_KEY = 'bycafe_guest_fav';  // menu favorit tamu (disimpan di perangkat ini)
  var page = document.body.getAttribute('data-page');

  function read(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key)); return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} }
  function icons() { if (window.lucide) window.lucide.createIcons({ attrs: { 'stroke-width': 2, 'class': 'lucide-icon' } }); }

  /* ------------------------------------------------------------------ Login tamu */
  if (page === 'guest-login') {
    if (read(KEY, null) && read(KEY, null).nama) { location.replace('pelanggan-menu.html'); return; }

    var form = document.getElementById('guestForm');
    var err = document.getElementById('guestError');
    var showError = function (msg) { err.textContent = msg; err.classList.add('show'); };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      err.classList.remove('show');
      var nama = form.nama.value.replace(/\s+/g, ' ').trim();
      var hp = form.hp.value.replace(/[\s.\-()]/g, '');

      if (nama.length < 2) { showError('Nama minimal 2 huruf.'); form.nama.focus(); return; }
      if (!/^(\+62|62|0)8\d{8,12}$/.test(hp)) { showError('Nomor WhatsApp belum sesuai. Contoh: 0812 3456 7890.'); form.hp.focus(); return; }

      write(KEY, { nama: nama, hp: hp, masuk: new Date().toISOString() });
      location.href = 'pelanggan-menu.html';
    });
    icons();
    return;
  }

  /* ------------------------------------------------------------- Menu pelanggan */
  if (page === 'guest-menu') {
    var guest = read(KEY, null);
    if (!guest || !guest.nama) { location.replace('guest-login.html'); return; }

    var KAT = { kopi: 'Kopi', nonkopi: 'Non-Kopi', makanan: 'Makanan & Pastry' };
    var MENU = [
      { kat: 'kopi', img: 'kopisusu.jpg', nama: 'Kopi Susu Rimbun', harga: 24000, desk: 'Kopi susu gula aren, manis dan lembut di lidah' },
      { kat: 'kopi', img: 'latte-cokelat.jpg', nama: 'Latte Cokelat', harga: 22000, desk: 'Paduan espresso lembut dengan sentuhan cokelat pekat' },
      { kat: 'kopi', img: 'iced-latte.jpg', nama: 'Iced Latte', harga: 21000, desk: 'Double espresso, susu segar dingin, dan es batu' },
      { kat: 'nonkopi', img: 'matcha.jpg', nama: 'Es Matcha Aren', harga: 28000, desk: 'Matcha murni berkualitas dengan manis alami aren' },
      { kat: 'nonkopi', img: 'matcha-latte.jpg', nama: 'Matcha Latte', harga: 24000, desk: 'Perpaduan seimbang matcha hijau dan susu kukus' },
      { kat: 'nonkopi', img: 'lemon-tea.jpg', nama: 'Lemon Tea', harga: 18000, desk: 'Teh seduh segar dengan perasan lemon asli' },
      { kat: 'makanan', img: 'croissant.jpg', nama: 'Croissant Almond', harga: 26000, desk: 'Pastry renyah berlapis dengan taburan kacang almond' },
      { kat: 'makanan', img: 'nasi-ayam.jpg', nama: 'Nasi Ayam Sambal Matah', harga: 38000, desk: 'Sajian gurih ayam renyah dengan sambal matah khas Bali' },
      { kat: 'makanan', img: 'croissant-cokelat.jpg', nama: 'Croissant Cokelat', harga: 25000, desk: 'Pastry berlapis mentega dengan lelehan cokelat di dalam' },
      { kat: 'makanan', img: 'muffin-cokelat.jpg', nama: 'Muffin Cokelat', harga: 18000, desk: 'Camilan cokelat lembut bertabur choco chips gurih' }
    ];

    var favs = read(FAV_KEY, []);
    var aktif = 'semua';
    var kata = '';
    var $ = function (id) { return document.getElementById(id); };
    var rupiah = function (n) { return 'Rp' + n.toLocaleString('id-ID'); };

    var depan = guest.nama.split(' ')[0];
    $('guestNameTop').textContent = depan;
    $('guestNameHero').textContent = depan;
    $('guestInitial').textContent = guest.nama.charAt(0).toUpperCase();

    $('btnGuestLogout').addEventListener('click', function () {
      try { localStorage.removeItem(KEY); } catch (e) {}
      location.href = 'home.html';
    });

    function daftarTab() {
      var tabs = [{ id: 'semua', label: 'Semua', n: MENU.length }];
      Object.keys(KAT).forEach(function (k) { tabs.push({ id: k, label: KAT[k], n: MENU.filter(function (m) { return m.kat === k; }).length }); });
      tabs.push({ id: 'favorit', label: 'Favorit', n: favs.length });
      return tabs;
    }
    function renderTabs() {
      var wrap = $('gmTabs'); wrap.innerHTML = '';
      daftarTab().forEach(function (t) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'gm-tab' + (t.id === aktif ? ' active' : '');
        b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(t.id === aktif));
        b.innerHTML = '<span></span><span class="n"></span>';
        b.firstChild.textContent = t.label; b.lastChild.textContent = t.n;
        b.addEventListener('click', function () { aktif = t.id; renderTabs(); renderMenu(); });
        wrap.appendChild(b);
      });
    }
    function renderMenu() {
      var grid = $('gmGrid'); grid.innerHTML = '';
      var q = kata.trim().toLowerCase();
      var list = MENU.filter(function (m) {
        if (aktif === 'favorit' && favs.indexOf(m.nama) < 0) return false;
        if (aktif !== 'semua' && aktif !== 'favorit' && m.kat !== aktif) return false;
        return !q || (m.nama + ' ' + m.desk).toLowerCase().indexOf(q) >= 0;
      });
      list.forEach(function (m) {
        var on = favs.indexOf(m.nama) >= 0;
        var card = document.createElement('article'); card.className = 'gm-card';
        card.innerHTML =
          '<div class="gm-photo"><img loading="lazy" decoding="async" width="400" height="300" alt="">' +
          '<span class="gm-cat"></span>' +
          '<button type="button" class="gm-fav' + (on ? ' on' : '') + '" aria-pressed="' + on + '"><i data-lucide="heart"></i></button></div>' +
          '<div class="gm-body"><h3></h3><p></p><div class="gm-price"></div></div>';
        var img = card.querySelector('img'); img.src = '../images/' + m.img; img.alt = m.nama;
        card.querySelector('.gm-cat').textContent = KAT[m.kat];
        card.querySelector('h3').textContent = m.nama;
        card.querySelector('p').textContent = m.desk;
        card.querySelector('.gm-price').textContent = rupiah(m.harga);
        var fav = card.querySelector('.gm-fav');
        fav.setAttribute('aria-label', (on ? 'Hapus dari favorit: ' : 'Tambah ke favorit: ') + m.nama);
        fav.addEventListener('click', function () {
          var i = favs.indexOf(m.nama);
          if (i >= 0) favs.splice(i, 1); else favs.push(m.nama);
          write(FAV_KEY, favs); renderTabs(); renderMenu();
        });
        grid.appendChild(card);
      });
      $('gmEmpty').classList.toggle('show', list.length === 0);
      icons();
    }
    $('gmSearch').addEventListener('input', function (e) { kata = e.target.value; renderMenu(); });
    renderTabs(); renderMenu(); icons();
  }
})();
