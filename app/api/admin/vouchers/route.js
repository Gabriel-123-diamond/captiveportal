import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { isAdminAuthenticated } from '@/lib/admin-auth';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { data, error } = await supabaseAdmin
      .from('vouchers')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { duration_minutes, price_ngn, custom_code } = body;

    // Generate a random code if a custom one isn't provided
    const voucherCode = custom_code || Math.random().toString(36).substring(2, 11).toUpperCase();

    const { error } = await supabaseAdmin
      .from('vouchers')
      .insert([{
          code: voucherCode,
          mac_address: 'OFFLINE-GENERATED', // Default for manually generated ones
          duration_minutes: parseInt(duration_minutes),
          price_ngn: parseFloat(price_ngn),
          is_used: false
      }]);

    if (error) throw error;
    return NextResponse.json({ success: true, code: voucherCode });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
