/* Restrained motion: scroll reveals and a slow parallax on three full-bleed images.
   No libraries. Does nothing under prefers-reduced-motion. */
(function () {
  'use strict';
  var root = document.documentElement;
  window.__motionLoaded = true;

  // Stagger index for menu links (used by css/animations.css)
  document.querySelectorAll('.menu-links li').forEach(function (li, i) { li.style.setProperty('--i', i); });

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Hero video ----------
     Always autoplays, muted and inline (no play button needed). If the browser blocks
     autoplay (e.g. iPhone Low Power Mode), it starts on the visitor's first touch, scroll
     or key press. Pauses off screen or in a hidden tab, and the pause button lets anyone
     stop it (WCAG 2.2.2). */
  (function heroVideo() {
    var v = document.getElementById('heroVideo');
    var btn = document.getElementById('heroVideoToggle');
    if (!v) return;
    v.muted = true; v.defaultMuted = true; v.playsInline = true; // required for autoplay on every browser
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    var userPaused = false;
    var inView = true;
    var kickEvents = ['pointerdown', 'touchstart', 'scroll', 'keydown', 'wheel'];

    function kick() { kickEvents.forEach(function (e) { window.removeEventListener(e, kick, true); }); sync(); }
    function armKick() { kickEvents.forEach(function (e) { window.addEventListener(e, kick, { capture: true, passive: true, once: true }); }); }

    function sync() {
      if (btn) {
        btn.setAttribute('aria-pressed', String(userPaused));
        btn.setAttribute('aria-label', userPaused ? 'Play video' : 'Pause video');
      }
      if (userPaused || !inView || document.hidden) { v.pause(); return; }
      if (!v.paused) return;
      var p = v.play();
      if (p && p.catch) p.catch(armKick); // blocked: retry on the first interaction
    }

    if (btn) {
      btn.hidden = false;
      btn.addEventListener('click', function () { userPaused = !userPaused; sync(); });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { inView = en[0].isIntersecting; sync(); }, { threshold: 0 }).observe(v.closest('.hero') || v);
    }
    document.addEventListener('visibilitychange', sync);
    v.addEventListener('canplay', sync, { once: true });
    sync();
  })();

  if (reduce || !('IntersectionObserver' in window)) {
    root.classList.remove('motion-ready');
    return;
  }
  root.classList.add('motion-ready');

  /* ---------- Reveals ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  document.querySelectorAll('.reveal, .reveal-img').forEach(function (el) { io.observe(el); });

  /* ---------- Parallax ---------- */
  var layers = Array.prototype.map.call(document.querySelectorAll('[data-parallax]'), function (el) {
    var isHero = el.classList.contains('hero-media');
    return { box: el, target: isHero ? el : el.querySelector('img'), factor: parseFloat(el.getAttribute('data-parallax')) || 0.1, hero: isHero };
  });
  var ticking = false;
  function update() {
    var vh = window.innerHeight;
    layers.forEach(function (l) {
      if (!l.target) return;
      if (l.hero) {
        var y = Math.min(window.scrollY, vh);
        l.target.style.transform = 'translate3d(0,' + (y * l.factor).toFixed(1) + 'px,0)';
        return;
      }
      var r = l.box.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var offset = (r.top + r.height / 2 - vh / 2) * -l.factor;
      l.target.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
    });
    ticking = false;
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
})();
