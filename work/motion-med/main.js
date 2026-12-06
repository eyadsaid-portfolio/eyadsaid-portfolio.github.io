/* MOTION / MED — site behaviour */
(function () {
  'use strict';
  var burger = document.getElementById('burger');
  var links = document.getElementById('navlinks');
  if (burger && links) {
    burger.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  var root = document.querySelector('[data-treatment-finder]');
  if (!root) return;

  var treatmentData = {
    neck: { label: 'Neck', symptoms: [
      { id: 'stiffness', label: 'Stiffness after long periods at a desk', service: 'Neck & Shoulder Rehabilitation', description: 'Explore an assessment of neck movement, posture and daily load.' },
      { id: 'headaches', label: 'Headaches linked to neck tension', service: 'Neck & Shoulder Rehabilitation', description: 'Discuss an assessment with a clinician before anything else is assumed.' },
      { id: 'post-surgery', label: 'Recovery after neck surgery', service: 'Post-operative Rehabilitation', description: 'Explore a staged rehabilitation assessment.' }
    ]},
    shoulder: { label: 'Shoulder', symptoms: [
      { id: 'overhead', label: 'Discomfort reaching overhead', service: 'Neck & Shoulder Rehabilitation', description: 'Explore an assessment of shoulder range and control.' },
      { id: 'sports', label: 'Sports-related shoulder discomfort', service: 'Sports Rehabilitation', description: 'Discuss an assessment built around your sport and goals.' },
      { id: 'post-surgery', label: 'Recovery after shoulder surgery', service: 'Post-operative Rehabilitation', description: 'Explore a rehabilitation assessment with a clinician.' }
    ]},
    back: { label: 'Back', symptoms: [
      { id: 'stiffness', label: 'Stiffness or movement limitation', service: 'Back & Spine Rehabilitation', description: 'Explore an assessment focused on movement and mobility.' },
      { id: 'posture', label: 'Posture-related concerns', service: 'Movement & Posture Assessment', description: 'Discuss movement habits and an appropriate assessment.' },
      { id: 'post-surgery', label: 'Post-surgery recovery', service: 'Post-operative Rehabilitation', description: 'Explore a rehabilitation assessment with a clinician.' }
    ]},
    hip: { label: 'Hip', symptoms: [
      { id: 'walking', label: 'Discomfort when walking or climbing stairs', service: 'Joint Mobility Rehabilitation', description: 'Explore an assessment of hip mobility and load tolerance.' },
      { id: 'sports', label: 'Sports-related hip or groin discomfort', service: 'Sports Rehabilitation', description: 'Discuss an assessment around your training goals.' },
      { id: 'post-surgery', label: 'Recovery after hip surgery', service: 'Post-operative Rehabilitation', description: 'Explore a staged rehabilitation assessment.' }
    ]},
    knee: { label: 'Knee', symptoms: [
      { id: 'sports', label: 'Sports-related discomfort', service: 'Sports Rehabilitation', description: 'Explore an assessment around your movement goals.' },
      { id: 'mobility', label: 'Movement limitation', service: 'Joint Mobility Rehabilitation', description: 'Discuss an assessment of your mobility concerns.' },
      { id: 'post-surgery', label: 'Post-surgery recovery', service: 'Post-operative Rehabilitation', description: 'Explore a rehabilitation assessment.' }
    ]},
    ankle: { label: 'Ankle & foot', symptoms: [
      { id: 'stability', label: 'Instability or repeated sprains', service: 'Sports Rehabilitation', description: 'Explore an assessment of balance, strength and control.' },
      { id: 'running', label: 'Discomfort when running', service: 'Movement & Posture Assessment', description: 'Discuss running load and an appropriate assessment.' },
      { id: 'post-surgery', label: 'Recovery after ankle surgery', service: 'Post-operative Rehabilitation', description: 'Explore a staged rehabilitation assessment.' }
    ]},
    multiple: { label: 'Several areas', symptoms: [
      { id: 'general', label: 'General movement concerns in more than one area', service: 'Movement & Posture Assessment', description: 'Explore a broader assessment that looks at how the areas work together.' },
      { id: 'sports', label: 'Sports performance across several joints', service: 'Sports Rehabilitation', description: 'Discuss an assessment built around your sport.' },
      { id: 'post-surgery', label: 'Recovery after more than one procedure', service: 'Post-operative Rehabilitation', description: 'Explore a rehabilitation assessment with a clinician.' }
    ]}
  };

  var state = { bodyArea: null, symptom: null, recommendedService: null, currentStep: 1 };
  var step1 = root.querySelector('[data-step="1"]');
  var step2 = root.querySelector('[data-step="2"]');
  var result = root.querySelector('[data-result]');
  var prog = root.querySelectorAll('[data-fprog] i');
  var label = root.querySelector('[data-flabel]');
  var errEl = root.querySelector('[data-ferr]');

  function setProgress(n) {
    state.currentStep = n;
    prog.forEach(function (d, i) { d.classList.toggle('on', i < n); });
    if (label) label.textContent = n >= 3 ? 'Recommendation' : 'Step ' + n + ' of 2';
  }

  function renderConcerns() {
    var area = treatmentData[state.bodyArea];
    if (!area) { if (errEl) errEl.textContent = 'That area is not available. Please choose another.'; return; }
    if (errEl) errEl.textContent = '';
    var html = area.symptoms.map(function (s) {
      return '<button type="button" class="choice" data-symptom="' + s.id + '" aria-pressed="false"><span>' + s.label + '</span></button>';
    }).join('');
    var box = step2.querySelector('[data-concerns]');
    box.innerHTML = html;
    box.querySelectorAll('[data-symptom]').forEach(function (b) {
      b.addEventListener('click', function () {
        box.querySelectorAll('[data-symptom]').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        state.symptom = b.dataset.symptom;
        recommend();
      });
    });
    var h = step2.querySelector('h4');
    step2.hidden = false;
    if (h) h.focus({ preventScroll: true });
    setProgress(2);
  }

  function recommend() {
    var area = treatmentData[state.bodyArea];
    var s = area.symptoms.filter(function (x) { return x.id === state.symptom; })[0];
    if (!s) { if (errEl) errEl.textContent = 'Please choose a concern.'; return; }
    state.recommendedService = s.service;
    result.innerHTML =
      '<span class="svc">Suggested service</span>' +
      '<h4>' + s.service + '</h4>' +
      '<p style="margin:0 0 6px;color:#2b4448">' + s.description + '</p>' +
      '<p style="font-size:14px;color:#78898A;margin:0">Selected area: <strong>' + area.label + '</strong> · Concern: <strong>' + s.label + '</strong></p>' +
      '<div class="result__actions">' +
        '<a class="btn" href="appointment.html?service=' + encodeURIComponent(s.service) + '&area=' + encodeURIComponent(area.label) + '">Request an assessment</a>' +
        '<a class="btn btn--ghost" href="treatments.html">Read about this treatment</a>' +
        '<button type="button" class="btn btn--ghost" data-restart>Start again</button>' +
      '</div>';
    result.hidden = false;
    setProgress(3);
    var r = result.querySelector('h4');
    if (r) { r.setAttribute('tabindex', '-1'); r.focus({ preventScroll: true }); }
    result.querySelector('[data-restart]').addEventListener('click', restart);
  }

  function restart() {
    state.bodyArea = null; state.symptom = null; state.recommendedService = null;
    root.querySelectorAll('[data-area]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    step2.hidden = true;
    result.hidden = true;
    if (errEl) errEl.textContent = '';
    setProgress(1);
    var h = step1.querySelector('h4');
    if (h) h.focus({ preventScroll: true });
  }

  root.querySelectorAll('[data-area]').forEach(function (b) {
    b.addEventListener('click', function () {
      root.querySelectorAll('[data-area]').forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      state.bodyArea = b.dataset.area;
      state.symptom = null;
      result.hidden = true;
      renderConcerns();
    });
  });

  root.querySelectorAll('.areas').forEach(function (g) {
    g.addEventListener('keydown', function (e) {
      if (['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].indexOf(e.key) === -1) return;
      var items = Array.prototype.slice.call(g.querySelectorAll('.area'));
      var i = items.indexOf(document.activeElement);
      if (i === -1) return;
      e.preventDefault();
      var n = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? i + 1 : i - 1;
      if (n < 0) n = items.length - 1;
      if (n >= items.length) n = 0;
      items[n].focus();
    });
  });

  setProgress(1);
})();

/* appointment page */
(function () {
  'use strict';
  var form = document.getElementById('appt');
  if (!form) return;
  var p = new URLSearchParams(window.location.search);
  var svc = document.getElementById('service');
  var areaNote = document.getElementById('fromFinder');
  if (svc && p.get('service')) {
    var found = false;
    for (var i = 0; i < svc.options.length; i++) {
      if (svc.options[i].value === p.get('service')) { svc.selectedIndex = i; found = true; }
    }
    if (!found) {
      var o = document.createElement('option');
      o.text = p.get('service'); o.value = p.get('service'); o.selected = true;
      svc.add(o);
    }
    if (areaNote) {
      areaNote.hidden = false;
      areaNote.textContent = 'From the treatment finder: ' + (p.get('area') || '') + ' — ' + p.get('service') + '.';
    }
  }
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var name = document.getElementById('pname');
    var phone = document.getElementById('pphone');
    var email = document.getElementById('pemail');
    var consent = document.getElementById('pconsent');
    var err = document.getElementById('perr');
    var problems = [];
    if (!name.value.trim()) problems.push('your name');
    if (!phone.value.trim()) problems.push('a phone number');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) problems.push('a valid email');
    if (!consent.checked) problems.push('the confirmation box');
    if (problems.length) { err.textContent = 'Please add ' + problems.join(', ') + '.'; return; }
    err.textContent = '';
    var summary = document.getElementById('psum');
    if (summary) {
      summary.textContent = name.value.trim() + ' · ' + svc.options[svc.selectedIndex].text +
        (document.getElementById('pdate').value ? ' · preferred ' + document.getElementById('pdate').value : '');
    }
    form.hidden = true;
    var done = document.getElementById('pdone');
    if (done) { done.hidden = false; done.focus({ preventScroll: true }); }
  });
})();
