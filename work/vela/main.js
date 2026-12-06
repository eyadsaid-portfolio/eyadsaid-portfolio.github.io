/* VELA Developments — site behaviour */
(function () {
  'use strict';
  var burger = document.getElementById('burger');
  var nav = document.getElementById('navlinks');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  var root = document.querySelector('[data-masterplan]');
  if (!root) return;

  var parcels = {
    A: { name: 'Parcel A — The Terraces', type: 'Apartments', units: '2 & 3 bedroom', area: '128 – 196 m²', price: 'EGP 6.4M – 9.8M', status: 'Available', note: 'Three low-rise blocks stepping down towards the central garden. East-facing balconies, two lifts per block.' },
    B: { name: 'Parcel B — The Court', type: 'Apartments', units: '1 & 2 bedroom', area: '84 – 142 m²', price: 'EGP 4.2M – 6.9M', status: 'Limited', note: 'The smallest units on the site, arranged around a shaded courtyard with the retail edge on the south side.' },
    C: { name: 'Parcel C — Garden Villas', type: 'Villas', units: '3 bedroom', area: '240 – 285 m²', price: 'EGP 12.5M – 15.2M', status: 'Available', note: 'Twelve villas in two rows, each with a private garden and a roof terrace set back from the street.' },
    D: { name: 'Parcel D — The Grove', type: 'Villas', units: '4 bedroom', area: '310 – 360 m²', price: 'EGP 16.8M – 19.4M', status: 'Limited', note: 'Six larger villas around an existing grove of mature trees, kept in place rather than cleared.' },
    E: { name: 'Parcel E — Linear Park', type: 'Landscape', units: 'Public realm', area: '1.8 ha', price: '—', status: 'Delivered', note: 'The spine of the site: a 320 m park connecting the two entrances, with a jogging loop and two play areas.' },
    F: { name: 'Parcel F — The Pavilion', type: 'Amenity', units: 'Clubhouse', area: '1,450 m²', price: '—', status: 'Delivered', note: 'Clubhouse with a 25 m pool, gym, two studios and a café facing the park.' }
  };

  var panel = root.querySelector('[data-mp-panel]');
  var buttons = root.querySelectorAll('[data-parcel]');

  function render(key) {
    var p = parcels[key];
    if (!p) {
      panel.innerHTML = '<h3>Choose a parcel</h3><p style="color:#8A9189;font-size:14px;margin:0">Select any area of the masterplan to see what is planned there.</p>';
      return;
    }
    var cls = p.status === 'Available' ? 'av' : (p.status === 'Limited' ? 'lim' : 'sold');
    panel.innerHTML =
      '<span class="state">' + p.status + '</span>' +
      '<h3>' + p.name + '</h3>' +
      '<p style="font-size:14.5px;color:#3B4642;margin:0">' + p.note + '</p>' +
      '<dl>' +
        '<dt>Type</dt><dd>' + p.type + '</dd>' +
        '<dt>Units</dt><dd>' + p.units + '</dd>' +
        '<dt>Area</dt><dd>' + p.area + '</dd>' +
        '<dt>Guide price</dt><dd>' + p.price + '</dd>' +
      '</dl>' +
      '<div style="margin-top:auto;padding-top:16px"><a class="btn btn--gold" href="contact.html?parcel=' + encodeURIComponent(key) + '">Reserve a viewing</a></div>' +
      '<p style="font-size:11.5px;color:#8A9189;margin:0">Illustrative figures for a fictional development.</p>';
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      buttons.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); });
      b.setAttribute('aria-pressed', 'true');
      render(b.dataset.parcel);
    });
    b.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      b.click();
    });
  });

  render(null);
})();

/* viewing form */
(function () {
  'use strict';
  var f = document.getElementById('viewing');
  if (!f) return;
  var q = new URLSearchParams(location.search);
  var parcel = document.getElementById('parcel');
  var note = document.getElementById('parcelNote');
  if (parcel && q.get('parcel')) {
    for (var i = 0; i < parcel.options.length; i++) {
      if (parcel.options[i].value === q.get('parcel')) parcel.selectedIndex = i;
    }
    if (note) { note.hidden = false; note.textContent = 'Parcel ' + q.get('parcel') + ' selected from the masterplan.'; }
  }
  f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var name = document.getElementById('vname');
    var email = document.getElementById('vemail');
    var phone = document.getElementById('vphone');
    var ok = document.getElementById('vconsent');
    var err = document.getElementById('verr');
    var missing = [];
    if (!name.value.trim()) missing.push('your name');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) missing.push('a valid email');
    if (!phone.value.trim()) missing.push('a phone number');
    if (!ok.checked) missing.push('the confirmation box');
    if (missing.length) { err.textContent = 'Please add ' + missing.join(', ') + '.'; return; }
    err.textContent = '';
    var s = document.getElementById('vsum');
    if (s) s.textContent = name.value.trim() + ' · ' + parcel.options[parcel.selectedIndex].text + (document.getElementById('vdate').value ? ' · ' + document.getElementById('vdate').value : '');
    f.hidden = true;
    var d = document.getElementById('vdone');
    if (d) { d.hidden = false; d.focus({ preventScroll: true }); }
  });
})();
