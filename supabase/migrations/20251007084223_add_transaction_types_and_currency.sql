/*
  # Add Transaction Types, Currency Support, and Withdrawals

  ## Overview
  This migration adds support for tracking both income and expenses, multi-currency functionality, and withdrawal records.

  ## 1. New Tables
  
  ### `withdrawals`
  - `id` (uuid, primary key) - Unique identifier
  - `amount` (numeric) - Withdrawal amount
  - `currency` (text) - Currency code (RUB, USD, EUR, UAH)
  - `withdrawal_method` (text) - Method used for withdrawal (bank_transfer, card, cash, crypto)
  - `withdrawal_date` (date) - Date of withdrawal
  - `status` (text) - Status (pending, completed, failed, cancelled)
  - `description` (text) - Optional description
  - `account_details` (text) - Bank account or other details
  - `created_at` (timestamptz) - Record creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### `currencies`
  - `id` (uuid, primary key) - Unique identifier
  - `code` (text, unique) - Currency code (RUB, USD, EUR, UAH)
  - `name` (text) - Currency name
  - `symbol` (text) - Currency symbol
  - `exchange_rate` (numeric) - Exchange rate to base currency (RUB)
  - `is_default` (boolean) - Whether this is the default currency
  - `updated_at` (timestamptz) - Last rate update timestamp

  ## 2. Changes to Existing Tables
  
  ### `payments`
  - Add `transaction_type` column - Distinguishes between 'income' and 'expense'
  - Add `currency` column - Currency code for the payment (default: RUB)

  ## 3. Security
  - Enable RLS on new tables
  - Add policies for authenticated users to:
    - Read all withdrawals and currencies
    - Insert withdrawals
    - Update withdrawals
    - Insert/Update currencies (for exchange rate updates)

  ## 4. Default Data
  - Insert default currency records (RUB, USD, EUR, UAH)
  - Set RUB as default currency

  ## Important Notes
  - All existing payments will be marked as 'income' by default
  - Exchange rates need to be updated periodically via external API
  - Withdrawal operations are tracked separately from payments
*/

-- Add transaction_type and currency to payments table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'payments' AND column_name = 'transaction_type'
  ) THEN
    ALTER TABLE payments ADD COLUMN transaction_type text NOT NULL DEFAULT 'income';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'payments' AND column_name = 'currency'
  ) THEN
    ALTER TABLE payments ADD COLUMN currency text NOT NULL DEFAULT 'RUB';
  END IF;
END $$;

-- Add constraint for transaction_type
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'payments_transaction_type_check'
  ) THEN
    ALTER TABLE payments ADD CONSTRAINT payments_transaction_type_check 
      CHECK (transaction_type IN ('income', 'expense'));
  END IF;
END $$;

-- Create currencies table
CREATE TABLE IF NOT EXISTS currencies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  name text NOT NULL,
  symbol text NOT NULL,
  exchange_rate numeric(12,6) NOT NULL DEFAULT 1.0,
  is_default boolean DEFAULT false,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE currencies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read currencies"
  ON currencies
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert currencies"
  ON currencies
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update currencies"
  ON currencies
  FOR UPDATE
  TO authenticated
  USING (true);

-- Create withdrawals table
CREATE TABLE IF NOT EXISTS withdrawals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  amount numeric(12,2) NOT NULL,
  currency text NOT NULL DEFAULT 'RUB',
  withdrawal_method text NOT NULL DEFAULT 'bank_transfer',
  withdrawal_date date NOT NULL DEFAULT CURRENT_DATE,
  status text NOT NULL DEFAULT 'pending',
  description text,
  account_details text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE withdrawals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can read withdrawals"
  ON withdrawals
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert withdrawals"
  ON withdrawals
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update withdrawals"
  ON withdrawals
  FOR UPDATE
  TO authenticated
  USING (true);

-- Add constraints for withdrawals
ALTER TABLE withdrawals ADD CONSTRAINT withdrawals_withdrawal_method_check 
  CHECK (withdrawal_method IN ('bank_transfer', 'card', 'cash', 'crypto'));

ALTER TABLE withdrawals ADD CONSTRAINT withdrawals_status_check 
  CHECK (status IN ('pending', 'completed', 'failed', 'cancelled'));

ALTER TABLE withdrawals ADD CONSTRAINT withdrawals_amount_check 
  CHECK (amount > 0);

-- Add indexes for withdrawals
CREATE INDEX IF NOT EXISTS idx_withdrawals_status ON withdrawals(status);
CREATE INDEX IF NOT EXISTS idx_withdrawals_withdrawal_date ON withdrawals(withdrawal_date);
CREATE INDEX IF NOT EXISTS idx_withdrawals_currency ON withdrawals(currency);

-- Add trigger for updated_at on withdrawals
CREATE TRIGGER update_withdrawals_updated_at
  BEFORE UPDATE ON withdrawals
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Add trigger for updated_at on currencies
CREATE TRIGGER update_currencies_updated_at
  BEFORE UPDATE ON currencies
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert default currencies
INSERT INTO currencies (code, name, symbol, exchange_rate, is_default) 
VALUES 
  ('RUB', 'Российский рубль', '₽', 1.0, true),
  ('USD', 'Доллар США', '$', 90.0, false),
  ('EUR', 'Евро', '€', 100.0, false),
  ('UAH', 'Украинская гривна', '₴', 2.5, false)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  symbol = EXCLUDED.symbol;
