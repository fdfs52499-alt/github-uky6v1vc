/*
  # Update clients: add lead fields
  - Adds optional columns: lead_source, lead_stage, budget_potential, project_type
*/
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns WHERE table_name = 'clients' AND column_name = 'lead_source'
  ) THEN
    ALTER TABLE clients ADD COLUMN lead_source text;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns WHERE table_name = 'clients' AND column_name = 'lead_stage'
  ) THEN
    ALTER TABLE clients ADD COLUMN lead_stage text;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns WHERE table_name = 'clients' AND column_name = 'budget_potential'
  ) THEN
    ALTER TABLE clients ADD COLUMN budget_potential numeric DEFAULT 0;
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns WHERE table_name = 'clients' AND column_name = 'project_type'
  ) THEN
    ALTER TABLE clients ADD COLUMN project_type text;
  END IF;
END $$;
