import { createClient } from '@supabase/supabase-js';
import ClientVouchersPage from './ClientVouchersPage';

// Initialize admin client to bypass RLS for server-side fetching
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export const dynamic = 'force-dynamic';

export default async function VouchersPage() {
  const { data: initialVouchers, error } = await supabaseAdmin
    .from('vouchers')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching vouchers on server:', error.message);
  }

  return <ClientVouchersPage initialVouchers={initialVouchers || []} />;
}
