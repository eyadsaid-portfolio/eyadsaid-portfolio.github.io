/* Lamssa — store.js
   Demo persistence layer. localStorage in the browser; in-memory
   fallback when localStorage is unavailable (or under Node tests).
   IMPORTANT: this is the DEMO store. Real multi-user concurrency
   needs the Postgres exclusion constraint in supabase/schema.sql —
   see README.md. The check-and-insert guard here re-reads state
   immediately before every insert, so a stale tab that submits a
   taken slot is blocked with a clear message. */
(function (global) {
  'use strict';

  var LS_KEY = 'lamssa_v1';
  var mem = null; // Node / no-localStorage fallback
  var _store = null; // cached copy, always re-read before writes

  function hasLS() {
    try { return typeof localStorage !== 'undefined' && localStorage !== null; } catch (e) { return false; }
  }
  function readRaw() {
    if (hasLS()) { try { return localStorage.getItem(LS_KEY); } catch (e) { return mem; } }
    return mem;
  }
  function writeRaw(v) {
    if (hasLS()) { try { localStorage.setItem(LS_KEY, v); } catch (e) { mem = v; } }
    else mem = v;
  }

  /* ---------- date helpers (local time, Africa/Cairo for the user) ---------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dateStr(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseDate(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function nextSaturday(from) {
    var d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
    while (d.getDay() !== 6) d.setDate(d.getDate() + 1);
    return d;
  }
  function toMinutes(hhmm) { var p = hhmm.split(':'); return (+p[0]) * 60 + (+p[1]); }
  function fromMinutes(m) { return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  function minutesOf(dateStrVal, hhmm) { return toMinutes(hhmm); }

  var AR_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  function fmtDateAr(s) {
    var d = parseDate(s);
    return AR_DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + AR_MONTHS[d.getMonth()];
  }
  function fmtTime12(hhmm) {
    var m = toMinutes(hhmm), h = Math.floor(m / 60), mm = m % 60;
    var ap = h >= 12 ? 'مساءً' : 'صباحاً';
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ':' + pad(mm) + ' ' + ap;
  }
  function money(n) { return Number(n).toLocaleString('en-EG') + ' جنيه'; }

  /* ---------- seed ---------- */
  function seed() {
    var S = global.LAMSSA_SEED;
    var sat = nextSaturday(new Date());
    var customers = S.CUSTOMERS.map(function (c, i) {
      return { id: 'cu-' + (i + 1), name: c.name, phone: c.phone, notes: c.notes, created_at: new Date().toISOString() };
    });
    var bookings = S.SEED_BOOKINGS.map(function (b, i) {
      var svc = S.SERVICES.find(function (s) { return s.id === b.service; });
      var date = dateStr(addDays(sat, b.day));
      var start = toMinutes(b.time), end = start + svc.duration;
      return {
        id: 'bk-seed-' + (i + 1), ref: 'LMS-' + (1001 + i),
        customer_id: customers[b.customer].id, service_id: b.service, staff_id: b.staff,
        date: date, start: b.time, end: fromMinutes(end),
        status: b.status, deposit_status: b.deposit, deposit_method: b.method,
        total: svc.price, deposit: Math.round(svc.price / 2 / 5) * 5,
        note: '', created_at: new Date().toISOString(), cancelled_at: null
      };
    });
    return {
      version: 1,
      services: S.SERVICES.map(function (s) {
        return { id: s.id, name_ar: s.name_ar, name_en: s.name_en, price: s.price,
          duration: s.duration, deposit: Math.round(s.price / 2 / 5) * 5, active: true };
      }),
      staff: S.STAFF.map(function (s) {
        return { id: s.id, name: s.name, role: s.role, avatarClass: s.avatarClass, initial: s.initial,
          services: s.services.slice(), days: s.days.slice(), start: s.start, end: s.end, active: true };
      }),
      customers: customers,
      bookings: bookings,
      nextRef: 1015
    };
  }

  function load() {
    var raw = readRaw();
    if (!raw) { _store = seed(); save(); return _store; }
    try { _store = JSON.parse(raw); } catch (e) { _store = seed(); save(); }
    return _store;
  }
  function save() { writeRaw(JSON.stringify(_store)); }
  function fresh() { return load(); } // always re-read before a write
  function resetDemo() { mem = null; if (hasLS()) { try { localStorage.removeItem(LS_KEY); } catch (e) {} } _store = seed(); save(); return _store; }

  /* ---------- lookups ---------- */
  function service(id) { return load().services.find(function (s) { return s.id === id; }); }
  function staff(id) { return load().staff.find(function (s) { return s.id === id; }); }
  function staffForService(serviceId) {
    return load().staff.filter(function (s) { return s.active && s.services.indexOf(serviceId) !== -1; });
  }
  function customerByPhone(phone) { return load().customers.find(function (c) { return c.phone === phone; }); }
  function bookingByRef(ref) {
    return load().bookings.find(function (b) { return b.ref === String(ref).toUpperCase(); });
  }
  function liveStatuses() { return ['pending_deposit', 'confirmed', 'arrived']; }
  function isLive(b) { return liveStatuses().indexOf(b.status) !== -1; }
  function overlaps(aStart, aEnd, bStart, bEnd) { return aStart < bEnd && bStart < aEnd; }

  /* ---------- availability ---------- */
  function bookableDates(daysAhead) {
    var out = [], d = new Date();
    for (var i = 0; i < (daysAhead || 14); i++) {
      var day = addDays(d, i);
      out.push({ date: dateStr(day), dayOfWeek: day.getDay(), closed: day.getDay() === 5 }); // Friday closed
    }
    return out;
  }

  function getSlots(serviceId, staffId, date) {
    var st = load();
    var svc = st.services.find(function (s) { return s.id === serviceId; });
    if (!svc) return [];
    var day = parseDate(date);
    if (day.getDay() === 5) return []; // Friday — salon closed
    var members = staffId === 'any'
      ? st.staff.filter(function (s) { return s.active && s.services.indexOf(serviceId) !== -1; })
      : st.staff.filter(function (s) { return s.id === staffId; });
    var slotSet = {};
    members.forEach(function (m) {
      if (m.days.indexOf(day.getDay()) === -1) return;
      var start = toMinutes(m.start), end = toMinutes(m.end);
      for (var t = start; t + svc.duration <= end; t += 30) {
        var taken = st.bookings.some(function (b) {
          return b.staff_id === m.id && b.date === date && isLive(b) &&
            overlaps(t, t + svc.duration, toMinutes(b.start), toMinutes(b.end));
        });
        if (!taken) slotSet[fromMinutes(t)] = true;
      }
    });
    var times = Object.keys(slotSet).sort();
    // Today: only slots starting at least 1 hour from now.
    if (date === dateStr(new Date())) {
      var now = new Date(); var nowMin = now.getHours() * 60 + now.getMinutes() + 60;
      times = times.filter(function (t) { return toMinutes(t) >= nowMin; });
    }
    return times;
  }

  function nearestFreeSlot(serviceId, staffId, date, afterTime) {
    var slots = getSlots(serviceId, staffId, date);
    var after = afterTime ? toMinutes(afterTime) : -1;
    for (var i = 0; i < slots.length; i++) {
      if (toMinutes(slots[i]) > after) return slots[i];
    }
    return slots.length ? slots[0] : null;
  }

  /* ---------- booking: check-and-insert guard ---------- */
  function validEgyptPhone(p) { return /^01[0125]\d{8}$/.test(String(p || '').replace(/[\s-]/g, '')); }

  function createBooking(input) {
    var st = fresh(); // re-read — this is the guard against stale tabs
    var svc = st.services.find(function (s) { return s.id === input.serviceId; });
    if (!svc || !svc.active) return { ok: false, error: 'الخدمة دي مش متاحة حالياً.' };
    if (!validEgyptPhone(input.phone)) return { ok: false, error: 'رقم الموبايل لازم يكون 11 رقم ويبدأ بـ 01.' };
    if (!input.name || input.name.trim().length < 2) return { ok: false, error: 'اكتبي الاسم.' };
    var day = parseDate(input.date);
    if (day.getDay() === 5) return { ok: false, error: 'الصالون مقفول يوم الجمعة.' };

    var start = toMinutes(input.start), end = start + svc.duration;
    // Choose staff: explicit, or first free member for 'any'.
    var candidates = input.staffId === 'any'
      ? st.staff.filter(function (s) { return s.active && s.services.indexOf(svc.id) !== -1; })
      : st.staff.filter(function (s) { return s.id === input.staffId; });
    var chosen = null;
    for (var i = 0; i < candidates.length; i++) {
      var m = candidates[i];
      if (m.days.indexOf(day.getDay()) === -1) continue;
      if (start < toMinutes(m.start) || end > toMinutes(m.end)) continue;
      var clash = st.bookings.some(function (b) {
        return b.staff_id === m.id && b.date === input.date && isLive(b) &&
          overlaps(start, end, toMinutes(b.start), toMinutes(b.end));
      });
      if (!clash) { chosen = m; break; }
    }
    if (!chosen) {
      var near = nearestFreeSlot(svc.id, input.staffId, input.date, input.start);
      return { ok: false, error: 'المعاد ده اتحجز دلوقتي، اختاري معاد تاني.',
        nearest: near, nearestDate: input.date };
    }
    // Upsert customer by phone (phone is the identity — no password).
    var phone = String(input.phone).replace(/[\s-]/g, '');
    var cust = st.customers.find(function (c) { return c.phone === phone; });
    if (!cust) {
      cust = { id: 'cu-' + Date.now(), name: input.name.trim(), phone: phone, notes: '', created_at: new Date().toISOString() };
      st.customers.push(cust);
    } else if (cust.name !== input.name.trim()) { cust.name = input.name.trim(); }
    var ref = 'LMS-' + st.nextRef; st.nextRef += 1;
    var booking = {
      id: 'bk-' + Date.now(), ref: ref, customer_id: cust.id, service_id: svc.id,
      staff_id: chosen.id, date: input.date, start: input.start, end: fromMinutes(end),
      status: 'pending_deposit', deposit_status: 'unpaid', deposit_method: null,
      total: svc.price, deposit: svc.deposit, note: input.note || '',
      created_at: new Date().toISOString(), cancelled_at: null
    };
    st.bookings.push(booking);
    save();
    return { ok: true, booking: booking, staff: chosen, service: svc, customer: cust };
  }

  function markDepositPaid(ref) {
    var st = fresh();
    var b = st.bookings.find(function (x) { return x.ref === ref; });
    if (!b) return { ok: false, error: 'رقم الحجز مش موجود.' };
    if (b.status === 'cancelled') return { ok: false, error: 'الحجز ده ملغي.' };
    b.deposit_status = 'pending_confirmation';
    save(); return { ok: true, booking: b };
  }

  function cancelBooking(ref, phone) {
    var st = fresh();
    var b = st.bookings.find(function (x) { return x.ref === String(ref).toUpperCase(); });
    if (!b) return { ok: false, error: 'رقم الحجز مش موجود.' };
    var cust = st.customers.find(function (c) { return c.id === b.customer_id; });
    if (!cust || cust.phone !== String(phone).replace(/[\s-]/g, '')) return { ok: false, error: 'رقم الموبايل مش مطابق لرقم الحجز.' };
    if (b.status === 'cancelled') return { ok: false, error: 'الحجز ده ملغي أصلاً.' };
    var start = parseDate(b.date); var p = b.start.split(':');
    start.setHours(+p[0], +p[1], 0, 0);
    if (start.getTime() - Date.now() < 3 * 60 * 60 * 1000) return { ok: false, error: 'الإلغاء متاح لحد 3 ساعات قبل المعاد.' };
    b.status = 'cancelled'; b.cancelled_at = new Date().toISOString();
    save(); return { ok: true, booking: b };
  }

  /* ---------- admin actions ---------- */
  function adminConfirmDeposit(ref, method) {
    var st = fresh();
    var b = st.bookings.find(function (x) { return x.ref === ref; });
    if (!b) return { ok: false };
    b.deposit_status = 'paid'; b.deposit_method = method || b.deposit_method || 'vodafone_cash';
    if (b.status === 'pending_deposit') b.status = 'confirmed';
    save(); return { ok: true, booking: b };
  }
  function adminSetStatus(ref, status) {
    var st = fresh();
    var b = st.bookings.find(function (x) { return x.ref === ref; });
    if (!b) return { ok: false };
    b.status = status; save(); return { ok: true, booking: b };
  }
  function adminUpdateNotes(customerId, notes) {
    var st = fresh();
    var c = st.customers.find(function (x) { return x.id === customerId; });
    if (!c) return { ok: false };
    c.notes = notes; save(); return { ok: true };
  }
  function adminAddService(svc) {
    var st = fresh();
    svc.id = 'svc-' + Date.now(); svc.deposit = Math.round(svc.price / 2 / 5) * 5; svc.active = true;
    st.services.push(svc); save(); return svc;
  }
  function adminToggleService(id) {
    var st = fresh(); var s = st.services.find(function (x) { return x.id === id; });
    if (s) { s.active = !s.active; save(); } return s;
  }
  function adminUpdateStaff(id, patch) {
    var st = fresh(); var s = st.staff.find(function (x) { return x.id === id; });
    if (s) { Object.assign(s, patch); save(); } return s;
  }

  /* ---------- WhatsApp templates (plan §5) — real data, never generic ---------- */
  function waLink(phoneDigits, text) {
    return 'https://wa.me/' + phoneDigits + '?text=' + encodeURIComponent(text);
  }
  function bookingView(ref) {
    var st = load();
    var b = st.bookings.find(function (x) { return x.ref === ref; });
    if (!b) return null;
    return { booking: b,
      service: st.services.find(function (s) { return s.id === b.service_id; }),
      staff: st.staff.find(function (s) { return s.id === b.staff_id; }),
      customer: st.customers.find(function (c) { return c.id === b.customer_id; }) };
  }
  function waConfirmBooking(ref) {
    var v = bookingView(ref); if (!v) return '#';
    var t = 'السلام عليكم، أنا ' + v.customer.name + '، حجزت ' + v.service.name_ar + ' مع ' + v.staff.name +
      ' يوم ' + fmtDateAr(v.booking.date) + ' الساعة ' + fmtTime12(v.booking.start) +
      '، رقم الحجز ' + v.booking.ref + '، السعر ' + v.booking.total + ' جنيه، والعربون ' + v.booking.deposit +
      ' جنيه. هبعت العربون دلوقتي على فودافون كاش، ممكن تأكيد الحجز؟';
    return waLink(global.LAMSSA_SEED.SALON.whatsappDemo, t);
  }
  function waDepositConfirmed(ref) {
    var v = bookingView(ref); if (!v) return '#';
    var t = 'أهلاً ' + v.customer.name + '، تم تأكيد حجزك 🌸 ' + v.service.name_ar + ' مع ' + v.staff.name +
      ' يوم ' + fmtDateAr(v.booking.date) + ' الساعة ' + fmtTime12(v.booking.start) +
      '، في صالون لمسة — سموحة. العربون ' + v.booking.deposit + ' جنيه وصل، والباقي ' + (v.booking.total - v.booking.deposit) +
      ' جنيه عند الحضور. لو حصل أي تغيير بلغينا قبلها بـ 3 ساعات. مستنيينك!';
    return waLink('2' + v.customer.phone, t);
  }
  function waReminder(ref) {
    var v = bookingView(ref); if (!v) return '#';
    var t = 'مساء الخير ' + v.customer.name + '، بنفكرك بمعادك بكرة ' + fmtDateAr(v.booking.date) + ' الساعة ' + fmtTime12(v.booking.start) +
      '، ' + v.service.name_ar + ' مع ' + v.staff.name + ' في صالون لمسة. لو هتتأخري أو عايزة تلغي، بلغينا. شكراً!';
    return waLink('2' + v.customer.phone, t);
  }
  function waDepositReminder(ref) {
    var v = bookingView(ref); if (!v) return '#';
    var t = 'أهلاً ' + v.customer.name + '، حجزك يوم ' + fmtDateAr(v.booking.date) + ' الساعة ' + fmtTime12(v.booking.start) +
      ' لسه متأكدش لأن العربون ' + v.booking.deposit + ' جنيه موصلش. ممكن تبعتيه على فودافون كاش أو إنستاباي عشان نثبت المعاد، ولو مش مناسبة قولي لنا نلغي الحجز من غير أي مشكلة.';
    return waLink('2' + v.customer.phone, t);
  }
  function waCancel(ref) {
    var v = bookingView(ref); if (!v) return '#';
    var t = 'السلام عليكم، أنا ' + v.customer.name + '، رقم الحجز ' + v.booking.ref + '، عايزة ألغي حجز ' +
      v.service.name_ar + ' يوم ' + fmtDateAr(v.booking.date) + ' الساعة ' + fmtTime12(v.booking.start) + '. شكراً.';
    return waLink(global.LAMSSA_SEED.SALON.whatsappDemo, t);
  }

  var STATUS_AR = { pending_deposit: 'بانتظار العربون', confirmed: 'مؤكد', arrived: 'حضرت', no_show: 'لم تحضر', cancelled: 'ملغي' };
  var DEPOSIT_AR = { unpaid: 'لم يُدفع', pending_confirmation: 'بانتظار التأكيد', paid: 'مدفوع' };

  global.Lamssa = {
    load: load, save: save, resetDemo: resetDemo,
    service: service, staff: staff, staffForService: staffForService,
    customerByPhone: customerByPhone, bookingByRef: bookingByRef, bookingView: bookingView,
    bookableDates: bookableDates, getSlots: getSlots, nearestFreeSlot: nearestFreeSlot,
    createBooking: createBooking, markDepositPaid: markDepositPaid, cancelBooking: cancelBooking,
    adminConfirmDeposit: adminConfirmDeposit, adminSetStatus: adminSetStatus,
    adminUpdateNotes: adminUpdateNotes, adminAddService: adminAddService,
    adminToggleService: adminToggleService, adminUpdateStaff: adminUpdateStaff,
    validEgyptPhone: validEgyptPhone, isLive: isLive,
    waConfirmBooking: waConfirmBooking, waDepositConfirmed: waDepositConfirmed,
    waReminder: waReminder, waDepositReminder: waDepositReminder, waCancel: waCancel,
    fmtDateAr: fmtDateAr, fmtTime12: fmtTime12, money: money, toMinutes: toMinutes,
    STATUS_AR: STATUS_AR, DEPOSIT_AR: DEPOSIT_AR, dateStr: dateStr
  };
})(typeof window !== 'undefined' ? window : globalThis);
