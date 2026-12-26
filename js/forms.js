/* Reusable enquiry modal + lead submission.
   Every CTA with [data-enquire] opens the same modal; data-title,
   data-interest and data-source customise it. */
(function () {
  'use strict';
  var cfg = window.SITE_CONFIG || {};
  var lead = cfg.lead || {};
  var TV = window.TV || {};

  /* ---------- UTM capture (persist for the session) ---------- */
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  var utm = {};
  try {
    var params = new URLSearchParams(window.location.search);
    var stored = JSON.parse(sessionStorage.getItem('tv_utm') || '{}');
    UTM_KEYS.forEach(function (k) { utm[k] = params.get(k) || stored[k] || ''; });
    sessionStorage.setItem('tv_utm', JSON.stringify(utm));
  } catch (e) { UTM_KEYS.forEach(function (k) { utm[k] = ''; }); }

  /* ---------- Elements ---------- */
  var modal = document.getElementById('enquiryModal');
  var dialog = modal.querySelector('.modal-dialog');
  var form = document.getElementById('enquiryForm');
  var titleEl = document.getElementById('modalTitle');
  var submitBtn = document.getElementById('submitBtn');
  var statusEl = document.getElementById('formStatus');
  var views = modal.querySelectorAll('.modal-view');
  var lastTrigger = null;
  var openedAt = 0;
  var submitting = false;
  var currentTitle = '';
  var currentInterest = 'General Enquiry';

  function showView(name) {
    views.forEach(function (v) { v.hidden = v.getAttribute('data-view') !== name; });
    var heading = modal.querySelector('.modal-view[data-view="' + name + '"] .modal-title');
    if (name !== 'form' && heading) heading.focus();
  }

  /* ---------- Open / close ---------- */
  function openModal(trigger) {
    lastTrigger = trigger || null;
    if (TV.closeNav) TV.closeNav();
    var title = (trigger && trigger.getAttribute('data-title')) || 'Request price & availability';
    var interest = (trigger && trigger.getAttribute('data-interest')) || 'General Enquiry';
    var source = (trigger && trigger.getAttribute('data-source')) || 'unknown';
    currentTitle = title;
    titleEl.textContent = title;
    currentInterest = interest;
    form.elements.cta_source.value = source;
    // Pre-select the configuration that matches the button the visitor clicked (if any).
    var cfgSel = form.elements.configuration;
    if (cfgSel) {
      cfgSel.value = Array.prototype.some.call(cfgSel.options, function (o) { return o.value === interest; }) ? interest : '';
      cfgSel.classList.toggle('is-empty', !cfgSel.value);
    }
    var dateEl = form.elements.preferred_date;
    if (dateEl) { dateEl.min = todayISO(); dateEl.classList.toggle('is-empty', !dateEl.value); }
    clearErrors();
    showView('form');

    modal.hidden = false;
    document.body.classList.add('no-scroll');
    openedAt = Date.now();
    requestAnimationFrame(function () {
      modal.classList.add('is-open');
      setTimeout(function () { form.elements.name.focus({ preventScroll: true }); }, 120);
    });
    document.addEventListener('keydown', onKey);
  }

  function closeModal() {
    if (modal.hidden) return;
    modal.classList.remove('is-open');
    document.removeEventListener('keydown', onKey);
    var done = function () {
      modal.hidden = true;
      document.body.classList.remove('no-scroll');
      if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus({ preventScroll: true });
    };
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    reduce ? done() : setTimeout(done, 420);
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key === 'Tab') {
      // Focus trap within the dialog
      var f = Array.prototype.filter.call(
        dialog.querySelectorAll('a[href], button:not([disabled]), input:not([type="hidden"]):not([tabindex="-1"]), select, [tabindex]:not([tabindex="-1"])'),
        function (el) { return el.offsetParent !== null && !el.closest('[hidden]'); }
      );
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-enquire]');
    if (t) { e.preventDefault(); openModal(t); return; }
    if (e.target.closest('#enquiryModal [data-close]')) closeModal();
    if (e.target.closest('#enquiryModal [data-retry]')) showView('form');
  });

  /* ---------- Validation ---------- */
  // Optional fields may be absent from the form markup
  function fieldValue(name) { var el = form.elements[name]; return el && el.value ? el.value.trim() : ''; }

  function setError(name, msg) {
    var el = document.getElementById('e-' + name);
    var input = form.elements[name];
    var field = input && (input.closest ? input.closest('.field') : null);
    if (el) el.textContent = msg || '';
    if (field) field.classList.toggle('has-error', !!msg);
    if (input && input.setAttribute) input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (input && el && input.setAttribute) { msg ? input.setAttribute('aria-describedby', el.id) : input.removeAttribute('aria-describedby'); }
  }
  function clearErrors() {
    ['name', 'phone', 'email', 'preferred_date', 'preferred_time'].forEach(function (n) { setError(n, ''); });
    statusEl.textContent = '';
  }

  // Digits only, with an optional leading "+"; at most 20 digits.
  form.elements.phone.addEventListener('input', function () {
    var plus = this.value.trim().charAt(0) === '+' ? '+' : '';
    this.value = plus + this.value.replace(/\D/g, '').slice(0, 20);
    // Once an error is showing, clear it as soon as the number reaches 10 digits.
    if (this.getAttribute('aria-invalid') === 'true' && isValidPhone(this.value)) setError('phone', '');
  });
  // Check the number when the visitor leaves the field, not only on submit.
  form.elements.phone.addEventListener('blur', function () {
    var v = this.value.trim();
    if (v) setError('phone', isValidPhone(v) ? '' : PHONE_ERROR);
  });

  var PHONE_ERROR = 'Please Enter a valid phone number.';
  // Minimum 10 digits (optional leading "+"), at most 20.
  function isValidPhone(v) { return /^\+?\d{10,20}$/.test(v.trim()); }

  // Grey placeholder text until a real option is picked
  if (form.elements.configuration) {
    form.elements.configuration.addEventListener('change', function () { this.classList.toggle('is-empty', !this.value); });
  }

  // Today's date as YYYY-MM-DD in the visitor's own time zone (for the date picker's minimum).
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  if (form.elements.preferred_date) {
    form.elements.preferred_date.addEventListener('change', function () {
      this.classList.toggle('is-empty', !this.value);
      if (this.getAttribute('aria-invalid') === 'true' && (!this.value || this.value >= todayISO())) setError('preferred_date', '');
    });
  }

  if (form.elements.preferred_time) {
    form.elements.preferred_time.addEventListener('change', function () {
      this.classList.toggle('is-empty', !this.value);
      if (this.getAttribute('aria-invalid') === 'true') setError('preferred_time', '');
    });
  }
  // "16:30" -> "4:30 pm" for the lead and the WhatsApp message.
  function formatTime(v) {
    var m = /^(\d{2}):(\d{2})/.exec(v || '');
    if (!m) return '';
    var h = +m[1], ap = h >= 12 ? 'pm' : 'am';
    h = h % 12 || 12;
    return h + ':' + m[2] + ' ' + ap;
  }

  function validate() {
    var ok = true;
    var name = form.elements.name.value.trim();
    var phone = form.elements.phone.value.trim();
    var email = fieldValue('email');
    if (name.length < 2 || !/^[\p{L} .'-]+$/u.test(name)) { setError('name', 'Enter your full name using letters only.'); ok = false; } else setError('name', '');
    if (!isValidPhone(phone)) { setError('phone', PHONE_ERROR); ok = false; } else setError('phone', '');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setError('email', 'Enter an email address like name@example.com.'); ok = false; } else setError('email', '');
    var pDate = fieldValue('preferred_date');
    if (pDate && pDate < todayISO()) { setError('preferred_date', 'Choose today or a later date.'); ok = false; } else setError('preferred_date', '');
    var pTime = fieldValue('preferred_time');
    var now = new Date(), nowHM = ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2);
    if (pTime && (pTime < '09:00' || pTime > '20:00')) { setError('preferred_time', 'Choose a time between 9 am and 8 pm.'); ok = false; }
    else if (pTime && pDate === todayISO() && pTime < nowHM) { setError('preferred_time', 'That time has passed today. Choose a later time.'); ok = false; }
    else setError('preferred_time', '');
    if (!ok) {
      var firstBad = form.querySelector('[aria-invalid="true"]');
      if (firstBad) firstBad.focus();
    }
    return ok;
  }

  function selectedConfiguration() {
    var s = form.elements.configuration;
    return s ? s.value : '';
  }

  /* ---------- Payload ---------- */
  function buildPayload() {
    var raw = {
      name: form.elements.name.value.trim(),
      phone: form.elements.phone.value.trim(),
      email: fieldValue('email'), // optional
      // The visitor's chosen configuration; falls back to the CTA's category when none is picked.
      property_category: selectedConfiguration() || currentInterest,
      preferred_date: fieldValue('preferred_date'),   // YYYY-MM-DD, empty if not chosen
      preferred_time: formatTime(fieldValue('preferred_time')),   // e.g. "4:30 pm", empty = any time
      cta_source: form.elements.cta_source.value,
      cta_title: currentTitle,
      campaign: lead.campaign || '',
      project: (cfg.project && cfg.project.name) || '',
      page_url: window.location.href,
      referrer: document.referrer || '',
      submitted_at: new Date().toISOString()
    };
    UTM_KEYS.forEach(function (k) { raw[k] = utm[k]; });
    var extra = lead.extraFields || {};
    Object.keys(extra).forEach(function (k) { raw[k] = extra[k]; });
    var map = lead.fieldMap || {};
    var out = {};
    Object.keys(raw).forEach(function (k) { out[map[k] || k] = raw[k]; });
    return { raw: raw, mapped: out };
  }

  function whatsappFromLead(raw) {
    var msg = 'Hello,\n\nI am interested in Prestige Seascapes, Goa by Prestige Group (' + currentTitle + ').\n\n' +
      'My name: ' + raw.name + '\n' +
      'My number: ' + raw.phone +
      (selectedConfiguration() ? '\nConfiguration: ' + selectedConfiguration() : '') +
      (raw.email ? '\nMy email: ' + raw.email : '') +
      (raw.preferred_date || raw.preferred_time ? '\nBest time to call: ' + [raw.preferred_date, raw.preferred_time].filter(Boolean).join(', ') : '');
    return TV.whatsappUrl ? TV.whatsappUrl(msg) : '#';
  }

  function showError(text, raw) {
    document.getElementById('errorText').textContent = text;
    var waBtn = document.getElementById('errorWhatsapp');
    if (lead.fallbackToWhatsApp && TV.whatsappEnabled) {
      waBtn.hidden = false;
      waBtn.href = whatsappFromLead(raw);
    } else {
      waBtn.hidden = true;
    }
    showView('error');
  }

  function setLoading(on) {
    submitting = on;
    submitBtn.disabled = on;
    submitBtn.classList.toggle('is-loading', on);
    submitBtn.querySelector('.btn-label').textContent = on ? 'Sending…' : 'Send enquiry';
  }

  /* ---------- Thank-you page ---------- */
  // Hands the first name to thank-you.html through sessionStorage (kept out of the URL so
  // personal details never reach analytics or server logs), then opens that page.
  function goToThankYou(raw, wantsBrochure, waitForAnalytics) {
    try {
      sessionStorage.setItem('tv_thanks', JSON.stringify({
        firstName: String(raw.name || '').split(/\s+/)[0].slice(0, 40),
        brochure: !!wantsBrochure
      }));
    } catch (e) { /* ignore */ }
    var url = (lead.thankYouUrl || 'thank-you.html');
    // Give tag managers a moment to send the lead_submit event before the page changes.
    setTimeout(function () { window.location.assign(url); }, waitForAnalytics ? 400 : 0);
  }

  /* ---------- Submit ---------- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (submitting) return;
    statusEl.textContent = '';
    if (!validate()) return;

    // Abuse protection: honeypot + minimum fill time. Bots get a silent no-op.
    if (form.elements.company_website.value) return;
    if (Date.now() - openedAt < 2500) {
      statusEl.textContent = 'Please check your details, then select Send enquiry again.';
      return;
    }

    var payload = buildPayload();

    // Duplicate guard: the same phone + category within 2 minutes is not resent.
    var dupKey = payload.raw.phone + '|' + payload.raw.property_category;
    try {
      var last = JSON.parse(sessionStorage.getItem('tv_last_lead') || '{}');
      if (last.key === dupKey && Date.now() - last.t < 120000) {
        goToThankYou(payload.raw, false);
        return;
      }
    } catch (err) { /* ignore */ }

    if (!lead.endpoint) {
      if (window.console) console.warn('[Prestige Seascapes] SITE_CONFIG.lead.endpoint is empty; enquiry not sent.');
      showError('Online enquiries are not switched on for this page yet, so your details were not sent. Reach our advisor directly instead:', payload.raw);
      return;
    }

    setLoading(true);
    var controller = 'AbortController' in window ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, lead.timeoutMs || 15000);

    var isJson = (lead.format || 'json') === 'json';
    fetch(lead.endpoint, {
      method: lead.method || 'POST',
      headers: isJson ? { 'Content-Type': 'application/json', 'Accept': 'application/json' }
                      : { 'Content-Type': 'application/x-www-form-urlencoded', 'Accept': 'application/json' },
      body: isJson ? JSON.stringify(payload.mapped) : new URLSearchParams(payload.mapped).toString(),
      signal: controller ? controller.signal : undefined
    }).then(function (res) {
      clearTimeout(timer);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      // Respect an explicit failure flag if the backend returns JSON
      return res.text().then(function (txt) {
        var data = null;
        try { data = txt ? JSON.parse(txt) : null; } catch (e) { /* non-JSON OK */ }
        if (data && (data.success === false || data.status === 'error')) {
          throw new Error(data.message || 'Rejected by server');
        }
        return data;
      });
    }).then(function () {
      try { sessionStorage.setItem('tv_last_lead', JSON.stringify({ key: dupKey, t: Date.now() })); } catch (e) { /* ignore */ }
      var bl = document.getElementById('brochureLink');
      var brochure = cfg.project && cfg.project.brochureUrl;
      var wantsBrochure = !!(brochure && /brochure/i.test(payload.raw.cta_source + currentTitle));
      bl.hidden = !wantsBrochure;
      if (brochure) bl.href = brochure;
      var pushed = false;
      if (cfg.analytics && cfg.analytics.pushDataLayer) {
        window.dataLayer = window.dataLayer || [];
        window.dataLayer.push({ event: 'lead_submit', cta_source: payload.raw.cta_source, property_category: payload.raw.property_category });
        pushed = true;
      }
      form.reset();
      goToThankYou(payload.raw, wantsBrochure, pushed);
    }).catch(function (err) {
      clearTimeout(timer);
      if (window.console) console.error('[Prestige Seascapes] Lead submission failed:', err);
      var timedOut = err && err.name === 'AbortError';
      showError(timedOut
        ? 'The server took too long to respond, so we can\'t confirm your enquiry was received. Reach our advisor directly instead:'
        : 'Our server didn\'t accept the enquiry, so your details were not saved. Reach our advisor directly instead:', payload.raw);
    }).then(function () { setLoading(false); });
  });
})();
