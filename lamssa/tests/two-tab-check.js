// Temporary two-tab verification for Lamssa (rebuilt 2026-12-10; NOT part of the deliverable).
// Simulates two browser tabs sharing one localStorage object, loading the real
// data.js + store.js in separate VM contexts. Checks the core no-double-booking
// claim from TESTING.md §4 that Eyad was told to test himself.
const fs = require('fs');
const vm = require('vm');

const shared = {}; // one localStorage backing both "tabs"
function makeLS() {
  return {
    getItem: (k) => (k in shared ? shared[k] : null),
    setItem: (k, v) => { shared[k] = String(v); },
    removeItem: (k) => { delete shared[k]; },
  };
}
function makeTab(name) {
  const sandbox = { localStorage: makeLS(), console };
  sandbox.window = undefined;
  vm.createContext(sandbox);
  for (const f of ['data.js', 'store.js']) {
    vm.runInContext(fs.readFileSync('/home/hatch/workspace/lamssa/assets/js/' + f, 'utf8'), sandbox, { filename: name + ':' + f });
  }
  return sandbox.Lamssa;
}

const tab1 = makeTab('tab1');
const tab2 = makeTab('tab2');
tab1.resetDemo(); // seeds into shared storage; tab2 sees the same store

const DATE = '2026-12-12'; // Saturday, first seed-week day
const results = [];
function check(label, cond, extra) {
  results.push([cond ? 'PASS' : 'FAIL', label, extra || '']);
  console.log((cond ? 'PASS' : 'FAIL') + ' | ' + label + (extra ? ' | ' + extra : ''));
}

// 1. A free slot exists for Amira / haircut on Sat 12 Dec.
const slotsBefore = tab2.getSlots('svc-haircut', 'st-amira', DATE);
check('free slot exists before booking', slotsBefore.length > 0, 'slots=' + slotsBefore.slice(0, 5).join(','));
const slot = slotsBefore[0];

// 2. Tab 1 books it.
const b1 = tab1.createBooking({ serviceId: 'svc-haircut', staffId: 'st-amira', date: DATE, start: slot, name: 'اختبار تبويب', phone: '01012345678' });
check('tab1 books slot ' + slot, b1.ok === true, b1.ok ? 'ref=' + b1.booking.ref : b1.error);

// 3. Stale tab 2 tries the SAME staff + time -> must be blocked with the Arabic message + nearest slot.
const b2 = tab2.createBooking({ serviceId: 'svc-haircut', staffId: 'st-amira', date: DATE, start: slot, name: 'اختبار تاني', phone: '01123456789' });
check('stale tab2 blocked on same slot', b2.ok === false && /اتحجز دلوقتي/.test(b2.error || ''), b2.ok ? 'UNEXPECTED OK ref=' + b2.booking.ref : 'error=' + b2.error + ' nearest=' + b2.nearest);

// 4. Slot no longer listed as free in tab 2 (fresh read).
const slotsAfter = tab2.getSlots('svc-haircut', 'st-amira', DATE);
check('slot gone from tab2 availability', slotsAfter.indexOf(slot) === -1, 'remaining=' + slotsAfter.length);

// 5. Exactly one live booking at that slot.
const all = tab2.load().bookings.filter((b) => b.staff_id === 'st-amira' && b.date === DATE && b.start === slot && ['pending_deposit', 'confirmed', 'arrived'].includes(b.status));
check('exactly one live booking at slot', all.length === 1, 'count=' + all.length);

// 6. Cancel frees the slot again.
const cx = tab1.cancelBooking(b1.booking.ref, '01012345678');
check('cancel succeeds', cx.ok === true, cx.ok ? '' : cx.error);
const slotsFreed = tab2.getSlots('svc-haircut', 'st-amira', DATE);
check('slot returns after cancel', slotsFreed.indexOf(slot) !== -1, '');

const failed = results.filter((r) => r[0] === 'FAIL').length;
console.log(failed === 0 ? 'ALL ' + results.length + ' CHECKS PASSED' : failed + ' CHECK(S) FAILED');
process.exit(failed === 0 ? 0 : 1);
