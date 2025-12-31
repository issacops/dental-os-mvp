-- ==================================
-- DENTAL CLINIC OS - DATABASE SCHEMA
-- Multi-Tenant Architecture
-- ==================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ==================================
-- CORE TABLES
-- ==================================

-- Clinics (Tenants)
CREATE TABLE clinics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  subdomain VARCHAR(100) UNIQUE NOT NULL,
  logo_url TEXT,
  primary_color VARCHAR(7) DEFAULT '#0ea5e9',
  secondary_color VARCHAR(7) DEFAULT '#eab308',
  font_family VARCHAR(100) DEFAULT 'Plus Jakarta Sans',
  contact_phone VARCHAR(15),
  contact_email VARCHAR(255),
  address TEXT,
  subscription_tier VARCHAR(20) DEFAULT 'basic' CHECK (subscription_tier IN ('basic', 'pro', 'enterprise')),
  features JSONB DEFAULT '{"loyalty_enabled": true, "appointments_enabled": true, "billing_enabled": true, "inventory_enabled": false}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Users (Patients, Doctors, Staff)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES clinics(id) ON DELETE CASCADE,
  email VARCHAR(255),
  mobile VARCHAR(15) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('PATIENT', 'ADMIN', 'DOCTOR', 'STAFF', 'SUPER_ADMIN')),
  
  -- Patient-specific fields
  date_of_birth DATE,
  gender VARCHAR(10),
  address TEXT,
  emergency_contact VARCHAR(15),
  medical_conditions TEXT[],
  allergies TEXT[],
  current_medications TEXT[],
  
  -- Loyalty fields
  family_group_id UUID,
  lifetime_spend DECIMAL(10,2) DEFAULT 0,
  current_tier VARCHAR(20) DEFAULT 'MEMBER' CHECK (current_tier IN ('MEMBER', 'GOLD', 'PLATINUM')),
  
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  last_visit TIMESTAMPTZ,
  
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(tenant_id, mobile)
);

-- Family Groups
CREATE TABLE family_groups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES clinics(id) ON DELETE CASCADE,
  head_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  family_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Wallets (Loyalty Credits)
CREATE TABLE wallets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES clinics(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  balance DECIMAL(10,2) DEFAULT 0,
  last_transaction_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tenant_id, user_id)
);

-- Transactions (Loyalty)
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES clinics(id) ON DELETE CASCADE,
  wallet_id UUID REFERENCES wallets(id) ON DELETE CASCADE,
  amount_paid DECIMAL(10,2) DEFAULT 0,
  points_earned DECIMAL(10,2) NOT NULL,
  category VARCHAR(20) CHECK (category IN ('GENERAL', 'COSMETIC', 'HYGIENE')),
  type VARCHAR(20) CHECK (type IN ('EARN', 'REDEEM')),
  date TIMESTAMPTZ DEFAULT NOW(),
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==================================
-- APPOINTMENTS MODULE
-- ==================================

CREATE TABLE appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES clinics(id) ON DELETE CASCADE,
  patient_id UUID REFERENCES users(id) ON DELETE CASCADE,
  doctor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  scheduled_at TIMESTAMPTZ NOT NULL,
  duration_minutes INT DEFAULT 30,
  status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'confirmed', 'completed', 'cancelled', 'no-show')),
  treatment_type VARCHAR(100),
  notes TEXT,
  reminder_sent BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==================================
-- BILLING MODULE
-- ==================================

CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES clinics(id) ON DELETE CASCADE,
  patient_id UUID REFERENCES users(id) ON DELETE CASCADE,
  appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
  invoice_number VARCHAR(50) UNIQUE NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  paid_amount DECIMAL(10,2) DEFAULT 0,
  loyalty_credits_used DECIMAL(10,2) DEFAULT 0,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'partial', 'paid', 'cancelled')),
  due_date DATE,
  line_items JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES clinics(id) ON DELETE CASCADE,
  invoice_id UUID REFERENCES invoices(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL,
  payment_method VARCHAR(20) CHECK (payment_method IN ('CASH', 'CARD', 'UPI', 'NEFT', 'LOYALTY_CREDIT')),
  transaction_id VARCHAR(100),
  paid_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==================================
-- INDEXES FOR PERFORMANCE
-- ==================================

CREATE INDEX idx_users_tenant ON users(tenant_id);
CREATE INDEX idx_users_mobile ON users(mobile);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_appointments_tenant ON appointments(tenant_id);
CREATE INDEX idx_appointments_patient ON appointments(patient_id);
CREATE INDEX idx_appointments_doctor ON appointments(doctor_id);
CREATE INDEX idx_appointments_date ON appointments(scheduled_at);
CREATE INDEX idx_invoices_tenant ON invoices(tenant_id);
CREATE INDEX idx_invoices_patient ON invoices(patient_id);
CREATE INDEX idx_invoices_status ON invoices(status);
CREATE INDEX idx_transactions_tenant ON transactions(tenant_id);
CREATE INDEX idx_transactions_wallet ON transactions(wallet_id);
CREATE INDEX idx_wallets_tenant ON wallets(tenant_id);

-- ==================================
-- ROW LEVEL SECURITY (RLS)
-- ==================================

-- Enable RLS on all tables
ALTER TABLE clinics ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE family_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- Policies for tenant isolation
-- Note: In production, you'll set app.current_tenant_id via Supabase functions/middleware

-- Clinics: Only authenticated users can view clinics
CREATE POLICY "Users can view their clinic" ON clinics
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Users: Can only see users from their tenant
CREATE POLICY "Tenant isolation for users" ON users
  FOR ALL
  USING (
    tenant_id = (current_setting('app.current_tenant_id', true))::UUID
    OR auth.uid() = id
  );

-- Appointments: Tenant isolation
CREATE POLICY "Tenant isolation for appointments" ON appointments
  FOR ALL
  USING (tenant_id = (current_setting('app.current_tenant_id', true))::UUID);

-- Invoices: Tenant isolation
CREATE POLICY "Tenant isolation for invoices" ON invoices
  FOR ALL
  USING (tenant_id = (current_setting('app.current_tenant_id', true))::UUID);

-- Payments: Tenant isolation
CREATE POLICY "Tenant isolation for payments" ON payments
  FOR ALL
  USING (tenant_id = (current_setting('app.current_tenant_id', true))::UUID);

-- Wallets: Tenant isolation
CREATE POLICY "Tenant isolation for wallets" ON wallets
  FOR ALL
  USING (tenant_id = (current_setting('app.current_tenant_id', true))::UUID);

-- Transactions: Tenant isolation
CREATE POLICY "Tenant isolation for transactions" ON transactions
  FOR ALL
  USING (tenant_id = (current_setting('app.current_tenant_id', true))::UUID);

-- Family Groups: Tenant isolation
CREATE POLICY "Tenant isolation for family_groups" ON family_groups
  FOR ALL
  USING (tenant_id = (current_setting('app.current_tenant_id', true))::UUID);

-- ==================================
-- SEED DATA FOR TESTING
-- ==================================

-- Insert test clinics
INSERT INTO clinics (name, subdomain, primary_color, secondary_color, contact_phone, contact_email) VALUES
  ('ABC Dental Clinic', 'abc-dental', '#0ea5e9', '#eab308', '9876543210', 'contact@abcdental.com'),
  ('Roots & Co Dentistry', 'roots-co', '#14b8a6', '#f97316', '9123456789', 'hello@rootsco.dental');

-- Get tenant IDs for seed data
DO $$
DECLARE
  abc_tenant_id UUID;
  roots_tenant_id UUID;
  patient1_id UUID;
  patient2_id UUID;
  doctor1_id UUID;
  wallet1_id UUID;
BEGIN
  SELECT id INTO abc_tenant_id FROM clinics WHERE subdomain = 'abc-dental';
  SELECT id INTO roots_tenant_id FROM clinics WHERE subdomain = 'roots-co';
  
  -- Insert users for ABC Dental
  INSERT INTO users (tenant_id, name, mobile, role, lifetime_spend, current_tier)
  VALUES (abc_tenant_id, 'Dr. Sarah Johnson', 'admin', 'ADMIN', 0, 'MEMBER')
  RETURNING id INTO doctor1_id;
  
  INSERT INTO users (tenant_id, name, mobile, email, role, date_of_birth, lifetime_spend, current_tier)
  VALUES (abc_tenant_id, 'John Doe', '9876543210', 'john@example.com', 'PATIENT', '1985-05-15', 42000, 'GOLD')
  RETURNING id INTO patient1_id;
  
  INSERT INTO users (tenant_id, name, mobile, email, role, date_of_birth, lifetime_spend, current_tier)
  VALUES (abc_tenant_id, 'Jane Smith', '9876543211', 'jane@example.com', 'PATIENT', '1990-08-22', 5000, 'MEMBER')
  RETURNING id INTO patient2_id;
  
  -- Create wallet for patient1
  INSERT INTO wallets (tenant_id, user_id, balance)
  VALUES (abc_tenant_id, patient1_id, 2400)
  RETURNING id INTO wallet1_id;
  
  -- Create sample transactions
  INSERT INTO transactions (tenant_id, wallet_id, amount_paid, points_earned, category, type, description)
  VALUES 
    (abc_tenant_id, wallet1_id, 15000, 750, 'GENERAL', 'EARN', 'Root Canal Treatment'),
    (abc_tenant_id, wallet1_id, 27000, 1350, 'COSMETIC', 'EARN', 'Invisalign Installment 1');
  
  -- Create sample appointment
  INSERT INTO appointments (tenant_id, patient_id, doctor_id, scheduled_at, treatment_type, status)
  VALUES (abc_tenant_id, patient1_id, doctor1_id, NOW() + INTERVAL '2 days', 'Teeth Cleaning', 'confirmed');
  
END $$;

-- ==================================
-- FUNCTIONS & TRIGGERS
-- ==================================

-- Function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply trigger to all tables with updated_at
CREATE TRIGGER update_clinics_updated_at BEFORE UPDATE ON clinics FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON appointments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_invoices_updated_at BEFORE UPDATE ON invoices FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_wallets_updated_at BEFORE UPDATE ON wallets FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
