/* Round clock time picker for the enquiry form's "Preferred time".
   The visible button shows e.g. "4:30 PM"; the hidden input [name=preferred_time]
   holds 24-hour "16:30" so validation and the lead payload stay simple.
   Flow: pick an hour on the dial -> the dial switches to minutes -> pick minutes -> OK. */
(function () {
  'use strict';
  var root = document.querySelector('[data-clock]');
  if (!root) return;

  var hidden = root.querySelector('input[type="hidden"]');
  var trigger = root.querySelector('.clock-trigger');
  var triggerText = root.querySelector('.clock-trigger-text');
  var pop = root.querySelector('.clock-pop');
  var dial = root.querySelector('.clock-dial');
  var hand = root.querySelector('.clock-hand');
  var hourBtn = root.querySelector('[data-part="hour"]');
  var minBtn = root.querySelector('[data-part="minute"]');
  var ampmBtns = root.querySelectorAll('[data-ampm]');
  var PLACEHOLDER = triggerText.textContent;

  // Calling hours: 9 am to 8 pm (matches the form's validation).
  var MIN_H = 9, MAX_H = 20;

  var state = { h: 11, m: 0, pm: false, mode: 'hour' };
  var marks = [];

  function pad(n) { return ('0' + n).slice(-2); }
  function to24(h12, pm) { return (h12 % 12) + (pm ? 12 : 0); }
  function allowedHour(h12, pm) { var h = to24(h12, pm); return h >= MIN_H && h <= MAX_H; }

  // Build the 12 positions once; their labels change between hour and minute mode.
  for (var i = 0; i < 12; i++) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'clock-mark';
    var ang = (i * 30 - 90) * Math.PI / 180;
    b.style.left = (50 + 38 * Math.cos(ang)) + '%';
    b.style.top = (50 + 38 * Math.sin(ang)) + '%';
    b.setAttribute('data-i', i);
    b.addEventListener('click', onMark);
    dial.appendChild(b);
    marks.push(b);
  }

  function render() {
    hourBtn.textContent = state.h;
    minBtn.textContent = pad(state.m);
    hourBtn.classList.toggle('is-active', state.mode === 'hour');
    minBtn.classList.toggle('is-active', state.mode === 'minute');
    hourBtn.setAttribute('aria-pressed', state.mode === 'hour');
    minBtn.setAttribute('aria-pressed', state.mode === 'minute');
    Array.prototype.forEach.call(ampmBtns, function (a) {
      var on = (a.getAttribute('data-ampm') === 'pm') === state.pm;
      a.classList.toggle('is-active', on);
      a.setAttribute('aria-pressed', on);
    });
    marks.forEach(function (b, i) {
      if (state.mode === 'hour') {
        var h12 = i === 0 ? 12 : i;
        b.textContent = h12;
        b.setAttribute('aria-label', h12 + ' ' + (state.pm ? 'PM' : 'AM'));
        b.disabled = !allowedHour(h12, state.pm);
        b.classList.toggle('is-selected', h12 === state.h);
      } else {
        b.textContent = pad(i * 5);
        b.setAttribute('aria-label', pad(i * 5) + ' minutes');
        b.disabled = false;
        b.classList.toggle('is-selected', i * 5 === state.m);
      }
    });
    var idx = state.mode === 'hour' ? state.h % 12 : state.m / 5;
    hand.style.transform = 'rotate(' + (idx * 30) + 'deg)';
  }

  function onMark(e) {
    var i = +e.currentTarget.getAttribute('data-i');
    if (state.mode === 'hour') {
      state.h = i === 0 ? 12 : i;
      state.mode = 'minute';
    } else {
      state.m = i * 5;
    }
    render();
  }

  function setAmPm(pm) {
    state.pm = pm;
    // If the chosen hour falls outside calling hours, move to the nearest allowed one.
    if (!allowedHour(state.h, pm)) state.h = pm ? 12 : MIN_H;
    render();
  }

  function open() {
    var v = hidden.value;
    if (/^\d{2}:\d{2}$/.test(v)) {
      var h = +v.slice(0, 2);
      state.pm = h >= 12; state.h = h % 12 || 12; state.m = Math.round(+v.slice(3) / 5) * 5 % 60;
    } else {
      state.h = 11; state.m = 0; state.pm = false;
    }
    state.mode = 'hour';
    render();
    pop.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    hourBtn.focus();
  }

  function close() {
    pop.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.focus();
  }

  function commit(value) {
    hidden.value = value;
    triggerText.textContent = value
      ? state.h + ':' + pad(state.m) + ' ' + (state.pm ? 'PM' : 'AM')
      : PLACEHOLDER;
    trigger.classList.toggle('is-empty', !value);
    hidden.dispatchEvent(new Event('change', { bubbles: true }));
  }

  trigger.addEventListener('click', function () { pop.hidden ? open() : close(); });
  hourBtn.addEventListener('click', function () { state.mode = 'hour'; render(); });
  minBtn.addEventListener('click', function () { state.mode = 'minute'; render(); });
  Array.prototype.forEach.call(ampmBtns, function (a) {
    a.addEventListener('click', function () { setAmPm(a.getAttribute('data-ampm') === 'pm'); });
  });
  root.querySelector('[data-clock-ok]').addEventListener('click', function () {
    commit(pad(to24(state.h, state.pm)) + ':' + pad(state.m));
    close();
  });
  root.querySelector('[data-clock-clear]').addEventListener('click', function () { commit(''); close(); });
  pop.querySelector('.clock-backdrop').addEventListener('click', close);
  pop.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(); }
  });

  // Clear the picker when the form is reset after a successful enquiry.
  var form = root.closest('form');
  if (form) form.addEventListener('reset', function () { setTimeout(function () { commit(''); }, 0); });
})();
