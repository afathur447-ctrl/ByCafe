/* ByCafe login — lampu interaktif, debu cahaya, ingat username. Dipakai login.html & owner-login.html */
(function () {
  'use strict';

  // [R,G,B] cahaya: kuning-lime brand → amber → cyan → pink → hijau → putih → mati
  var PALETTE = ['213,232,108', '245,166,35', '34,211,238', '244,63,120', '52,211,110', '226,232,240'];
  var step = -1;                                    // -1 = lampu mati

  var scene = document.getElementById('bcScene');
  var card = document.getElementById('bcCard');
  var wrap = document.getElementById('lampWrap');
  var cord = document.getElementById('lampCord');
  var hint = document.getElementById('lampHint');
  var body = document.body;

  function apply() {
    var lit = step >= 0;
    scene.classList.toggle('is-lit', lit);
    if (lit) body.style.setProperty('--rgb', PALETTE[step]);
    // Form login harus selalu bisa digunakan; efek lampu hanya dekoratif.
    if ('inert' in card) card.inert = false;
    hint.textContent = !lit ? 'Tarik untuk menyalakan'
      : step < PALETTE.length - 1 ? 'Tarik untuk ganti warna' : 'Tarik untuk mematikan';
    if (lit) setTimeout(function () { var u = card.querySelector('input[type=text]'); if (u && step === 0) u.focus({ preventScroll: true }); }, 700);
  }

  function pull() {
    step = step + 1 >= PALETTE.length ? -1 : step + 1;
    wrap.classList.add('pulled');
    setTimeout(function () { wrap.classList.remove('pulled'); }, 190);
    apply();
    if (window.ByAudio && window.ByAudio.enabled) { (step === 0 ? window.ByAudio.hum : window.ByAudio.pop).call(window.ByAudio); }
  }
  cord.addEventListener('click', pull);

  /* Ingat username (hanya username, tidak pernah password) */
  var form = card.querySelector('form');
  var remember = document.getElementById('bcRemember');
  var userInput = form.querySelector('input[type=text]');
  var key = form.getAttribute('data-remember-key') || 'bycafe_remember';
  try {
    var saved = localStorage.getItem(key);
    if (saved) { userInput.value = saved; remember.checked = true; }
  } catch (_) {}
  form.addEventListener('submit', function () {
    try {
      if (remember.checked && userInput.value.trim()) localStorage.setItem(key, userInput.value.trim());
      else localStorage.removeItem(key);
    } catch (_) {}
  });

  document.getElementById('bcForgot').addEventListener('click', function () {
    document.getElementById('bcForgotNote').classList.toggle('show');
  });

  /* Debu cahaya */
  var canvas = document.getElementById('bcDust');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (canvas && canvas.getContext && !reduce) {
    var ctx = canvas.getContext('2d'), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), dots = [];
    var resize = function () {
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = []; var n = Math.round(Math.min(34, W * H / 30000));
      for (var i = 0; i < n; i++) dots.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.3 + .4, vx: (Math.random() - .5) * .12, vy: -Math.random() * .16 - .02, p: Math.random() * 6.28 });
    };
    window.addEventListener('resize', resize); resize();
    var last = 0;
    (function frame(t) {
      requestAnimationFrame(frame);
      if (document.hidden || t - last < 33) return;      // maksimal ±30 fps, berhenti saat tab tidak aktif
      last = t;
      ctx.clearRect(0, 0, W, H);
      var lit = step >= 0, rgb = body.style.getPropertyValue('--rgb') || PALETTE[0];
      var col = lit ? rgb : '200,215,205', base = lit ? .55 : .14;
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i]; d.x += d.vx * 2; d.y += d.vy * 2; d.p += .03;
        if (d.y < -4) { d.y = H + 4; d.x = Math.random() * W; }
        if (d.x < -4) d.x = W + 4; else if (d.x > W + 4) d.x = -4;
        var a = base * (.55 + .45 * Math.sin(d.p));
        ctx.fillStyle = 'rgba(' + col + ',' + a.toFixed(2) + ')';
        ctx.fillRect(d.x, d.y, d.r * 2, d.r * 2);
      }
    })(0);
  }

  apply();
  if (window.lucide) window.lucide.createIcons({ attrs: { 'stroke-width': 2, 'class': 'lucide-icon' } });
})();
