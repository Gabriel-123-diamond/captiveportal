-- ==========================================
-- CAPTIVE PORTAL - MASTER DATABASE RESET
-- ==========================================
-- Instructions: 
-- 1. Copy this entire script.
-- 2. Paste it into your Supabase SQL Editor.
-- 3. Run it to wipe and recreate your database.

-- 1. WIPE EXISTING TABLES
DROP TABLE IF EXISTS vouchers;
DROP TABLE IF EXISTS packages;

-- 2. CREATE WiFi PACKAGES TABLE
CREATE TABLE packages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  price_ngn NUMERIC NOT NULL,
  duration_minutes INTEGER NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. CREATE VOUCHERS TABLE (With Session Tracking)
CREATE TABLE vouchers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  mac_address TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL,
  price_ngn NUMERIC NOT NULL,
  is_used BOOLEAN DEFAULT FALSE,
  used_at TIMESTAMP WITH TIME ZONE,      -- Set when user first connects
  expires_at TIMESTAMP WITH TIME ZONE,   -- used_at + duration_minutes
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. SEED INITIAL WiFi PLANS
INSERT INTO packages (name, price_ngn, duration_minutes, description)
VALUES 
  ('1 Hour Access', 100, 60, 'Great for a quick session'),
  ('24 Hours Access', 500, 1440, 'Best for a full day'),
  ('7 Days Access', 2500, 10080, 'Ultimate weekly bundle');

-- 5. ENABLE SECURITY (Optional)
ALTER TABLE packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE vouchers ENABLE ROW LEVEL SECURITY;

-- 6. PUBLIC READ POLICY
CREATE POLICY "Allow public read access to active packages" 
ON packages FOR SELECT USING (is_active = true);

-- ==========================================
-- RESET COMPLETE
-- ==========================================
