/* Lamssa — seed data (plan §4).
   The salon, staff and customers are FICTIONAL demo data.
   Dates are generated relative to the next Saturday, so the demo
   week is always the coming week — never stale dates. */
(function (global) {
  'use strict';

  var SALON = {
    name: 'صالون لمسة',
    city: 'سموحة، الإسكندرية',
    address: 'شارع فوزي معاذ، سموحة، الإسكندرية',
    hoursText: 'السبت – الخميس: 11:00 صباحاً – 9:00 مساءً · الجمعة: مغلق',
    // Demo numbers only — clearly labelled in the UI. Never a real number.
    whatsappDemo: '201000000000',
    vodafoneCashDemo: '0100 000 0000',
    instapayDemo: 'lamssa-demo@instapay',
    noShowRule: 'العربون لا يُسترد في حالة عدم الحضور بدون إلغاء قبل 3 ساعات.'
  };

  // 8 services — real Alexandria price range, Dec 2026 (plan §4).
  var SERVICES = [
    { id: 'svc-haircut',  name_ar: 'قص شعر',            name_en: 'Haircut',            price: 150, duration: 45 },
    { id: 'svc-dye',     name_ar: 'صبغة شعر',          name_en: 'Hair Colour',        price: 450, duration: 120 },
    { id: 'svc-blowdry', name_ar: 'سشوار + بيبي ليس',  name_en: 'Blowdry & Straight', price: 120, duration: 40 },
    { id: 'svc-manicure',name_ar: 'مانيكير + باديكير', name_en: 'Mani & Pedi',         price: 180, duration: 60 },
    { id: 'svc-facial',  name_ar: 'تنظيف بشرة',        name_en: 'Facial Cleansing',   price: 300, duration: 60 },
    { id: 'svc-makeup',  name_ar: 'مكياج سهرة',        name_en: 'Evening Makeup',     price: 500, duration: 90 },
    { id: 'svc-wax',     name_ar: 'إزالة شعر — وجه كامل', name_en: 'Full Face Waxing', price: 100, duration: 30 },
    { id: 'svc-moroccan',name_ar: 'حمام مغربي',        name_en: 'Moroccan Bath',      price: 350, duration: 90 }
  ];

  // 3 staff, different skills + hours (plan §4). 0=Sunday … 6=Saturday.
  var STAFF = [
    { id: 'st-amira', name: 'أميرة حسن', role: 'خبيرة شعر', avatarClass: 'av-1', initial: 'أ',
      services: ['svc-haircut', 'svc-dye', 'svc-blowdry', 'svc-moroccan'],
      days: [6, 0, 1, 2, 3, 4], start: '11:00', end: '21:00', active: true },
    { id: 'st-sara', name: 'سارة محمد', role: 'أخصائية أظافر وبشرة', avatarClass: 'av-2', initial: 'س',
      services: ['svc-manicure', 'svc-facial', 'svc-wax'],
      days: [6, 0, 1, 2, 3, 4], start: '12:00', end: '20:00', active: true },
    { id: 'st-mariam', name: 'مريم أحمد', role: 'خبيرة مكياج', avatarClass: 'av-3', initial: 'م',
      services: ['svc-makeup', 'svc-facial'],
      days: [6, 0, 2, 4], start: '14:00', end: '21:00', active: true }
  ];

  // Seed customers with notes (plan §4). Phones are fake demo numbers.
  var CUSTOMERS = [
    { name: 'منى علي',       phone: '01000000001', notes: 'حساسية من الأمونيا — صبغة رقم 6.1 بس' },
    { name: 'هدى إبراهيم',   phone: '01000000002', notes: '' },
    { name: 'رنا سامي',      phone: '01000000003', notes: '' },
    { name: 'سلمى حسن',      phone: '01000000004', notes: '' },
    { name: 'نور أحمد',      phone: '01000000005', notes: 'بتحب مريم للمكياج' },
    { name: 'فريدة مصطفى',   phone: '01000000006', notes: '' },
    { name: 'آية خالد',      phone: '01000000007', notes: '' },
    { name: 'ليلى عمر',      phone: '01000000008', notes: '' },
    { name: 'مريم عادل',     phone: '01000000009', notes: '' },
    { name: 'ياسمين طارق',   phone: '01000000010', notes: '' },
    { name: 'سارة نبيل',     phone: '01000000011', notes: 'عميلة من 2024، بتجي كل 3 أسابيع' },
    { name: 'هبة فتحي',      phone: '01000000012', notes: '' },
    { name: 'دينا سمير',     phone: '01000000013', notes: '' },
    { name: 'علا محمود',     phone: '01000000014', notes: '' }
  ];

  /* Seeded week — 14 bookings (plan §4):
     dayOffset 0 = Saturday of the coming week … 5 = Thursday.
     2 confirmed + deposit paid · 1 no-show · 4 pending_deposit ·
     5 confirmed (deposit paid) · 2 cancelled. */
  var SEED_BOOKINGS = [
    { day: 0, time: '12:00', service: 'svc-dye',      staff: 'st-amira',  customer: 0,  status: 'confirmed',       deposit: 'paid',  method: 'vodafone_cash' },
    { day: 1, time: '15:00', service: 'svc-manicure', staff: 'st-sara',   customer: 1,  status: 'confirmed',       deposit: 'paid',  method: 'instapay' },
    { day: 2, time: '11:00', service: 'svc-blowdry',  staff: 'st-amira',  customer: 2,  status: 'no_show',         deposit: 'unpaid', method: null },
    { day: 0, time: '14:00', service: 'svc-haircut',  staff: 'st-amira',  customer: 3,  status: 'pending_deposit', deposit: 'unpaid', method: null },
    { day: 1, time: '12:00', service: 'svc-facial',   staff: 'st-sara',   customer: 4,  status: 'pending_deposit', deposit: 'unpaid', method: null },
    { day: 2, time: '16:00', service: 'svc-makeup',   staff: 'st-mariam', customer: 5,  status: 'pending_deposit', deposit: 'unpaid', method: null },
    { day: 3, time: '13:00', service: 'svc-moroccan', staff: 'st-amira',  customer: 6,  status: 'pending_deposit', deposit: 'unpaid', method: null },
    { day: 0, time: '17:00', service: 'svc-manicure', staff: 'st-sara',   customer: 7,  status: 'confirmed',       deposit: 'paid',  method: 'vodafone_cash' },
    { day: 1, time: '11:00', service: 'svc-haircut',  staff: 'st-amira',  customer: 8,  status: 'confirmed',       deposit: 'paid',  method: 'vodafone_cash' },
    { day: 2, time: '14:00', service: 'svc-dye',      staff: 'st-amira',  customer: 9,  status: 'confirmed',       deposit: 'paid',  method: 'instapay' },
    { day: 3, time: '15:00', service: 'svc-facial',   staff: 'st-sara',   customer: 10, status: 'confirmed',       deposit: 'paid',  method: 'vodafone_cash' },
    { day: 4, time: '12:00', service: 'svc-makeup',   staff: 'st-mariam', customer: 11, status: 'confirmed',       deposit: 'paid',  method: 'instapay' },
    { day: 4, time: '16:00', service: 'svc-blowdry',  staff: 'st-amira',  customer: 12, status: 'cancelled',       deposit: 'unpaid', method: null },
    { day: 5, time: '11:00', service: 'svc-haircut',  staff: 'st-amira',  customer: 13, status: 'cancelled',       deposit: 'unpaid', method: null }
  ];

  // Demo admin credentials — shown on the admin login page itself.
  var ADMIN = { username: 'admin', password: 'lamssa123' };

  global.LAMSSA_SEED = { SALON: SALON, SERVICES: SERVICES, STAFF: STAFF,
    CUSTOMERS: CUSTOMERS, SEED_BOOKINGS: SEED_BOOKINGS, ADMIN: ADMIN };
})(typeof window !== 'undefined' ? window : globalThis);
