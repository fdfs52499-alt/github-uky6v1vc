/*
  # Add User Roles to Profiles

  ## Overview
  This migration adds role-based access control to the application by adding a role field to the profiles table.

  ## Changes to Existing Tables
  
  ### `profiles`
  - Add `role` column with enum type ('admin' or 'manager')
  - Default value is 'manager' for new users
  - Admins have full access to all features
  - Managers have restricted access (no Finance, Currency, Reviews pages)

  ## Security Notes
  - Only admins can modify roles (done manually via Supabase dashboard)
  - RLS policies ensure users can only read their own profile data
  - Role-based UI filtering will be implemented in the frontend
*/

-- Create role enum type if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    CREATE TYPE user_role AS ENUM ('admin', 'manager');
  END IF;
END $$;

-- Add role column to profiles if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'role'
  ) THEN
    ALTER TABLE profiles ADD COLUMN role user_role DEFAULT 'manager';
  END IF;
END $$;

-- Update existing users to have a role (set first user as admin, rest as managers)
DO $$
DECLARE
  first_user_id uuid;
BEGIN
  -- Get the first user (by created_at)
  SELECT id INTO first_user_id
  FROM profiles
  ORDER BY created_at ASC
  LIMIT 1;

  -- Set first user as admin if exists
  IF first_user_id IS NOT NULL THEN
    UPDATE profiles
    SET role = 'admin'
    WHERE id = first_user_id;
  END IF;
END $$;
