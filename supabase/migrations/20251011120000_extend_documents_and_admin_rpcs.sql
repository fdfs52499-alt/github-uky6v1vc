/*
  # Extend documents and add admin RPCs

  - Adds additional fields to documents for richer data
  - Adds admin-only RPCs to list profiles and update roles
*/

-- 1) Extend documents table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'documents' AND column_name = 'number'
  ) THEN
    ALTER TABLE documents ADD COLUMN number text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'documents' AND column_name = 'currency'
  ) THEN
    ALTER TABLE documents ADD COLUMN currency text NOT NULL DEFAULT 'RUB';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'documents' AND column_name = 'valid_until'
  ) THEN
    ALTER TABLE documents ADD COLUMN valid_until date;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'documents' AND column_name = 'file_url'
  ) THEN
    ALTER TABLE documents ADD COLUMN file_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'documents' AND column_name = 'notes'
  ) THEN
    ALTER TABLE documents ADD COLUMN notes text;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_documents_number ON documents(number);
CREATE INDEX IF NOT EXISTS idx_documents_client_id ON documents(client_id);
CREATE INDEX IF NOT EXISTS idx_documents_deal_id ON documents(deal_id);

-- 2) Admin helper: check if current user is admin
CREATE OR REPLACE FUNCTION admin_is_current_admin()
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  is_admin boolean;
BEGIN
  SELECT (role = 'admin') INTO is_admin
  FROM profiles
  WHERE user_id = auth.uid();
  RETURN COALESCE(is_admin, false);
END;
$$;

REVOKE ALL ON FUNCTION admin_is_current_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION admin_is_current_admin() TO authenticated;

-- 3) Admin RPC: list all profiles
CREATE OR REPLACE FUNCTION admin_list_profiles()
RETURNS TABLE (
  id uuid,
  user_id uuid,
  full_name text,
  email text,
  role user_role,
  created_at timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT admin_is_current_admin() THEN
    RAISE EXCEPTION 'Only admins can list profiles';
  END IF;

  RETURN QUERY
  SELECT p.id, p.user_id, p.full_name, p.email, p.role::user_role, p.created_at
  FROM profiles p
  ORDER BY p.created_at DESC;
END;
$$;

REVOKE ALL ON FUNCTION admin_list_profiles() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION admin_list_profiles() TO authenticated;

-- 4) Admin RPC: update user role
CREATE OR REPLACE FUNCTION admin_update_user_role(target_profile_id uuid, new_role user_role)
RETURNS profiles
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  updated_profile profiles;
BEGIN
  IF NOT admin_is_current_admin() THEN
    RAISE EXCEPTION 'Only admins can update roles';
  END IF;

  UPDATE profiles
  SET role = new_role,
      updated_at = now()
  WHERE id = target_profile_id
  RETURNING * INTO updated_profile;

  RETURN updated_profile;
END;
$$;

REVOKE ALL ON FUNCTION admin_update_user_role(uuid, user_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION admin_update_user_role(uuid, user_role) TO authenticated;
