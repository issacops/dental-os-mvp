-- Fix RLS policies for Platform Admin Dashboard
-- This allows the anon key to read and create clinics without authentication

-- Drop existing restrictive policy
DROP POLICY IF EXISTS "Users can view their clinic" ON clinics;

-- Create permissive policies for clinics table
-- Allow anyone to view all clinics (needed for admin dashboard)
CREATE POLICY "Allow public read access to clinics" ON clinics
  FOR SELECT
  USING (true);

-- Allow anyone to insert clinics (needed for admin dashboard clinic creation)
CREATE POLICY "Allow public insert to clinics" ON clinics
  FOR INSERT
  WITH CHECK (true);

-- Allow anyone to update clinics
CREATE POLICY "Allow public update to clinics" ON clinics
  FOR UPDATE
  USING (true);

-- Allow anyone to delete clinics
CREATE POLICY "Allow public delete from clinics" ON clinics
  FOR DELETE
  USING (true);

-- Note: In production, you should:
-- 1. Implement proper authentication for platform admins
-- 2. Replace these permissive policies with role-based policies
-- 3. Use service_role key for admin operations instead of anon key
