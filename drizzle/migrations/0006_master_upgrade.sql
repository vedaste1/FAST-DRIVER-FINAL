-- =========================================================
-- 0006: Master upgrade - services catalogue, fleet, event
-- bookings with quotations, notifications, settings,
-- extended booking workflow and phone normalization.
-- =========================================================

-- Phone normalization used by every lookup function
create or replace function public.normalize_phone(_value text)
returns text language sql immutable as $$
  select regexp_replace(coalesce(_value, ''), '\D', '', 'g')
$$;

-- ------------------------- services -------------------------
create table public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  category text not null check (category in ('land','water','air','special','event')),
  description text not null default '',
  capacity integer,
  base_price_rwf integer,
  price_note text,
  features text[] not null default '{}',
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
grant select on public.services to anon, authenticated;
grant all on public.services to service_role;
alter table public.services enable row level security;
create policy "public reads active services" on public.services for select to anon, authenticated using (active);
create policy "admin manages services" on public.services for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

insert into public.services (name, slug, category, description, capacity, base_price_rwf, features, sort_order) values
  ('Private car with driver','private-car','land','A professional driver for your own car or one of ours, for city trips and airport runs.',4,15000,'{"Professional driver","Fuel included","Door to door"}',1),
  ('Taxi service','taxi','land','Quick point to point rides around town.',4,null,'{"Professional driver","On demand"}',2),
  ('SUV','suv','land','Comfortable SUV with driver for families and long distances.',6,null,'{"Professional driver","Extra luggage space"}',3),
  ('Minibus','minibus','land','Minibus with driver for groups and staff transport.',14,null,'{"Professional driver","Group travel"}',4),
  ('Bus','bus','land','Large bus with driver for big groups and events.',40,null,'{"Professional driver","Group travel"}',5),
  ('Luxury transport','luxury','land','Premium vehicles with professional drivers for VIP guests.',4,null,'{"Premium vehicle","Professional driver"}',6),
  ('Airport transfer','airport-transfer','land','Reliable pickup and drop-off at the airport.',4,null,'{"Flight tracking","Professional driver"}',7),
  ('Boat transport','boat-transport','water','Licensed boat captains for lake crossings and water transport.',12,40000,'{"Licensed captain","Life jackets"}',8),
  ('Private boat charter','private-boat','water','A private boat and captain for your own itinerary.',8,null,'{"Licensed captain","Private boat"}',9),
  ('Group water transport','group-water','water','Water transport for larger groups.',30,null,'{"Licensed captain","Group travel"}',10),
  ('Private air charter','air-charter','air','Certified pilots and charter flights for regional and business travel.',8,250000,'{"Certified pilot","Charter flight"}',11),
  ('Helicopter transport','helicopter','air','Helicopter transport with a certified pilot.',6,null,'{"Certified pilot","Fast transfer"}',12)
on conflict (slug) do nothing;

-- ------------------------- vehicles -------------------------
create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  registration text unique,
  category text not null default 'land' check (category in ('land','water','air')),
  transport_type text not null default '',
  capacity integer not null default 4,
  description text not null default '',
  image_url text,
  features text[] not null default '{}',
  driver_id uuid,
  status text not null default 'available' check (status in ('available','reserved','assigned','in_service','maintenance','inactive')),
  created_at timestamptz not null default now()
);
grant select on public.vehicles to anon, authenticated;
grant all on public.vehicles to service_role;
alter table public.vehicles enable row level security;
create policy "public reads active vehicles" on public.vehicles for select to anon, authenticated using (status <> 'inactive');
create policy "driver reads own vehicle" on public.vehicles for select to authenticated using (driver_id = auth.uid());
create policy "admin manages vehicles" on public.vehicles for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- --------------------- bookings upgrade ---------------------
alter table public.bookings
  add column passengers integer not null default 1,
  add column service_id uuid references public.services(id) on delete set null,
  add column amount_paid_rwf integer not null default 0,
  add column completed_at timestamptz,
  add column driver_assigned_at timestamptz;

alter table public.bookings drop constraint bookings_status_check;
alter table public.bookings add constraint bookings_status_check
  check (status in ('pending','confirmed','in_progress','completed','cancelled'));

-- --------------------- event bookings -----------------------
create table public.event_bookings (
  id uuid primary key default gen_random_uuid(),
  organizer_name text not null,
  organization text,
  phone text not null,
  email text,
  event_name text not null,
  event_category text not null,
  description text,
  event_date date not null,
  start_time time,
  end_time time,
  venue text not null,
  location text not null,
  participants integer not null default 1 check (participants > 0),
  transport_category text not null default 'event',
  destination text,
  pickup_points text[] not null default '{}',
  return_required boolean not null default false,
  return_at timestamptz,
  accessibility text,
  vip boolean not null default false,
  instructions text,
  budget_rwf integer,
  payment_preference text,
  extra_services text,
  status text not null default 'pending_review' check (status in ('pending_review','quotation_prepared','awaiting_customer','accepted','rejected','confirmed','cancelled')),
  quote_vehicle_total_rwf integer,
  quote_extra_rwf integer not null default 0,
  quote_total_rwf integer,
  quote_notes text,
  admin_notes text,
  amount_paid_rwf integer not null default 0,
  created_at timestamptz not null default now()
);
grant all on public.event_bookings to service_role;
alter table public.event_bookings enable row level security;
create policy "admin manages event bookings" on public.event_bookings for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create table public.event_requirements (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.event_bookings(id) on delete cascade,
  vehicle_type text not null,
  quantity integer not null default 1,
  capacity integer,
  pickup text,
  route text,
  schedule text,
  driver_id uuid,
  quote_rwf integer,
  sort_order integer not null default 0
);
grant all on public.event_requirements to service_role;
alter table public.event_requirements enable row level security;
create policy "admin manages event requirements" on public.event_requirements for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- --------------------- notifications ------------------------
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null default '',
  link text,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
grant select, update on public.notifications to authenticated;
grant all on public.notifications to service_role;
alter table public.notifications enable row level security;
create policy "own notifications" on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "own notifications update" on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- --------------------- app settings -------------------------
create table public.app_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
grant select on public.app_settings to anon, authenticated;
grant all on public.app_settings to service_role;
alter table public.app_settings enable row level security;
create policy "public reads settings" on public.app_settings for select to anon, authenticated using (true);
create policy "admin manages settings" on public.app_settings for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

insert into public.app_settings (key, value) values
  ('company', '{"name":"FAST DRIVE","phone":"0784622297","email":"muhirevedaste@gmail.com","location":"Kigali, Rwanda","tagline":"Professional transport on land, water and air"}'::jsonb),
  ('notifications', '{"email_enabled":false,"sms_enabled":false}'::jsonb)
on conflict (key) do nothing;

-- --------------------- tracking RPCs ------------------------
drop function if exists public.get_booking_status(text, text);
create function public.get_booking_status(_ref text, _phone text)
returns table(
  reference text, customer_name text, service text, pickup text, destination text,
  trip_at timestamptz, status text, driver_name text, driver_phone text,
  fare_rwf integer, payment_status text, amount_paid_rwf integer,
  created_at timestamptz, completed_at timestamptz
)
language sql stable security definer set search_path = public as $$
  select upper(left(b.id::text, 8)), b.customer_name, b.service, b.pickup, b.destination,
         b.trip_at, b.status, d.full_name,
         case when b.status in ('confirmed','in_progress','completed') then d.phone end,
         b.fare_rwf, b.payment_status, b.amount_paid_rwf, b.created_at, b.completed_at
  from public.bookings b
  left join public.drivers d on d.user_id = b.driver_id
  where length(trim(_ref)) = 8
    and lower(left(b.id::text, 8)) = lower(trim(_ref))
    and public.normalize_phone(b.phone) = public.normalize_phone(_phone)
  limit 1
$$;
revoke all on function public.get_booking_status(text, text) from public;
grant execute on function public.get_booking_status(text, text) to anon, authenticated;

-- Public event request submission (validated, single entry point)
create function public.submit_event_request(_event jsonb, _requirements jsonb default '[]'::jsonb)
returns text language plpgsql security definer set search_path = public as $$
declare
  eid uuid;
  r jsonb;
  i int := 0;
begin
  if coalesce(trim(_event->>'organizer_name'),'') = ''
     or coalesce(trim(_event->>'phone'),'') = ''
     or coalesce(trim(_event->>'event_name'),'') = ''
     or coalesce(trim(_event->>'venue'),'') = ''
     or coalesce(trim(_event->>'event_date'),'') = '' then
    raise exception 'Missing required event details';
  end if;

  insert into public.event_bookings (
    organizer_name, organization, phone, email, event_name, event_category, description,
    event_date, start_time, end_time, venue, location, participants, transport_category,
    destination, pickup_points, return_required, return_at, accessibility, vip, instructions,
    budget_rwf, payment_preference, extra_services
  ) values (
    trim(_event->>'organizer_name'), nullif(trim(_event->>'organization'),''), trim(_event->>'phone'), nullif(trim(_event->>'email'),''),
    trim(_event->>'event_name'), coalesce(nullif(_event->>'event_category',''),'other'), nullif(_event->>'description',''),
    (_event->>'event_date')::date, nullif(_event->>'start_time','')::time, nullif(_event->>'end_time','')::time,
    trim(_event->>'venue'), coalesce(nullif(_event->>'location',''), trim(_event->>'venue')),
    greatest(1, coalesce((_event->>'participants')::int, 1)), coalesce(nullif(_event->>'transport_category',''),'event'),
    nullif(_event->>'destination',''),
    coalesce((select array_agg(value) from jsonb_array_elements_text(coalesce(_event->'pickup_points','[]'::jsonb)) value), '{}'),
    coalesce((_event->>'return_required')::boolean, false), nullif(_event->>'return_at','')::timestamptz,
    nullif(_event->>'accessibility',''), coalesce((_event->>'vip')::boolean, false), nullif(_event->>'instructions',''),
    nullif(_event->>'budget_rwf','')::int, nullif(_event->>'payment_preference',''), nullif(_event->>'extra_services','')
  ) returning id into eid;

  for r in select * from jsonb_array_elements(coalesce(_requirements, '[]'::jsonb)) loop
    if coalesce(trim(r->>'vehicle_type'),'') = '' then continue; end if;
    insert into public.event_requirements (event_id, vehicle_type, quantity, capacity, pickup, route, schedule, sort_order)
    values (eid, trim(r->>'vehicle_type'), greatest(1, coalesce((r->>'quantity')::int,1)), nullif(r->>'capacity','')::int,
            nullif(r->>'pickup',''), nullif(r->>'route',''), nullif(r->>'schedule',''), i);
    i := i + 1;
  end loop;

  return upper(left(eid::text, 8));
end $$;
revoke all on function public.submit_event_request(jsonb, jsonb) from public;
grant execute on function public.submit_event_request(jsonb, jsonb) to anon, authenticated;

create function public.get_event_status(_ref text, _phone text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'reference', upper(left(e.id::text, 8)),
    'event_name', e.event_name, 'event_category', e.event_category,
    'event_date', e.event_date, 'venue', e.venue, 'location', e.location,
    'participants', e.participants, 'status', e.status,
    'quote_vehicle_total_rwf', e.quote_vehicle_total_rwf,
    'quote_extra_rwf', e.quote_extra_rwf,
    'quote_total_rwf', e.quote_total_rwf, 'quote_notes', e.quote_notes,
    'amount_paid_rwf', e.amount_paid_rwf, 'created_at', e.created_at,
    'requirements', coalesce((
      select jsonb_agg(jsonb_build_object('vehicle_type', r.vehicle_type, 'quantity', r.quantity,
        'pickup', r.pickup, 'route', r.route, 'schedule', r.schedule, 'quote_rwf', r.quote_rwf) order by r.sort_order)
      from public.event_requirements r where r.event_id = e.id), '[]'::jsonb)
  )
  from public.event_bookings e
  where length(trim(_ref)) = 8
    and lower(left(e.id::text, 8)) = lower(trim(_ref))
    and public.normalize_phone(e.phone) = public.normalize_phone(_phone)
  limit 1
$$;
revoke all on function public.get_event_status(text, text) from public;
grant execute on function public.get_event_status(text, text) to anon, authenticated;

create function public.event_customer_decision(_ref text, _phone text, _accept boolean)
returns text language plpgsql security definer set search_path = public as $$
declare e record;
begin
  select * into e from public.event_bookings
  where length(trim(_ref)) = 8 and lower(left(id::text, 8)) = lower(trim(_ref))
    and public.normalize_phone(phone) = public.normalize_phone(_phone) limit 1;
  if e is null then return 'not_found'; end if;
  if e.status not in ('quotation_prepared','awaiting_customer') then return 'not_ready'; end if;
  update public.event_bookings set status = case when _accept then 'accepted' else 'rejected' end where id = e.id;
  return 'ok';
end $$;
revoke all on function public.event_customer_decision(text, text, boolean) from public;
grant execute on function public.event_customer_decision(text, text, boolean) to anon, authenticated;

-- -------------------- notification triggers ----------------
create or replace function public.notify_user(_user_id uuid, _title text, _body text, _link text default null)
returns void language sql security definer set search_path = public as $$
  insert into public.notifications (user_id, title, body, link) values (_user_id, _title, _body, _link)
$$;

create or replace function public.notify_admins(_title text, _body text, _link text default null)
returns void language sql security definer set search_path = public as $$
  insert into public.notifications (user_id, title, body, link)
  select ur.user_id, _title, _body, _link from public.user_roles ur where ur.role = 'admin'
$$;

create or replace function public.on_booking_created() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.notify_admins('New booking received', coalesce(new.customer_name,'') || ' - ' || new.service || ' (' || upper(left(new.id::text,8)) || ')', '/admin');
  return new;
end $$;
create trigger bookings_notify_admins after insert on public.bookings for each row execute function public.on_booking_created();

create or replace function public.on_booking_updated() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.driver_id is distinct from old.driver_id and new.driver_id is not null then
    perform public.notify_user(new.driver_id, 'New trip assigned', new.pickup || ' -> ' || new.destination || ' on ' || to_char(new.trip_at, 'YYYY-MM-DD HH24:MI'), '/driver');
    update public.bookings set driver_assigned_at = now() where id = new.id and driver_assigned_at is null;
  end if;
  if new.status is distinct from old.status then
    if new.driver_id is not null then
      perform public.notify_user(new.driver_id, 'Booking ' || new.status, 'Booking ' || upper(left(new.id::text,8)) || ' is now ' || new.status, '/driver');
    end if;
    if new.status = 'completed' and new.completed_at is null then
      update public.bookings set completed_at = now() where id = new.id;
    end if;
  end if;
  return new;
end $$;
create trigger bookings_notify_changes after update on public.bookings for each row execute function public.on_booking_updated();

create or replace function public.on_event_created() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.notify_admins('New event request', new.event_name || ' on ' || new.event_date || ' (' || upper(left(new.id::text,8)) || ')', '/admin');
  return new;
end $$;
create trigger events_notify_admins after insert on public.event_bookings for each row execute function public.on_event_created();
