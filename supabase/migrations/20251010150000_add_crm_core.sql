/*
  # Add core CRM tables: leads, deals, documents

  - Creates leads, deals (pipeline), documents (proposals/invoices)
  - Enables RLS and basic authenticated policies
*/

-- Leads
CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text,
  company text,
  website text,
  phone text,
  email text,
  telegram text,
  source text,
  manager_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  stage text NOT NULL DEFAULT 'new',
  budget_potential numeric DEFAULT 0,
  project_type text,
  comments text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'leads' AND policyname = 'Authenticated can read leads'
  ) THEN
    CREATE POLICY "Authenticated can read leads" ON leads FOR SELECT TO authenticated USING (true);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'leads' AND policyname = 'Authenticated can insert leads'
  ) THEN
    CREATE POLICY "Authenticated can insert leads" ON leads FOR INSERT TO authenticated WITH CHECK (true);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'leads' AND policyname = 'Authenticated can update leads'
  ) THEN
    CREATE POLICY "Authenticated can update leads" ON leads FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_leads_stage ON leads(stage);
CREATE INDEX IF NOT EXISTS idx_leads_source ON leads(source);
CREATE INDEX IF NOT EXISTS idx_leads_manager_id ON leads(manager_id);

-- Deals (Pipeline)
CREATE TABLE IF NOT EXISTS deals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name text NOT NULL,
  amount numeric NOT NULL DEFAULT 0,
  source text,
  manager_id uuid REFERENCES profiles(id) ON DELETE SET NULL,
  stage text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE deals ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'deals' AND policyname = 'Authenticated can read deals'
  ) THEN
    CREATE POLICY "Authenticated can read deals" ON deals FOR SELECT TO authenticated USING (true);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'deals' AND policyname = 'Authenticated can insert deals'
  ) THEN
    CREATE POLICY "Authenticated can insert deals" ON deals FOR INSERT TO authenticated WITH CHECK (true);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'deals' AND policyname = 'Authenticated can update deals'
  ) THEN
    CREATE POLICY "Authenticated can update deals" ON deals FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_deals_stage ON deals(stage);
CREATE INDEX IF NOT EXISTS idx_deals_manager_id ON deals(manager_id);

-- Documents (Proposals/Invoices/Contracts)
CREATE TABLE IF NOT EXISTS documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  type text NOT NULL DEFAULT 'proposal',
  status text NOT NULL DEFAULT 'draft',
  amount numeric DEFAULT 0,
  client_id uuid REFERENCES clients(id) ON DELETE SET NULL,
  deal_id uuid REFERENCES deals(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'documents' AND policyname = 'Authenticated can read documents'
  ) THEN
    CREATE POLICY "Authenticated can read documents" ON documents FOR SELECT TO authenticated USING (true);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'documents' AND policyname = 'Authenticated can insert documents'
  ) THEN
    CREATE POLICY "Authenticated can insert documents" ON documents FOR INSERT TO authenticated WITH CHECK (true);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'documents' AND policyname = 'Authenticated can update documents'
  ) THEN
    CREATE POLICY "Authenticated can update documents" ON documents FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_documents_status ON documents(status);
CREATE INDEX IF NOT EXISTS idx_documents_type ON documents(type);
