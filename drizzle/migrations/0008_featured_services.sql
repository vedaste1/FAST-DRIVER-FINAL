-- 0008: featured services for the homepage "Featured experiences" section

alter table public.services add column featured boolean not null default false;

update public.services set featured = true
where slug in ('private-car', 'boat-transport', 'air-charter', 'luxury');

create index if not exists services_featured_idx on public.services (featured) where featured;
