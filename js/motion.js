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
     Plays muted and inline. Stays on the poster under reduced motion or Data Saver.
     Pauses when it is off screen or the tab is hidden, and has a pause/play button
     (WCAG 2.2.2: moving content over 5 s needs a way to stop it). */
  (function heroVideo() {
    var v = document.getElementById('heroVideo');
    var btn = document.getElementById('heroVideoToggle');
    if (!v) return;
    v.muted = true; // some browsers ignore the attribute when deciding autoplay
    var saveData = navigator.connection && navigator.connection.saveData;
    var userPaused = !!(reduce || saveData);
    var inView = true;

    function sync() {
      if (btn) {
        btn.setAttribute('aria-pressed', String(userPaused));
        btn.setAttribute('aria-label', userPaused ? 'Play video' : 'Pause video');
      }
      if (userPaused || !inView || document.hidden) { v.pause(); return; }
      var p = v.play();
      if (p && p.catch) p.catch(function () { /* blocked (e.g. Low Power Mode): the poster stays */ });
    }
    if (userPaused) { v.removeAttribute('autoplay'); v.pause(); }

    if (btn) {
      btn.hidden = false;
      btn.addEventListener('click', function () { userPaused = !userPaused; sync(); });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { inView = en[0].isIntersecting; sync(); }, { threshold: 0 }).observe(v.closest('.hero') || v);
    }
    document.addEventListener('visibilitychange', sync);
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
