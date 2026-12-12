ALTER TABLE public.bookings
  ADD COLUMN fare_rwf integer,
  ADD COLUMN payment_status text NOT NULL DEFAULT 'unpaid';

DROP FUNCTION public.get_booking_status(text, text);

CREATE FUNCTION public.get_booking_status(_ref text, _phone text)
RETURNS TABLE(
  reference text,
  customer_name text,
  service text,
  pickup text,
  destination text,
  trip_at timestamptz,
  status text,
  driver_name text,
  driver_phone text,
  fare_rwf integer,
  payment_status text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    upper(left(b.id::text, 8)) AS reference,
    b.customer_name,
    b.service,
    b.pickup,
    b.destination,
    b.trip_at,
    b.status,
    d.full_name AS driver_name,
    CASE WHEN b.status = 'confirmed' THEN d.phone ELSE NULL END AS driver_phone,
    b.fare_rwf,
    b.payment_status
  FROM public.bookings b
  LEFT JOIN public.drivers d ON d.user_id = b.driver_id
  WHERE upper(left(b.id::text, 8)) = upper(_ref)
    AND b.phone = _phone
  LIMIT 1;
$$;