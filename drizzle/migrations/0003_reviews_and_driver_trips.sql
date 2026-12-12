CREATE POLICY "driver reads assigned bookings" ON public.bookings FOR SELECT TO authenticated USING (driver_id = auth.uid());

CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL UNIQUE,
  customer_name text NOT NULL,
  service text NOT NULL,
  rating int NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text NOT NULL CHECK (length(comment) BETWEEN 3 AND 1000),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.reviews TO anon, authenticated;
GRANT DELETE ON public.reviews TO authenticated;
GRANT ALL ON public.reviews TO service_role;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public reads reviews" ON public.reviews FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "admin deletes reviews" ON public.reviews FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

CREATE OR REPLACE FUNCTION public.submit_review(_ref text, _phone text, _rating int, _comment text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE b record;
BEGIN
  SELECT * INTO b FROM public.bookings
  WHERE length(trim(_ref)) = 8 AND lower(left(id::text, 8)) = lower(trim(_ref))
    AND regexp_replace(phone, '\D', '', 'g') = regexp_replace(_phone, '\D', '', 'g') LIMIT 1;
  IF b IS NULL THEN RETURN 'not_found'; END IF;
  IF b.status <> 'confirmed' THEN RETURN 'not_confirmed'; END IF;
  IF EXISTS (SELECT 1 FROM public.reviews WHERE booking_id = b.id) THEN RETURN 'already'; END IF;
  INSERT INTO public.reviews(booking_id, customer_name, service, rating, comment)
  VALUES (b.id, split_part(b.customer_name, ' ', 1), b.service, greatest(1, least(5, _rating)), trim(_comment));
  RETURN 'ok';
END $$;
REVOKE ALL ON FUNCTION public.submit_review(text, text, int, text) FROM public;
GRANT EXECUTE ON FUNCTION public.submit_review(text, text, int, text) TO anon, authenticated;