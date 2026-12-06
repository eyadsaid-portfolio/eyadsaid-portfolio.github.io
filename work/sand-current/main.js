/* Sand & Current — site behaviour */
(function () {
  'use strict';

  /* ---------- nav ---------- */
  var nav = document.getElementById('nav');
  var burger = document.getElementById('burger');
  var links = document.getElementById('navlinks');
  if (nav) {
    var onScroll = function () {
      nav.classList.toggle('is-solid', window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
  if (burger && links) {
    burger.addEventListener('click', function () {
      var open = links.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  /* ---------- reveal ---------- */
  var rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && rv.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- journey builder ---------- */
  var root = document.querySelector('[data-journey-builder]');
  if (!root) return;

  var destinations = {
    redSea: {
      name: 'The Red Sea', defaultDuration: 5,
      highlights: ['Coastal relaxation', 'Marine experiences', 'Boutique stays'],
      plan: [
        'Arrival and a slow first evening on the coast',
        'Private boat to a southern reef, back by early afternoon',
        'Desert edge at sunset, dinner under the stars',
        'A day with nothing scheduled, or a second boat if you want it',
        'Transfer and departure'
      ]
    },
    siwa: {
      name: 'Siwa Oasis', defaultDuration: 4,
      highlights: ['Oasis landscapes', 'Desert exploration', 'Local culture'],
      plan: [
        'Arrival through the palm groves, evening in the old town',
        'Salt lakes at sunrise, afternoon in a grove with a Siwan host',
        'Desert camp: dunes, a fire, and a night on the sand',
        'Slow morning, then back to Cairo'
      ]
    },
    nile: {
      name: 'The Nile', defaultDuration: 5,
      highlights: ['River experiences', 'Historical exploration', 'Slow travel'],
      plan: [
        'Board at Luxor, afternoon on deck',
        'West Bank at first light, back on the boat by ten',
        'Sailing day: two moorings, no sites, no schedule',
        'Edfu and Kom Ombo, one of them at opening time',
        'Aswan, and a last dinner on the upper deck'
      ]
    }
  };

  var state = { destination: null, startDate: '', endDate: '', travelStyle: null, travellers: 2, currentStep: 1 };

  var steps = root.querySelectorAll('.jstep');
  var dots = root.querySelectorAll('[data-progress] i');
  var label = root.querySelector('[data-step-label]');
  var live = root.querySelector('[data-live-preview]');
  var review = root.querySelector('[data-review]');
  var quote = root.querySelector('[data-quote]');
  var navs = { 1: root.querySelector('[data-nav-1]'), 2: root.querySelector('[data-nav-2]'), 3: root.querySelector('[data-nav-3]') };

  function fmt(d) {
    if (!d) return '—';
    var p = d.split('-');
    var dt = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2]));
    return dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  }
  function nights() {
    if (!state.startDate || !state.endDate) return 0;
    var a = new Date(state.startDate), b = new Date(state.endDate);
    return Math.round((b - a) / 86400000);
  }
  function todayISO() {
    var d = new Date();
    return d.toISOString().slice(0, 10);
  }

  function showStep(n) {
    state.currentStep = n;
    steps.forEach(function (s) { s.hidden = +s.dataset.step !== n; });
    dots.forEach(function (d, i) { d.classList.toggle('on', i < n); });
    Object.keys(navs).forEach(function (k) { if (navs[k]) navs[k].hidden = +k !== n; });
    if (label) label.textContent = 'Step ' + n + ' of 4';
    var h = steps[n - 1].querySelector('h4');
    if (h) h.focus({ preventScroll: true });
  }

  function itinerary() {
    var d = destinations[state.destination];
    if (!d) return [];
    var n = nights() || d.defaultDuration;
    var plan = d.plan.slice();
    while (plan.length < n) {
      plan.splice(plan.length - 1, 0, 'Open day — kept free on purpose');
    }
    return plan.slice(0, n);
  }

  function summaryHTML() {
    var d = state.destination ? destinations[state.destination].name : null;
    return '<dl>' +
      '<dt>Region</dt><dd>' + (d || 'Not chosen') + '</dd>' +
      '<dt>Dates</dt><dd>' + (state.startDate ? fmt(state.startDate) + ' → ' + (state.endDate ? fmt(state.endDate) : '—') : 'Not set') + '</dd>' +
      '<dt>Nights</dt><dd>' + (nights() > 0 ? nights() : '—') + '</dd>' +
      '<dt>Style</dt><dd>' + (state.travelStyle || 'Not chosen') + '</dd>' +
      '<dt>Travellers</dt><dd>' + state.travellers + '</dd>' +
      '</dl>';
  }

  function renderLive() {
    if (!live) return;
    if (!state.destination && !state.startDate) return;
    live.innerHTML = '<h5>Summary</h5>' + summaryHTML() +
      (state.destination ? '<p style="font-size:13px;color:#656A4C;margin:0">' + destinations[state.destination].highlights.join(' · ') + '</p>' : '');
  }

  function renderReview() {
    if (!review) return;
    var d = destinations[state.destination];
    var items = itinerary().map(function (t, i) {
      return '<li><b>' + String(i + 1).padStart(2, '0') + '</b><span>' + t + '</span></li>';
    }).join('');
    review.innerHTML = '<h5>' + d.name + ' · ' + itinerary().length + ' nights</h5>' + summaryHTML() +
      '<ul class="itin">' + items + '</ul>' +
      '<p style="font-size:12.5px;color:#656A4C;margin-top:16px">Sketch only. No place is held and no guide is booked at this stage.</p>';
    if (quote) {
      var q = 'contact.html?destination=' + encodeURIComponent(state.destination) +
        '&start=' + encodeURIComponent(state.startDate) + '&end=' + encodeURIComponent(state.endDate) +
        '&style=' + encodeURIComponent(state.travelStyle || '') + '&travellers=' + state.travellers;
      quote.setAttribute('href', q);
    }
  }

  function err(step, msg) {
    var el = root.querySelector('[data-err-' + step + ']');
    if (el) el.textContent = msg || '';
  }

  /* destination cards */
  root.querySelectorAll('[data-dest]').forEach(function (b) {
    b.addEventListener('click', function () {
      root.querySelectorAll('[data-dest]').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      state.destination = b.dataset.dest;
      renderLive();
    });
  });

  /* travel style */
  root.querySelectorAll('[data-style]').forEach(function (b) {
    b.addEventListener('click', function () {
      root.querySelectorAll('[data-style]').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      state.travelStyle = b.dataset.style;
      renderLive();
    });
  });

  var sd = root.querySelector('[data-start]');
  var ed = root.querySelector('[data-end]');
  var tv = root.querySelector('[data-travellers]');
  if (sd) { sd.min = todayISO(); sd.addEventListener('change', function () { state.startDate = sd.value; if (ed) ed.min = sd.value; err(2, ''); renderLive(); }); }
  if (ed) { ed.addEventListener('change', function () { state.endDate = ed.value; err(2, ''); renderLive(); }); }
  if (tv) { tv.addEventListener('change', function () { var v = parseInt(tv.value, 10); state.travellers = isNaN(v) ? 2 : Math.min(12, Math.max(1, v)); tv.value = state.travellers; renderLive(); }); }

  root.querySelectorAll('[data-next]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (state.currentStep === 1 && !state.destination) { return; }
      if (state.currentStep === 2) {
        if (!state.startDate || !state.endDate) { err(2, 'Choose both dates to continue.'); return; }
        if (new Date(state.startDate) < new Date(todayISO())) { err(2, 'Arrival cannot be in the past.'); return; }
        if (new Date(state.endDate) <= new Date(state.startDate)) { err(2, 'Departure must be after arrival.'); return; }
        err(2, '');
      }
      if (state.currentStep === 3) {
        if (!state.travelStyle) { err(3, 'Pick a travel style to continue.'); return; }
        err(3, '');
        renderReview();
      }
      if (state.currentStep < 4) showStep(state.currentStep + 1);
    });
  });

  root.querySelectorAll('[data-prev]').forEach(function (b) {
    b.addEventListener('click', function () { if (state.currentStep > 1) showStep(state.currentStep - 1); });
  });

  /* keyboard: arrows within option groups */
  root.querySelectorAll('.optgrid').forEach(function (g) {
    g.addEventListener('keydown', function (e) {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      var items = Array.prototype.slice.call(g.querySelectorAll('.opt'));
      var i = items.indexOf(document.activeElement);
      if (i === -1) return;
      e.preventDefault();
      var next = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? i + 1 : i - 1;
      if (next < 0) next = items.length - 1;
      if (next >= items.length) next = 0;
      items[next].focus();
    });
  });

  renderLive();
})();

/* ---------- contact page ---------- */
(function () {
  'use strict';
  var form = document.getElementById('inquiry');
  var done = document.getElementById('formDone');
  var errEl = document.getElementById('formErr');

  /* prefill from the journey builder */
  var p = new URLSearchParams(window.location.search);
  if (form && (p.get('destination') || p.get('start'))) {
    var d = document.getElementById('destination');
    var s = document.getElementById('start');
    var e = document.getElementById('end');
    var st = document.getElementById('style');
    var tv = document.getElementById('travellers');
    if (d && p.get('destination')) d.value = p.get('destination');
    if (s && p.get('start')) s.value = p.get('start');
    if (e && p.get('end')) e.value = p.get('end');
    if (st && p.get('style')) st.value = p.get('style');
    if (tv && p.get('travellers')) tv.value = p.get('travellers');
  }

  if (!form) return;

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var name = document.getElementById('name');
    var email = document.getElementById('email');
    var consent = document.getElementById('consent');
    var problems = [];
    if (!name.value.trim()) problems.push('your name');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) problems.push('a valid email');
    if (!consent.checked) problems.push('the confirmation box');
    if (problems.length) {
      if (errEl) errEl.textContent = 'Please add ' + problems.join(', ') + '.';
      return;
    }
    if (errEl) errEl.textContent = '';

    var parts = [];
    var region = document.getElementById('destination');
    var style = document.getElementById('style');
    var start = document.getElementById('start');
    var end = document.getElementById('end');
    var tv = document.getElementById('travellers');
    var cm = document.getElementById('contactMethod');
    if (region && region.value) parts.push('Region: ' + region.options[region.selectedIndex].text);
    if (style && style.value) parts.push('Style: ' + style.value);
    if (start && start.value) parts.push('Arrival: ' + start.value);
    if (end && end.value) parts.push('Departure: ' + end.value);
    if (tv && tv.value) parts.push('Travellers: ' + tv.value);
    if (cm && cm.value) parts.push('Preferred reply: ' + cm.value);
    var summary = document.getElementById('formSummary');
    if (summary) summary.textContent = name.value.trim() + ' — ' + parts.join(' · ');

    form.hidden = true;
    if (done) { done.hidden = false; done.setAttribute('tabindex', '-1'); done.focus({ preventScroll: true }); }
  });
})();
