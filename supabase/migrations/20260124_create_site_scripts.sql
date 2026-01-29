-- Create site_scripts table for code injection
CREATE TABLE IF NOT EXISTS site_scripts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  script_code TEXT NOT NULL,
  placement TEXT NOT NULL CHECK (placement IN ('head', 'body_start', 'body_end')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS
ALTER TABLE site_scripts ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Public Read
CREATE POLICY "site_scripts_public_read" ON site_scripts
  FOR SELECT
  TO public
  USING (is_active = true);

-- RLS Policy: Admin Full Access
CREATE POLICY "site_scripts_admin_all" ON site_scripts
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- Create index for faster queries
CREATE INDEX idx_site_scripts_placement ON site_scripts(placement);
CREATE INDEX idx_site_scripts_is_active ON site_scripts(is_active);
