/*
  # Create test users with profiles

  1. Create two test users in auth.users table
     - test@test.com (admin)
     - manager@test.com (manager)
  
  2. Create corresponding profiles
     - Admin profile with full name "Test Admin"
     - Manager profile with full name "Test Manager"

  3. Both users have password: test@test.com
*/

DO $$
DECLARE
  admin_user_id uuid;
  manager_user_id uuid;
BEGIN
  -- Delete existing test users and profiles
  DELETE FROM profiles WHERE email IN ('test@test.com', 'manager@test.com');
  DELETE FROM auth.users WHERE email IN ('test@test.com', 'manager@test.com');

  -- Create admin user
  INSERT INTO auth.users (
    id,
    instance_id,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at
  ) VALUES (
    gen_random_uuid(),
    '00000000-0000-0000-0000-000000000000',
    'test@test.com',
    crypt('test@test.com', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{}',
    now(),
    now()
  ) RETURNING id INTO admin_user_id;

  -- Create manager user
  INSERT INTO auth.users (
    id,
    instance_id,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at
  ) VALUES (
    gen_random_uuid(),
    '00000000-0000-0000-0000-000000000000',
    'manager@test.com',
    crypt('test@test.com', gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{}',
    now(),
    now()
  ) RETURNING id INTO manager_user_id;

  -- Create admin profile
  INSERT INTO profiles (user_id, full_name, email, role)
  VALUES (admin_user_id, 'Test Admin', 'test@test.com', 'admin');

  -- Create manager profile
  INSERT INTO profiles (user_id, full_name, email, role)
  VALUES (manager_user_id, 'Test Manager', 'manager@test.com', 'manager');

END $$;