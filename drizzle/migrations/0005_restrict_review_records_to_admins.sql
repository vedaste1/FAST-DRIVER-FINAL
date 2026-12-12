DROP POLICY IF EXISTS "public reads reviews" ON public.reviews;
CREATE POLICY "admin reads reviews" ON public.reviews
FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'::public.app_role));
REVOKE SELECT ON public.reviews FROM anon;
GRANT SELECT ON public.reviews TO authenticated;
GRANT ALL ON public.reviews TO service_role;

CREATE FUNCTION public.get_public_reviews()
RETURNS TABLE (id uuid, customer_name text, service text, rating integer, comment text, created_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT r.id, r.customer_name, r.service, r.rating, r.comment, r.created_at
  FROM public.reviews AS r
  ORDER BY r.created_at DESC, r.id DESC
  LIMIT 50;
$$;
REVOKE ALL ON FUNCTION public.get_public_reviews() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_reviews() TO anon, authenticated, service_role;
COMMENT ON FUNCTION public.get_public_reviews() IS 'Public display projection only: never exposes linked booking identifiers. Complete review records remain admin-only.';