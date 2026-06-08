import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// We create a privileged client using the SERVICE ROLE KEY
// This is secure because this code ONLY runs on the server.
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export async function POST(request) {
  try {
    const body = await request.json();
    const { reference, macAddress, minutes, userId } = body; 

    if (!reference) {
      return NextResponse.json({ error: 'Missing transaction reference' }, { status: 400 });
    }

    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      console.error('Missing SUPABASE_SERVICE_ROLE_KEY in environment variables');
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    // 1. Verify payment with Paystack
    const verifyResponse = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
    });
    const verifyData = await verifyResponse.json();

    if (!verifyData.status || verifyData.data.status !== 'success') {
      return NextResponse.json({ error: 'Transaction verification failed' }, { status: 400 });
    }

    const priceNgn = verifyData.data.amount / 100;
    const voucherCode = Math.random().toString(36).substring(2, 11).toUpperCase();

    // 2. Save to Supabase using the admin client
    const { error: supabaseError } = await supabaseAdmin
      .from('vouchers')
      .insert([{
          code: voucherCode,
          mac_address: macAddress || 'unknown',
          duration_minutes: parseInt(minutes),
          price_ngn: priceNgn,
          is_used: false,
          user_id: userId || null
      }]);

    if (supabaseError) {
      console.error('Supabase Error:', supabaseError);
      return NextResponse.json({ error: `DB Error: ${supabaseError.message}` }, { status: 500 });
    }

    // 3. Return the code back to the popup page directly!
    return NextResponse.json({ success: true, voucherCode });

  } catch (error) {
    console.error('Verify Route Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}