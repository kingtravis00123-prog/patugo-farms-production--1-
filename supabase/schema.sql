-- Patugo Farms backend. Run once in Supabase: SQL Editor > New query > paste > Run.

create extension if not exists "pgcrypto";

-- ADMINS ------------------------------------------------------------
create table if not exists admins (user_id uuid primary key references auth.users on delete cascade);
alter table admins enable row level security;

create or replace function is_admin() returns boolean
language sql security definer set search_path = public stable
as $$ select exists (select 1 from admins where user_id = auth.uid()) $$;

drop policy if exists "admin reads own row" on admins;
create policy "admin reads own row" on admins for select to authenticated using (user_id = auth.uid());

-- PRODUCTS / INVENTORY ---------------------------------------------
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  name text not null check (char_length(name) between 1 and 120),
  description text default '',
  unit text default '',
  price numeric(12,2) check (price is null or price >= 0),
  quantity integer check (quantity is null or quantity >= 0),
  in_stock boolean not null default true,
  active boolean not null default true,
  image_url text default '',
  sort integer not null default 0,
  created_at timestamptz not null default now()
);
alter table products enable row level security;
drop policy if exists "public reads active products" on products;
create policy "public reads active products" on products for select to anon, authenticated using (active or is_admin());
drop policy if exists "admin manages products" on products;
create policy "admin manages products" on products for all to authenticated using (is_admin()) with check (is_admin());

-- ORDERS -----------------------------------------------------------
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  phone text not null check (char_length(phone) between 5 and 30 and phone ~ '^[+0-9][0-9 +()-]{4,29}$'),
  email text default '' check (char_length(email) <= 200 and (email = '' or email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')),
  product_name text not null check (char_length(product_name) <= 200),
  quantity_text text not null check (char_length(quantity_text) <= 200),
  collection text default '' check (char_length(collection) <= 100),
  notes text default '' check (char_length(notes) <= 1000),
  status text not null default 'new' check (status in ('new','confirmed','paid','completed','cancelled')),
  total numeric(12,2) check (total is null or total >= 0),
  payment_reference text,
  payment_url text,
  payment_channel text,
  paid_at timestamptz
);
-- safe to re-run on a database created from the first version of this file:
alter table orders add column if not exists payment_reference text;
alter table orders add column if not exists payment_url text;
alter table orders add column if not exists payment_channel text;
alter table orders add column if not exists paid_at timestamptz;
create index if not exists orders_payment_reference_idx on orders (payment_reference);
alter table orders enable row level security;
drop policy if exists "anyone can place an order" on orders;
create policy "anyone can place an order" on orders for insert to anon, authenticated with check (status = 'new' and total is null);
drop policy if exists "admin manages orders" on orders;
create policy "admin manages orders" on orders for all to authenticated using (is_admin()) with check (is_admin());

-- ENQUIRIES --------------------------------------------------------
create table if not exists enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  phone text not null check (char_length(phone) between 5 and 30 and phone ~ '^[+0-9][0-9 +()-]{4,29}$'),
  email text default '' check (char_length(email) <= 200 and (email = '' or email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')),
  customer_type text default '' check (char_length(customer_type) <= 100),
  message text not null check (char_length(message) between 1 and 2000),
  status text not null default 'new' check (status in ('new','replied','closed'))
);
alter table enquiries enable row level security;
drop policy if exists "anyone can send an enquiry" on enquiries;
create policy "anyone can send an enquiry" on enquiries for insert to anon, authenticated with check (status = 'new');
drop policy if exists "admin manages enquiries" on enquiries;
create policy "admin manages enquiries" on enquiries for all to authenticated using (is_admin()) with check (is_admin());

-- NEWSLETTER -------------------------------------------------------
create table if not exists subscribers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null unique check (char_length(email) between 5 and 200 and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')
);
alter table subscribers enable row level security;
drop policy if exists "anyone can subscribe" on subscribers;
create policy "anyone can subscribe" on subscribers for insert to anon, authenticated with check (true);
drop policy if exists "admin manages subscribers" on subscribers;
create policy "admin manages subscribers" on subscribers for all to authenticated using (is_admin()) with check (is_admin());


-- BOOKINGS (farm visits, pickups, training, consultations) ---------------
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  phone text not null check (char_length(phone) between 5 and 30 and phone ~ '^[+0-9][0-9 +()-]{4,29}$'),
  email text default '' check (char_length(email) <= 200 and (email = '' or email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')),
  purpose text not null check (char_length(purpose) <= 100),
  booking_date date not null,
  slot text not null,
  people integer not null default 1 check (people between 1 and 50),
  notes text default '' check (char_length(notes) <= 1000),
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled','completed'))
);
alter table bookings enable row level security;
drop policy if exists "anyone can book" on bookings;
create policy "anyone can book" on bookings for insert to anon, authenticated with check (status = 'pending');
drop policy if exists "admin manages bookings" on bookings;
create policy "admin manages bookings" on bookings for all to authenticated using (is_admin()) with check (is_admin());

-- Rules enforced in the database, so they cannot be bypassed from the browser:
-- future dates only (max 90 days), closed Sundays, valid hourly slots 07:00-16:00, max 3 bookings per slot.
create or replace function check_booking() returns trigger language plpgsql as $$
declare today date := (now() at time zone 'Africa/Lagos')::date; taken integer;
begin
  if new.booking_date < today or new.booking_date > today + 90 then raise exception 'Please choose a date within the next 90 days.'; end if;
  if extract(dow from new.booking_date) = 0 then raise exception 'We are closed on Sundays.'; end if;
  if new.slot not in ('07:00','08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00') then raise exception 'Invalid time slot.'; end if;
  perform pg_advisory_xact_lock(hashtext(new.booking_date::text || new.slot));
  select count(*) into taken from bookings where booking_date = new.booking_date and slot = new.slot and status <> 'cancelled';
  if taken >= 3 then raise exception 'That time slot is full.'; end if;
  return new;
end $$;
drop trigger if exists bookings_check on bookings;
create trigger bookings_check before insert on bookings for each row execute function check_booking();

-- Lets the public booking page see how full each slot is, without exposing anyone's details.
create or replace function slot_counts(d date) returns table(slot text, taken bigint)
language sql security definer set search_path = public stable
as $$ select slot, count(*) from bookings where booking_date = d and status <> 'cancelled' group by slot $$;
grant execute on function slot_counts(date) to anon, authenticated;

-- STARTER PRODUCTS (prices left empty: set them in the admin dashboard) -----
insert into products (category, name, description, unit, sort) values
  ('table', 'Table-size catfish', 'Fresh catfish, harvested to order.', 'per kg', 1),
  ('table', 'Table-size tilapia', 'Fresh tilapia, harvested to order.', 'per kg', 2),
  ('fingerlings', 'Catfish fingerlings', 'Healthy young catfish for stocking your ponds.', 'per piece', 3),
  ('juveniles', 'Catfish juveniles', 'Larger young fish that save weeks of grow-out.', 'per piece', 4),
  ('smoked', 'Smoked catfish', 'Processed, dried and packaged.', 'per pack', 5),
  ('broodstock', 'Catfish broodstock', 'Breeding stock, where available.', 'enquire', 6),
  ('services', 'Fish farming services', 'Training, consultancy and farm support.', 'enquire', 7)
on conflict do nothing;

-- EMAIL, CRM, NEWSLETTER SYNC AND PAYMENTS need Edge Functions: see README section 6.

-- AFTER RUNNING THIS:
-- 1) Authentication > Users > Add user (your admin email + a strong password).
-- 2) Run:  insert into admins (user_id) select id from auth.users where email = 'YOUR-ADMIN-EMAIL';
