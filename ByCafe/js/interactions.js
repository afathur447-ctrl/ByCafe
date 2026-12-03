/* ByCafe interactions: vanilla-JS adaptation of the supplied snippets. */
(function () {
  'use strict';

  const SOUND_KEY = 'bycafe_sound_enabled';
  const ByAudio = {
    ctx: null,
    enabled: false,
    init() {
      if (this.ctx) return this.ctx;
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) this.ctx = new AudioContextClass();
      return this.ctx;
    },
    async resume() {
      const context = this.init();
      if (context && context.state === 'suspended') await context.resume();
      return context;
    },
    // Exact sound-envelope concept from the supplied screenshot (120 Hz sine, short fade in/out).
    hum() {
      if (!this.enabled) return;
      try {
        const context = this.init();
        if (!context) return;
        const now = context.currentTime;
        const hum = context.createOscillator();
        const humGain = context.createGain();
        hum.type = 'sine';
        hum.frequency.setValueAtTime(120, now + 0.05);
        humGain.gain.setValueAtTime(0.001, now);
        humGain.gain.linearRampToValueAtTime(0.06, now + 0.08);
        humGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        hum.connect(humGain);
        humGain.connect(context.destination);
        hum.start(now + 0.05);
        hum.stop(now + 0.38);
      } catch (_) { /* Audio is optional; the UI must keep working when blocked. */ }
    },
    pop() {
      if (!this.enabled) return;
      try {
        const context = this.init();
        if (!context) return;
        const now = context.currentTime;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(520, now);
        oscillator.frequency.exponentialRampToValueAtTime(760, now + 0.055);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        oscillator.connect(gain); gain.connect(context.destination);
        oscillator.start(now); oscillator.stop(now + 0.075);
      } catch (_) {}
    },
    success() {
      if (!this.enabled) return;
      try {
        const context = this.init();
        if (!context) return;
        const now = context.currentTime;
        [523.25, 659.25, 783.99].forEach((frequency, index) => {
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          const start = now + index * 0.075;
          oscillator.type = 'triangle';
          oscillator.frequency.setValueAtTime(frequency, start);
          gain.gain.setValueAtTime(0.045, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
          oscillator.connect(gain); gain.connect(context.destination);
          oscillator.start(start); oscillator.stop(start + 0.23);
        });
      } catch (_) {}
    },
    toggle() {
      this.enabled = !this.enabled;
      localStorage.setItem(SOUND_KEY, String(this.enabled));
      if (this.enabled) this.resume().then(() => this.hum()).catch(() => {});
      return this.enabled;
    }
  };
  ByAudio.enabled = localStorage.getItem(SOUND_KEY) === 'true';
  window.ByAudio = ByAudio;

  function injectToastStyles() {
    if (document.getElementById('bycafe-toast-style')) return;
    const style = document.createElement('style');
    style.id = 'bycafe-toast-style';
    style.textContent = `
      #bycafe-toast-container{position:fixed;bottom:24px;right:24px;z-index:10000;display:flex;flex-direction:column;gap:10px;pointer-events:none}
      .by-toast{display:flex;align-items:center;gap:11px;background:rgba(17,55,43,.96);backdrop-filter:blur(12px);color:#fff;padding:13px 17px;border-radius:13px;font-size:13px;font-weight:600;box-shadow:0 12px 30px rgba(18,56,44,.22);border:1px solid rgba(213,232,108,.2);opacity:0;transform:translateY(14px) scale(.97);transition:all .26s cubic-bezier(.16,1,.3,1);pointer-events:auto;max-width:360px}
      .by-toast.show{opacity:1;transform:translateY(0) scale(1)}
      .by-toast-icon{width:22px;height:22px;border-radius:50%;background:#d5e86c;color:#174c3b;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-weight:900;font-size:12px}
      .by-toast-info .by-toast-icon{background:#e3e5df;color:#21312b}
    `;
    document.head.appendChild(style);
  }

  window.tampilkanToast = function (message, type = 'sukses') {
    injectToastStyles();
    let container = document.getElementById('bycafe-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'bycafe-toast-container';
      document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'by-toast ' + (type === 'info' ? 'by-toast-info' : 'by-toast-sukses');
    const icon = document.createElement('span'); icon.className = 'by-toast-icon'; icon.textContent = type === 'info' ? 'i' : '✓';
    const text = document.createElement('span'); text.textContent = message;
    toast.append(icon, text); container.appendChild(toast);
    ByAudio.pop();
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 3200);
  };

  window.salinTeks = function (value, label = 'Teks') {
    const fallback = () => {
      const helper = document.createElement('textarea'); helper.value = value;
      helper.style.position = 'fixed'; helper.style.opacity = '0'; document.body.appendChild(helper);
      helper.select();
      try { document.execCommand('copy'); window.tampilkanToast(`${label} berhasil disalin.`, 'sukses'); }
      catch (_) { window.tampilkanToast('Tidak dapat menyalin teks.', 'info'); }
      helper.remove();
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).then(() => window.tampilkanToast(`${label} berhasil disalin.`, 'sukses')).catch(fallback);
    } else fallback();
  };

  window.cekJamBuka = function () { const hour = new Date().getHours(); return hour >= 7 && hour < 22; };

  function setupScrollReveal() {
    const items = document.querySelectorAll('.muncul, .motion-reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach(item => item.classList.add('terlihat'));
      return;
    }
    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('terlihat');
          activeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });
    items.forEach((item, index) => {
      item.style.setProperty('--motion-delay', `${Math.min(index % 5, 4) * 55}ms`);
      observer.observe(item);
    });
  }

  // Vanilla equivalent of: <motion.div whileHover={{ y: -5 }} />
  function setupMotionCards() {
    const cards = document.querySelectorAll(
      '.stats-card-v16, .stats-card-figma, .shift-kpi-card, .pos-card-item, .card-panel-figma, .card-produk, .feature-box, .pay-method-card, .order-location-card, .visit-banner, .glass-card'
    );
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    cards.forEach((card, index) => {
      card.classList.add('by-motion-card');
      card.style.setProperty('--motion-index', String(index % 8));
      if (reducedMotion || !finePointer) return;
      card.addEventListener('pointerenter', () => {
        card.style.transform = 'translateY(-5px)';
        card.style.boxShadow = '0 15px 32px rgba(18,56,44,.13)';
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
        card.style.boxShadow = '';
      });
      card.addEventListener('pointerdown', () => { card.style.transform = 'translateY(-1px) scale(.99)'; });
      card.addEventListener('pointerup', () => { card.style.transform = 'translateY(-5px)'; });
    });
  }

  function setupPressFeedback() {
    document.querySelectorAll('button, .btn-login, .btn-utama, .btn-sekunder, .btn-pay-order').forEach(control => {
      control.addEventListener('pointerdown', () => { control.classList.add('by-pressed'); });
      ['pointerup', 'pointerleave', 'blur', 'pointercancel'].forEach(eventName => {
        control.addEventListener(eventName, () => control.classList.remove('by-pressed'));
      });
    });
  }

  function setupNavbar() {
    const header = document.querySelector('header');
    if (!header) return;
    const update = () => header.classList.toggle('navbar-scroll', window.scrollY > 32);
    update(); window.addEventListener('scroll', update, { passive: true });
  }

  function setupPublicAnchorNav() {
    const isAboutPage = location.pathname.toLowerCase().endsWith('tentang-kontak.html');
    if (!isAboutPage) return;
    const aboutLink = document.querySelector('.nav-links a[href$="#tentang"]');
    const contactLink = document.querySelector('.nav-links a[href$="#kontak"]');
    const sync = () => {
      const contactActive = location.hash === '#kontak';
      aboutLink?.classList.toggle('active', !contactActive);
      contactLink?.classList.toggle('active', contactActive);
    };
    sync(); window.addEventListener('hashchange', sync);
  }

  document.addEventListener('DOMContentLoaded', () => {
    setupScrollReveal(); setupMotionCards(); setupPressFeedback(); setupNavbar(); setupPublicAnchorNav();
    if (window.lucide?.createIcons) window.lucide.createIcons({ attrs: { 'stroke-width': 2, 'class': 'lucide-icon' } });
  });
})();
