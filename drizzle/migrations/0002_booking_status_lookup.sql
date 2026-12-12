CREATE OR REPLACE FUNCTION public.get_booking_status(_ref text, _phone text)
RETURNS TABLE(reference text, customer_name text, service text, pickup text, destination text, trip_at timestamptz, status text, driver_name text, driver_phone text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT upper(left(b.id::text, 8)), b.customer_name, b.service, b.pickup, b.destination, b.trip_at, b.status,
         d.full_name, CASE WHEN b.status = 'confirmed' THEN d.phone END
  FROM public.bookings b
  LEFT JOIN public.drivers d ON d.user_id = b.driver_id AND d.status = 'approved'
  WHERE length(trim(_ref)) = 8
    AND lower(left(b.id::text, 8)) = lower(trim(_ref))
    AND regexp_replace(b.phone, '\D', '', 'g') = regexp_replace(_phone, '\D', '', 'g')
  LIMIT 1
$$;
REVOKE ALL ON FUNCTION public.get_booking_status(text, text) FROM public;
GRANT EXECUTE ON FUNCTION public.get_booking_status(text, text) TO anon, authenticated;