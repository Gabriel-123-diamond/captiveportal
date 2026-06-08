-- ==========================================
-- UPDATE DATABASE FOR USER AUTHENTICATION
-- ==========================================
-- Run this in your Supabase SQL Editor

-- 1. Add user_id to vouchers table
ALTER TABLE vouchers 
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id);

-- 2. Create Policy so users can only see their own vouchers
CREATE POLICY "Users can view their own vouchers" 
ON vouchers FOR SELECT 
USING (auth.uid() = user_id);

-- Note: Inserting new vouchers is still handled securely by the backend API using the Service Role Key.
