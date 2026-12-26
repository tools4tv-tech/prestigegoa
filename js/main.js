/* Navigation, contact links and config-driven content. */
(function () {
  'use strict';
  var cfg = window.SITE_CONFIG || {};
  var brand = cfg.brand || {};
  var project = cfg.project || {};
  var wa = cfg.whatsapp || {};

  /* ---------- WhatsApp + phone links from config ---------- */
  function whatsappUrl(message) {
    return 'https://wa.me/' + String(wa.numberE164 || '').replace(/\D/g, '') +
      '?text=' + encodeURIComponent(message || wa.message || '');
  }
  window.TV = window.TV || {};
  window.TV.whatsappUrl = whatsappUrl;
  window.TV.whatsappEnabled = !!(wa.enabled && wa.numberE164);

  document.querySelectorAll('[data-whatsapp]').forEach(function (a) {
    if (window.TV.whatsappEnabled) {
      a.href = whatsappUrl();
    } else {
      // No verified WhatsApp number: hide rather than leave a dead button.
      a.hidden = true;
      a.style.display = 'none';
    }
  });
  if (brand.phoneE164) {
    document.querySelectorAll('[data-phone-link]').forEach(function (a) {
      a.href = 'tel:' + brand.phoneE164;
    });
  }

  /* ---------- RERA (only shown when configured) ---------- */
  if (project.rera) {
    var line = document.querySelector('[data-rera-line]');
    if (line) {
      line.textContent = 'Project RERA: ';
      var num = document.createElement('strong');
      num.textContent = project.rera;
      line.appendChild(num);
    }
    var ans = document.querySelector('[data-rera-answer]');
    if (ans) ans.textContent = 'Yes. RERA registration no. ' + project.rera + '. You can verify it on the Goa RERA portal.';
  }

  /* ---------- Disclaimer: Read more / Read less ---------- */
  Array.prototype.forEach.call(document.querySelectorAll('[data-disclaimer-toggle]'), function (b) {
    var text = document.getElementById(b.getAttribute('aria-controls'));
    if (!text) return;
    b.addEventListener('click', function () {
      var open = text.classList.toggle('is-clamped') === false;
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      b.textContent = open ? 'Read less' : 'Read more';
    });
  });

  var yearEl = document.querySelector('[data-year]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Header state ---------- */
  var header = document.getElementById('siteHeader');
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile nav ---------- */
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('primaryNav');
  function setNav(open) {
    document.body.classList.toggle('nav-open', open);
    document.body.classList.toggle('no-scroll', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () { setNav(!document.body.classList.contains('nav-open')); });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a, button')) setNav(false);
  });
  document.addEventListener('keydown', function (e) {
    if (!document.body.classList.contains('nav-open')) return;
    if (e.key === 'Escape') { setNav(false); toggle.focus(); return; }
    // Keep keyboard focus inside the open menu overlay (toggle button + menu)
    if (e.key === 'Tab') {
      var f = [toggle].concat(Array.prototype.filter.call(nav.querySelectorAll('a[href], button'), function (el) { return !el.hidden && el.offsetParent !== null; }));
      var i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  window.TV.closeNav = function () { if (document.body.classList.contains('nav-open')) setNav(false); };

  /* ---------- Active section in nav ---------- */
  var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
  if ('IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (l) { map[l.getAttribute('href').slice(1)] = l; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          links.forEach(function (l) { l.classList.remove('is-active'); l.removeAttribute('aria-current'); });
          map[en.target.id].classList.add('is-active');
          map[en.target.id].setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* ---------- FAQ: one open at a time, animated height ---------- */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.accordion details').forEach(function (d) {
    var summary = d.querySelector('summary');
    var body = d.querySelector('.acc-body');
    summary.addEventListener('click', function (e) {
      if (reduce || !body.animate) return; // native behaviour
      e.preventDefault();
      if (d.open) {
        var h = body.offsetHeight;
        body.animate([{ height: h + 'px' }, { height: '0px' }], { duration: 300, easing: 'ease-out' })
          .onfinish = function () { d.open = false; };
      } else {
        document.querySelectorAll('.accordion details[open]').forEach(function (o) { if (o !== d) o.open = false; });
        d.open = true;
        var target = body.offsetHeight;
        body.animate([{ height: '0px' }, { height: target + 'px' }], { duration: 380, easing: 'cubic-bezier(.22,.61,.36,1)' });
      }
    });
  });
})();
