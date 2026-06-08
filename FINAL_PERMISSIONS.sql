-- ==========================================
-- CAPTIVE PORTAL - FINAL PERMISSIONS SCRIPT
-- ==========================================
-- Instructions: 
-- 1. Copy this entire script.
-- 2. Paste it into your Supabase SQL Editor.
-- 3. Run it to lock down security and fix all dashboard errors.

-- ==========================================
-- 1. PACKAGES TABLE PERMISSIONS
-- ==========================================

-- Allow public visitors (anon) to see the WiFi plans on the splash page
GRANT SELECT ON public.packages TO anon;

-- Allow logged-in users to see the WiFi plans
GRANT SELECT ON public.packages TO authenticated;

-- Allow the Admin Dashboard to Create, Edit, and Delete plans
GRANT ALL ON public.packages TO service_role;


-- ==========================================
-- 2. VOUCHERS TABLE PERMISSIONS
-- ==========================================

-- SECURITY: Ensure public visitors CANNOT see or steal vouchers
REVOKE ALL ON public.vouchers FROM anon;

-- Allow logged-in users to read vouchers (Row Level Security handles showing only theirs)
GRANT SELECT ON public.vouchers TO authenticated;

-- Allow the Admin Dashboard to view all vouchers, create them, and verify them
GRANT ALL ON public.vouchers TO service_role;

-- ==========================================
-- END OF SCRIPT
-- ==========================================
