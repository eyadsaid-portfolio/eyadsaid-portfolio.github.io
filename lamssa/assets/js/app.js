/* Lamssa — shared UI helpers (all pages). UI text is Arabic; code is English. */
(function (global) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var toastTimer = null;
  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) { alert(msg); return; }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 3500);
  }

  function statusPill(status) {
    var label = (global.Lamssa && Lamssa.STATUS_AR[status]) || status;
    return '<span class="pill p-' + status + '">' + esc(label) + '</span>';
  }
  function depositLabel(dep) {
    var label = (global.Lamssa && Lamssa.DEPOSIT_AR[dep]) || dep;
    var cls = dep === 'paid' ? 'dep-paid' : 'dep-unpaid';
    return '<span class="' + cls + '">' + esc(label) + '</span>';
  }

  // Cross-tab sync: when a booking changes in another tab, refresh this page's data.
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('storage', function (e) {
      if (e.key === 'lamssa_v1' && typeof global.onLamssaStoreChange === 'function') {
        global.onLamssaStoreChange();
      }
    });
  }

  global.LamssaUI = { esc: esc, toast: toast, statusPill: statusPill, depositLabel: depositLabel };
})(typeof window !== 'undefined' ? window : globalThis);
