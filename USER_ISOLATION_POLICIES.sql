-- ==========================================
-- ROW LEVEL SECURITY (RLS) - USER ISOLATION
-- ==========================================
-- Run this in your Supabase SQL Editor to guarantee 
-- that users can ONLY see their own data.

-- 1. Enable Row Level Security on the vouchers table
-- (If it's already enabled, this safely does nothing)
ALTER TABLE public.vouchers ENABLE ROW LEVEL SECURITY;

-- 2. Clean up any old public policies on vouchers just to be safe
DROP POLICY IF EXISTS "Allow public read access to active packages" ON public.vouchers; -- (Mistakes happen, let's make sure public can't read vouchers)

-- 3. Create the STRICT Isolation Policy
-- This policy states: "A logged-in user can only SELECT rows where the user_id matches their own auth.uid()"
DROP POLICY IF EXISTS "Users can view their own vouchers" ON public.vouchers;

CREATE POLICY "Users can view their own vouchers" 
ON public.vouchers 
FOR SELECT 
TO authenticated 
USING (auth.uid() = user_id);

-- Note: The admin dashboard connects using the Service Role Key, 
-- which automatically bypasses these rules so you (the admin) can still see everything.
