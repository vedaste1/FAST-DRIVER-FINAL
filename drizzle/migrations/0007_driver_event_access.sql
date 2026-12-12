-- 0007: driver profile enhancements + driver access to assigned event work

alter table public.drivers
  add column licence_expiry date,
  add column experience_years integer;

grant select on public.event_bookings to authenticated;
grant select on public.event_requirements to authenticated;

create policy "driver reads assigned event requirements" on public.event_requirements
  for select to authenticated using (driver_id = auth.uid());

create policy "driver reads assigned events" on public.event_bookings
  for select to authenticated
  using (exists (select 1 from public.event_requirements r where r.event_id = event_bookings.id and r.driver_id = auth.uid()));
