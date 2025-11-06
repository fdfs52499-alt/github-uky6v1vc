/*
  # Update Clients Table - Social Media and Optional Fields

  ## Overview
  This migration updates the clients table to make email and company name optional, and adds social media fields.

  ## Changes to Existing Tables
  
  ### `clients`
  - Make `email` column nullable (no longer required)
  - Make `name` (company name) column nullable (no longer required)
  - Add `instagram` column - Instagram profile URL
  - Add `telegram` column - Telegram username or URL
  - Add `linkedin` column - LinkedIn profile URL
  - Add `facebook` column - Facebook profile URL

  ## Important Notes
  - Only `contact_person` remains required
  - Social media fields are optional
  - Existing data will not be affected
*/

-- Make email and name nullable
DO $$
BEGIN
  -- Drop NOT NULL constraint from email if it exists
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clients' 
    AND column_name = 'email'
    AND is_nullable = 'NO'
  ) THEN
    ALTER TABLE clients ALTER COLUMN email DROP NOT NULL;
  END IF;

  -- Drop NOT NULL constraint from name if it exists
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clients' 
    AND column_name = 'name'
    AND is_nullable = 'NO'
  ) THEN
    ALTER TABLE clients ALTER COLUMN name DROP NOT NULL;
  END IF;
END $$;

-- Add social media columns if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clients' AND column_name = 'instagram'
  ) THEN
    ALTER TABLE clients ADD COLUMN instagram text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clients' AND column_name = 'telegram'
  ) THEN
    ALTER TABLE clients ADD COLUMN telegram text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clients' AND column_name = 'linkedin'
  ) THEN
    ALTER TABLE clients ADD COLUMN linkedin text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'clients' AND column_name = 'facebook'
  ) THEN
    ALTER TABLE clients ADD COLUMN facebook text;
  END IF;
END $$;
