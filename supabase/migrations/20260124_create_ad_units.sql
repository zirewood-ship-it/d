-- Create ad_units table
CREATE TABLE IF NOT EXISTS ad_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  placement_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  ad_code TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  width TEXT,
  height TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS
ALTER TABLE ad_units ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Public Read
CREATE POLICY "ad_units_public_read" ON ad_units
  FOR SELECT
  TO public
  USING (is_active = true);

-- RLS Policy: Admin Full Access
CREATE POLICY "ad_units_admin_all" ON ad_units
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
CREATE INDEX idx_ad_units_placement_id ON ad_units(placement_id);
CREATE INDEX idx_ad_units_is_active ON ad_units(is_active);
