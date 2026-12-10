-- Lamssa — Salon Booking System
-- Supabase / Postgres schema (plan §3).
-- Run in the Supabase SQL editor. This is the REAL multi-user
-- enforcement layer: the exclusion constraint below is what makes
-- a double-booking impossible even if two people confirm the same
-- slot in the same second. The demo in this folder uses localStorage
-- with the same check-and-insert guard; wire it to these tables
-- with the Supabase JS client when you go live (see README.md).
--
-- Money is integer EGP. All times are Africa/Cairo (timestamptz).

create extension if not exists "pgcrypto";
create extension if not exists btree_gist;

-- ---------- services ----------
create table if not exists services (
  id uuid primary key default gen_random_uuid(),
  name_ar text not null,
  name_en text not null default '',
  price_egp int not null check (price_egp > 0),
  duration_minutes int not null check (duration_minutes > 0),
  deposit_egp int not null check (deposit_egp >= 0),
  active boolean not null default true
);

-- ---------- staff ----------
create table if not exists staff (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null default '',
  phone text,
  working_days int[] not null default '{6,0,1,2,3,4}', -- 0=Sun … 6=Sat; Friday (5) closed
  start_time time not null default '11:00',
  end_time time not null default '21:00',
  active boolean not null default true
);

-- ---------- staff_services (many-to-many) ----------
create table if not exists staff_services (
  staff_id uuid references staff(id) on delete cascade,
  service_id uuid references services(id) on delete cascade,
  primary key (staff_id, service_id)
);

-- ---------- customers (phone is the identity — no password) ----------
create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null unique,
  notes text not null default '',
  created_at timestamptz not null default now()
);

-- ---------- bookings (the core table) ----------
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  customer_id uuid references customers(id) on delete restrict,
  service_id uuid references services(id) on delete restrict,
  staff_id uuid references staff(id) on delete restrict,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  during tstzrange generated always as (tstzrange(starts_at, ends_at, '[)')) stored,
  status text not null default 'pending_deposit'
    check (status in ('pending_deposit', 'confirmed', 'arrived', 'no_show', 'cancelled')),
  deposit_status text not null default 'unpaid'
    check (deposit_status in ('unpaid', 'pending_confirmation', 'paid')),
  deposit_method text check (deposit_method in ('vodafone_cash', 'instapay', 'cash')),
  total_egp int not null,          -- snapshot of the price at booking time
  deposit_egp int not null,        -- snapshot of the deposit at booking time
  note text not null default '',
  created_at timestamptz not null default now(),
  cancelled_at timestamptz,
  constraint ends_after_starts check (ends_at > starts_at)
);

-- THE RULE: a staff member cannot have two LIVE bookings that overlap.
-- Fires even if two people confirm in the same second, in two tabs.
-- Cancelled / no-show bookings do not block the slot.
alter table bookings
  add constraint no_double_booking
  exclude using gist (
    staff_id with =,
    during with &&
  )
  where (status in ('pending_deposit', 'confirmed', 'arrived'));

-- ---------- payments ----------
create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references bookings(id) on delete cascade,
  amount_egp int not null check (amount_egp > 0),
  method text not null check (method in ('vodafone_cash', 'instapay', 'cash')),
  paid_at timestamptz not null default now(),
  confirmed_by text
);

-- ---------- indexes ----------
create index if not exists bookings_staff_date_idx on bookings (staff_id, starts_at);
create index if not exists bookings_status_idx on bookings (status);
create index if not exists bookings_customer_idx on bookings (customer_id);

-- ---------- Row Level Security (plan §3) ----------
-- Public (anon) can read services/staff/availability and insert a booking.
-- Only the admin role can update status, confirm deposits, or read
-- all customers' phones. Enable RLS and add policies per your roles:
--
-- alter table services enable row level security;
-- alter table staff enable row level security;
-- alter table bookings enable row level security;
-- alter table customers enable row level security;
-- alter table payments enable row level security;
--
-- create policy "public read services" on services for select using (active = true);
-- create policy "public read staff" on staff for select using (active = true);
-- create policy "public insert booking" on bookings for insert with check (true);
-- create policy "public read own booking" on bookings for select
--   using (true); -- restrict in app code by ref + phone; do not expose phones publicly
-- -- Admin-only policies (authenticated, role = admin) for update/delete
-- -- and for reading customers/payments go here.

-- ---------- seed data (plan §4) ----------
-- NOTE: seed dates are the coming Saturday–Thursday week. Re-run with
-- shifted dates if you seed on a different week; never leave stale dates.
-- The demo's localStorage seed (assets/js/data.js) generates the same
-- week relative to "today" automatically. The rows below are the same
-- 8 services / 3 staff; bookings are seeded by the demo, not here,
-- because their dates must be relative to the week you deploy.
insert into services (name_ar, name_en, price_egp, duration_minutes, deposit_egp) values
  ('قص شعر', 'Haircut', 150, 45, 75),
  ('صبغة شعر', 'Hair Colour', 450, 120, 225),
  ('سشوار + بيبي ليس', 'Blowdry & Straight', 120, 40, 60),
  ('مانيكير + باديكير', 'Mani & Pedi', 180, 60, 90),
  ('تنظيف بشرة', 'Facial Cleansing', 300, 60, 150),
  ('مكياج سهرة', 'Evening Makeup', 500, 90, 250),
  ('إزالة شعر — وجه كامل', 'Full Face Waxing', 100, 30, 50),
  ('حمام مغربي', 'Moroccan Bath', 350, 90, 175)
on conflict do nothing;
