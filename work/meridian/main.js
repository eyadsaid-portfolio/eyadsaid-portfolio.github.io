/* MERIDIAN DEFENSE — case urgency checker (demo only, nothing transmitted) */
(function () {
  'use strict';
  var burger = document.getElementById('burger'), nav = document.getElementById('navlinks');
  if (burger && nav) burger.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  var root = document.querySelector('[data-case-checker]');
  if (!root) return;

  var SITUATIONS = [
    { id: 'investigators', label: 'I have been contacted by investigators', hint: 'A request to talk, a letter, or a call from police or an authority' },
    { id: 'charged', label: 'I have been formally charged', hint: 'A charge has been filed and you have been told what it is' },
    { id: 'courtdate', label: 'I have an upcoming court date', hint: 'A hearing or trial date is already set' },
    { id: 'family', label: 'A family member needs legal assistance', hint: 'You are asking on behalf of someone else' },
    { id: 'guidance', label: 'I need general legal guidance', hint: 'No specific event yet; you want to understand the position' }
  ];
  var URGENCY = [
    { id: 'immediate', label: 'Immediate attention may be needed', note: 'high', message: 'If immediate danger is involved, contact your local emergency services.' },
    { id: 'within48Hours', label: 'Within the next 48 hours', note: 'high', message: 'You may wish to seek qualified legal guidance promptly.' },
    { id: 'within7Days', label: 'Within the next 7 days', note: 'medium', message: 'Consider arranging a consultation before the relevant date.' },
    { id: 'unknown', label: 'No known deadline', note: 'standard', message: 'A general consultation may help clarify possible next steps.' }
  ];
  var CONTACT = [{ id: 'phone', label: 'Phone call', hint: 'A callback to a number you provide' }, { id: 'email', label: 'Email', hint: 'A written reply to an address you provide' }];

  var state = { situation: null, urgency: null, contactMethod: null, firstName: '', phone: '', email: '', step: 1, complete: false };
  var steps = root.querySelectorAll('[data-step]');
  var review = root.querySelector('[data-review]');
  var prog = root.querySelector('.checker__progress');
  var err = root.querySelector('.err');
  var done = root.querySelector('[data-done]');

  function el(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function find(id) { return SITUATIONS.filter(function (s) { return s.id === id; })[0] || URGENCY.filter(function (u) { return u.id === id; })[0] || CONTACT.filter(function (c) { return c.id === id; })[0]; }
  function clear() { err.textContent = ''; }

  function optionsInto(container, list, key) {
    container.innerHTML = '';
    list.forEach(function (o) {
      var b = el('button', null, o.label + (o.hint ? '<small>' + o.hint + '</small>' : ''));
      b.type = 'button';
      b.setAttribute('aria-pressed', state[key] === o.id ? 'true' : 'false');
      b.addEventListener('click', function () {
        state[key] = o.id;
        Array.prototype.forEach.call(container.querySelectorAll('button'), function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        clear();
      });
      container.appendChild(b);
    });
  }

  function build() {
    steps[0].innerHTML = '<span class="q">Step 1 of 4</span><h3 tabindex="-1">What is the situation?</h3><p class="sub" style="font-size:15px">Choose the closest description. Do not include names, allegations or details here.</p><div class="opts" data-opts></div>';
    steps[1].innerHTML = '<span class="q">Step 2 of 4</span><h3 tabindex="-1">How urgent is it?</h3><p class="sub" style="font-size:15px">This helps the firm decide how quickly to respond. It is not an assessment of your case.</p><div class="opts" data-opts></div>';
    steps[2].innerHTML = '<span class="q">Step 3 of 4</span><h3 tabindex="-1">How should the firm reply?</h3><p class="sub" style="font-size:15px">Choose one. You will provide that contact detail on the next step.</p><div class="opts" data-opts></div>';
    steps[3].innerHTML = '<span class="q">Step 4 of 4</span><h3 tabindex="-1">Where should the reply go?</h3><div style="margin-top:16px"><label for="c-first">First name</label><input id="c-first" type="text" autocomplete="given-name"><div style="height:14px"></div><div id="c-field"></div></div>';
    function nav(i) {
      var n = el('div', 'checker__nav');
      n.innerHTML = (i > 1 ? '<button type="button" class="btn btn--ghost" data-prev>Back</button>' : '') +
        '<span class="spacer"></span><button type="button" class="btn btn--gold" data-next>' + (i === 4 ? 'Review' : 'Continue') + '</button>';
      steps[i - 1].appendChild(n);
    }
    nav(1); nav(2); nav(3); nav(4);
    optionsInto(steps[0].querySelector('[data-opts]'), SITUATIONS, 'situation');
    optionsInto(steps[1].querySelector('[data-opts]'), URGENCY, 'urgency');
    optionsInto(steps[2].querySelector('[data-opts]'), CONTACT, 'contactMethod');
  }

  function renderContactField() {
    var box = document.getElementById('c-field');
    if (!box) return;
    if (state.contactMethod === 'email') {
      box.innerHTML = '<label for="c-email">Email</label><input id="c-email" type="email" autocomplete="email" value="' + (state.email || '') + '">';
      box.querySelector('input').addEventListener('input', function (e) { state.email = e.target.value; });
    } else {
      box.innerHTML = '<label for="c-phone">Phone</label><input id="c-phone" type="tel" autocomplete="tel" value="' + (state.phone || '') + '">';
      box.querySelector('input').addEventListener('input', function (e) { state.phone = e.target.value; });
    }
  }

  function show(n) {
    state.step = n;
    Array.prototype.forEach.call(steps, function (s, i) { s.hidden = (i !== n - 1); });
    review.hidden = true;
    done.hidden = true;
    Array.prototype.forEach.call(prog.children, function (s, i) { s.dataset.on = i < n ? 'true' : 'false'; });
    var h = steps[n - 1].querySelector('h3');
    if (n === 4) { renderContactField(); var f = document.getElementById('c-first'); if (f) f.value = state.firstName || ''; }
    if (h) h.focus({ preventScroll: true });
    clear();
  }

  function valid() {
    if (state.step === 1 && !state.situation) return 'Choose one option to continue.';
    if (state.step === 2 && !state.urgency) return 'Choose one option to continue.';
    if (state.step === 3 && !state.contactMethod) return 'Choose how the firm should reply.';
    if (state.step === 4) {
      var f = document.getElementById('c-first');
      state.firstName = f ? f.value.trim() : '';
      if (!state.firstName) return 'Add a first name so the reply can be addressed.';
      if (state.contactMethod === 'email') {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((state.email || '').trim())) return 'Add a valid email address.';
      } else if ((state.phone || '').replace(/[^\d]/g, '').length < 7) {
        return 'Add a phone number with at least 7 digits.';
      }
    }
    return '';
  }

  function showReview() {
    var s = find(state.situation), u = find(state.urgency), c = find(state.contactMethod);
    var detail = state.contactMethod === 'email' ? (state.email || '') : (state.phone || '');
    review.innerHTML = '<span class="q">Review</span><h3 tabindex="-1">Check before you send.</h3>' +
      '<p class="sub" style="font-size:15px">Nothing about the case itself has been collected. Only the four answers below.</p>' +
      '<div class="summary"><dl>' +
        '<dt>Situation</dt><dd>' + s.label + '</dd>' +
        '<dt>Time</dt><dd>' + u.label + ' <span class="urg" data-p="' + u.note + '">' + u.note + '</span></dd>' +
        '<dt>Reply by</dt><dd>' + c.label + '</dd>' +
        '<dt>Contact</dt><dd>' + state.firstName + ' &middot; ' + detail + '</dd>' +
      '</dl></div>' +
      '<p class="sub" style="font-size:14.5px">' + u.message + '</p>' +
      '<div class="checker__nav"><button type="button" class="btn btn--ghost" data-back>Back</button><span class="spacer"></span><button type="button" class="btn btn--gold" data-submit>Request a Callback</button></div>';
    Array.prototype.forEach.call(steps, function (s) { s.hidden = true; });
    review.hidden = false;
    done.hidden = true;
    Array.prototype.forEach.call(prog.children, function (s) { s.dataset.on = 'true'; });
    review.querySelector('h3').focus({ preventScroll: true });
    review.querySelector('[data-back]').addEventListener('click', function () { review.hidden = true; show(4); });
    review.querySelector('[data-submit]').addEventListener('click', complete);
  }

  function complete() {
    Array.prototype.forEach.call(steps, function (s) { s.hidden = true; });
    review.hidden = true;
    done.hidden = false;
    prog.dataset.complete = 'true';
    Array.prototype.forEach.call(prog.children, function (s) { s.dataset.on = 'true'; });
    var h = done.querySelector('h3');
    if (h) h.focus({ preventScroll: true });
    // clear all in-memory state
    state = { situation: null, urgency: null, contactMethod: null, firstName: '', phone: '', email: '', step: 1, complete: true };
  }

  root.addEventListener('click', function (e) {
    var t = e.target.closest('[data-next],[data-prev],[data-restart]');
    if (!t) return;
    if (t.hasAttribute('data-next')) {
      var msg = valid();
      if (msg) { err.textContent = msg; return; }
      if (state.step === 4) { showReview(); return; }
      show(state.step + 1);
    } else if (t.hasAttribute('data-prev')) {
      show(Math.max(1, state.step - 1));
    } else if (t.hasAttribute('data-restart')) {
      state = { situation: null, urgency: null, contactMethod: null, firstName: '', phone: '', email: '', step: 1, complete: false };
      build();
      show(1);
    }
  });

  build();
  show(1);
})();

/* general callback form */
(function () {
  'use strict';
  Array.prototype.forEach.call(document.querySelectorAll('form[data-demo-form]'), function (f) {
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var err = f.querySelector('.err'), bad = [];
      var name = f.querySelector('[name=name]'), email = f.querySelector('[name=email]'),
          phone = f.querySelector('[name=phone]'), consent = f.querySelector('[name=consent]');
      if (name && !name.value.trim()) bad.push('your name');
      if (phone && !phone.value.trim()) bad.push('a phone number');
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) bad.push('a valid email');
      if (consent && !consent.checked) bad.push('the confirmation box');
      if (bad.length) { err.textContent = 'Please add ' + bad.join(', ') + '.'; return; }
      err.textContent = '';
      f.hidden = true;
      var d = document.getElementById('fdone');
      if (d) { d.hidden = false; d.focus({ preventScroll: true }); }
    });
  });
})();
