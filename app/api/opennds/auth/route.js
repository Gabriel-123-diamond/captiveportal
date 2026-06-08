import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// We use the Service Role Key here because the OpenNDS router script 
// is considered a trusted backend system.
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export async function POST(request) {
  try {
    const { code, mac_address } = await request.json();

    if (!code || !mac_address) {
      return NextResponse.json({ access: 'denied', reason: 'Missing parameters' }, { status: 400 });
    }

    // 1. Find the voucher
    const { data: voucher, error } = await supabaseAdmin
      .from('vouchers')
      .select('*')
      .eq('code', code.toUpperCase())
      .single();

    if (error || !voucher) {
      return NextResponse.json({ access: 'denied', reason: 'Invalid voucher code' }, { status: 401 });
    }

    const now = new Date();

    // 2. Check if voucher is brand new
    if (!voucher.is_used) {
      // Activate it! Set used_at, expires_at, and bind it to this MAC address
      const expiresAt = new Date(now.getTime() + voucher.duration_minutes * 60000);
      
      const { error: updateError } = await supabaseAdmin
        .from('vouchers')
        .update({
          is_used: true,
          mac_address: mac_address,
          used_at: now.toISOString(),
          expires_at: expiresAt.toISOString(),
        })
        .eq('id', voucher.id);

      if (updateError) {
        console.error('Failed to activate voucher:', updateError);
        return NextResponse.json({ access: 'denied', reason: 'Database error' }, { status: 500 });
      }

      // Grant access! Return the duration in seconds for OpenNDS
      return NextResponse.json({ 
        access: 'granted', 
        duration_seconds: voucher.duration_minutes * 60,
        message: 'Voucher activated'
      });
    }

    // 3. If already used, check if it's expired
    const expiresAtDate = new Date(voucher.expires_at);
    if (now > expiresAtDate) {
      return NextResponse.json({ access: 'denied', reason: 'Voucher has expired' }, { status: 401 });
    }

    // 4. Check if the MAC address matches
    // (If you want users to be able to switch devices, you can remove this check, 
    // but usually captive portals lock a voucher to the first device that uses it).
    if (voucher.mac_address !== mac_address) {
       return NextResponse.json({ access: 'denied', reason: 'Voucher bound to another device' }, { status: 401 });
    }

    // 5. Still valid and correct device!
    // Calculate remaining seconds
    const remainingSeconds = Math.floor((expiresAtDate.getTime() - now.getTime()) / 1000);

    return NextResponse.json({ 
      access: 'granted', 
      duration_seconds: remainingSeconds,
      message: 'Voucher resumed'
    });

  } catch (error) {
    console.error('OpenNDS Auth Error:', error);
    return NextResponse.json({ access: 'denied', reason: 'Internal server error' }, { status: 500 });
  }
}
