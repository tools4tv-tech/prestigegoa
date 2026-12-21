/* Gallery filters + accessible lightbox with keyboard and swipe. */
(function () {
  'use strict';
  var grid = document.getElementById('galleryGrid');
  if (!grid) return;
  var tabs = document.querySelectorAll('.gallery-filters [data-filter]');
  var items = Array.prototype.slice.call(grid.children);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var f = tab.getAttribute('data-filter');
      tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t === tab)); });
      items.forEach(function (li) { li.classList.add('is-fading'); });
      setTimeout(function () {
        items.forEach(function (li) {
          var show = f === 'all' || li.getAttribute('data-cat') === f;
          li.classList.toggle('is-hidden', !show);
          // Wide tiles only make sense in the full grid
          li.classList.toggle('g-wide', show && f === 'all' && li.hasAttribute('data-wide'));
        });
        requestAnimationFrame(function () { items.forEach(function (li) { li.classList.remove('is-fading'); }); });
        grid.scrollLeft = 0;
        updateSlider();
      }, reduce ? 0 : 220);
    });
  });
  items.forEach(function (li) { if (li.classList.contains('g-wide')) li.setAttribute('data-wide', ''); });

  /* ---------- Slider: arrows move one photo; swipe/trackpad scroll natively ---------- */
  var prevBtn = document.querySelector('.slide-prev');
  var nextBtn = document.querySelector('.slide-next');
  var countEl = document.getElementById('slideCount');

  function shown() { return items.filter(function (li) { return !li.classList.contains('is-hidden'); }); }
  function step() {
    var s = shown();
    if (s.length < 2) return grid.clientWidth;
    return s[1].offsetLeft - s[0].offsetLeft;
  }
  function updateSlider() {
    var s = shown();
    var max = grid.scrollWidth - grid.clientWidth;
    if (prevBtn) prevBtn.disabled = grid.scrollLeft <= 2;
    if (nextBtn) nextBtn.disabled = grid.scrollLeft >= max - 2;
    if (countEl && s.length) {
      var w = step() || 1;
      var first = Math.min(s.length, Math.round(grid.scrollLeft / w) + 1);
      var perView = Math.max(1, Math.round(grid.clientWidth / w));
      var last = Math.min(s.length, first + perView - 1);
      countEl.textContent = (first === last ? first : first + '–' + last) + ' of ' + s.length + ' photos';
    }
  }
  function slide(dir) {
    grid.scrollBy({ left: dir * step(), behavior: reduce ? 'auto' : 'smooth' });
  }
  if (prevBtn) prevBtn.addEventListener('click', function () { slide(-1); });
  if (nextBtn) nextBtn.addEventListener('click', function () { slide(1); });
  var ticking = false;
  grid.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { updateSlider(); ticking = false; });
  }, { passive: true });
  window.addEventListener('resize', updateSlider);
  updateSlider();

  /* ---------- Lightbox ---------- */
  var lb = document.getElementById('lightbox');
  var img = document.getElementById('lbImg');
  var cap = document.getElementById('lbCaption');
  var current = 0, list = [], opener = null;

  function visibleButtons() {
    return items.filter(function (li) { return !li.classList.contains('is-hidden'); })
      .map(function (li) { return li.querySelector('.g-item'); });
  }
  function show(i) {
    current = (i + list.length) % list.length;
    var b = list[current];
    img.classList.add('is-swapping');
    setTimeout(function () {
      img.src = b.getAttribute('data-full');
      img.alt = b.querySelector('img').alt;
      cap.textContent = b.getAttribute('data-caption') + '  (' + (current + 1) + ' of ' + list.length + ')';
      img.classList.remove('is-swapping');
    }, reduce ? 0 : 150);
  }
  function open(btn) {
    list = visibleButtons();
    opener = btn;
    lb.hidden = false;
    document.body.classList.add('no-scroll');
    show(list.indexOf(btn));
    requestAnimationFrame(function () { lb.classList.add('is-open'); });
    lb.querySelector('[data-lb-close]').focus();
    document.addEventListener('keydown', onKey);
  }
  function close() {
    lb.classList.remove('is-open');
    document.removeEventListener('keydown', onKey);
    setTimeout(function () {
      lb.hidden = true;
      document.body.classList.remove('no-scroll');
      if (opener) opener.focus();
    }, reduce ? 0 : 350);
  }
  function onKey(e) {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') show(current + 1);
    else if (e.key === 'ArrowLeft') show(current - 1);
    else if (e.key === 'Tab') {
      var f = Array.prototype.slice.call(lb.querySelectorAll('button'));
      var i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
    }
  }

  grid.addEventListener('click', function (e) {
    var b = e.target.closest('.g-item');
    if (b) open(b);
  });
  lb.querySelector('[data-lb-close]').addEventListener('click', close);
  lb.querySelector('[data-lb-prev]').addEventListener('click', function () { show(current - 1); });
  lb.querySelector('[data-lb-next]').addEventListener('click', function () { show(current + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) close(); });

  var startX = null;
  lb.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (startX === null) return;
    var dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    startX = null;
  });
})();
