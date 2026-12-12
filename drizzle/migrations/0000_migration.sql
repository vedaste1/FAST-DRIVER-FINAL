create type public.app_role as enum ('admin','driver');
create table public.user_roles (id uuid primary key default gen_random_uuid(), user_id uuid references auth.users(id) on delete cascade not null, role app_role not null, unique(user_id, role));
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create or replace function public.has_role(_user_id uuid, _role app_role) returns boolean language sql stable security definer set search_path = public as $$ select exists(select 1 from public.user_roles where user_id=_user_id and role=_role) $$;
create policy "own roles" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));

create table public.drivers (
  user_id uuid primary key,
  full_name text not null,
  phone text not null,
  licence_number text not null,
  licence_categories text not null default '',
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
grant select, insert, update, delete on public.drivers to authenticated;
grant all on public.drivers to service_role;
alter table public.drivers enable row level security;
create policy "driver reads own" on public.drivers for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "driver creates own" on public.drivers for insert to authenticated with check (user_id = auth.uid() and status = 'pending');
create policy "driver or admin updates" on public.drivers for update to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "admin deletes" on public.drivers for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create or replace function public.protect_driver_status() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status and not public.has_role(auth.uid(),'admin') then
    raise exception 'Only admins can change driver status';
  end if;
  return new;
end $$;
create trigger drivers_protect_status before update on public.drivers for each row execute function public.protect_driver_status();

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  service text not null,
  pickup text not null,
  destination text not null,
  trip_at timestamptz not null,
  notes text,
  status text not null default 'pending' check (status in ('pending','confirmed','cancelled')),
  created_at timestamptz not null default now()
);
grant insert on public.bookings to anon;
grant select, insert, update, delete on public.bookings to authenticated;
grant all on public.bookings to service_role;
alter table public.bookings enable row level security;
create policy "anyone books" on public.bookings for insert to anon, authenticated with check (status = 'pending');
create policy "admin reads bookings" on public.bookings for select to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin updates bookings" on public.bookings for update to authenticated using (public.has_role(auth.uid(),'admin'));
create policy "admin deletes bookings" on public.bookings for delete to authenticated using (public.has_role(auth.uid(),'admin'));

create or replace function public.assign_owner_admin() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if lower(new.email) = 'muhirevedaste@gmail.com' then
    insert into public.user_roles(user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end $$;
create trigger on_auth_user_created_admin after insert on auth.users for each row execute function public.assign_owner_admin();