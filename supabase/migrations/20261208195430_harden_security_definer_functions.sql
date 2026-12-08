-- Harden RPC functions to SECURITY INVOKER in public schema
DROP FUNCTION IF EXISTS public.verify_visitor_gate_password(TEXT);
DROP FUNCTION IF EXISTS public.set_visitor_gate_password(TEXT);
DROP FUNCTION IF EXISTS public.check_is_admin();

CREATE OR REPLACE FUNCTION public.check_is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
  SELECT private.is_admin();
$$;

REVOKE ALL ON FUNCTION public.check_is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.check_is_admin() TO authenticated;

CREATE OR REPLACE FUNCTION public.set_visitor_gate_password(new_password TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  IF NOT private.is_admin() THEN
    RAISE EXCEPTION 'Forbidden: admin access required';
  END IF;

  IF new_password IS NULL OR length(trim(new_password)) = 0 THEN
    DELETE FROM public.site_settings WHERE key = 'visitor_gate_password_hash';
    RETURN true;
  END IF;

  INSERT INTO public.site_settings (key, value, is_public)
  VALUES (
    'visitor_gate_password_hash',
    jsonb_build_object(
      'hash', extensions.crypt(new_password, extensions.gen_salt('bf', 10)),
      'updated_at', now()
    ),
    false
  )
  ON CONFLICT (key) DO UPDATE
  SET value = EXCLUDED.value,
      is_public = false,
      updated_at = now();

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.set_visitor_gate_password(TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_visitor_gate_password(TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION private.verify_visitor_gate_password(candidate TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  stored_hash TEXT;
BEGIN
  IF candidate IS NULL OR length(candidate) = 0 THEN
    RETURN false;
  END IF;

  SELECT value ->> 'hash'
  INTO stored_hash
  FROM public.site_settings
  WHERE key = 'visitor_gate_password_hash'
  LIMIT 1;

  IF stored_hash IS NULL OR length(stored_hash) = 0 THEN
    RETURN false;
  END IF;

  RETURN extensions.crypt(candidate, stored_hash) = stored_hash;
END;
$$;

REVOKE ALL ON FUNCTION private.verify_visitor_gate_password(TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.verify_visitor_gate_password(TEXT) TO service_role;

DROP POLICY IF EXISTS "deny_all_admin_users" ON private.admin_users;
CREATE POLICY "deny_all_admin_users"
  ON private.admin_users FOR ALL TO anon, authenticated
  USING (false)
  WITH CHECK (false);
