'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import UserProfileHeader from './components/UserProfileHeader';
import SuccessView from './components/SuccessView';

function SplashContent() {
  const searchParams = useSearchParams();
  const [macAddress, setMacAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [voucher, setVoucher] = useState(null); 
  const [copied, setCopied] = useState(false);
  const [packages, setPackages] = useState([]);
  const [fetchingPackages, setFetchingPackages] = useState(true);
  const [inputVoucher, setInputVoucher] = useState('');
  const [connecting, setConnecting] = useState(false);
  const [user, setUser] = useState(null);

  // 1. Manually inject Paystack Script inside a hidden form
  useEffect(() => {
    if (typeof window !== 'undefined' && !document.getElementById('paystack-form-container')) {
      const form = document.createElement('form');
      form.id = 'paystack-form-container';
      form.style.display = 'none';
      const script = document.createElement('script');
      script.src = "https://js.paystack.co/v1/inline.js";
      script.async = true;
      form.appendChild(script);
      document.body.appendChild(form);
    }
  }, []);

  const fetchPackages = async () => {
    try {
      setFetchingPackages(true);
      const { data, error } = await supabase
        .from('packages')
        .select('*')
        .eq('is_active', true)
        .order('price_ngn', { ascending: true });

      if (error) {
        console.error('Supabase error fetching packages:', error.message);
        throw error;
      }
      setPackages(data || []);
    } catch (error) {
      console.error('Catch error fetching packages:', error);
    } finally {
      setFetchingPackages(false);
    }
  };

  useEffect(() => {
    // Auth Check
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    checkUser();

    // MAC Detection
    let mac = searchParams.get('clientmac');
    if (!mac && typeof window !== 'undefined') {
      const path = window.location.pathname;
      if (path.includes('clientmac=')) {
        mac = path.split('clientmac=')[1];
      }
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMacAddress(mac || '');
    fetchPackages();
  }, [searchParams]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    window.location.reload();
  };

  const handleConnect = async (codeToUse = null) => {
    const code = codeToUse || inputVoucher;
    if (!code || code.length < 5) {
      alert('Please enter a valid voucher code.');
      return;
    }

    setConnecting(true);
    try {
      const { data, error } = await supabase
        .from('vouchers')
        .select('*')
        .eq('code', code.toUpperCase())
        .single();

      if (error || !data) {
        alert('Invalid voucher code.');
        setConnecting(false);
        return;
      }

      // If user is logged in, they can reconnect with their own voucher even if MAC changed (within limit)
      if (data.is_used && data.mac_address !== macAddress && data.user_id !== user?.id) {
        alert('This voucher is already in use by another account/device.');
        setConnecting(false);
        return;
      }

      const gw_address = searchParams.get('gw_address') || '192.168.1.1';
      const gw_port = searchParams.get('gw_port') || '2050';
      alert(`Connecting to ${macAddress}... Redirecting to router.`);
      window.location.href = `http://${gw_address}:${gw_port}/opennds_auth/?tok=${code}&redir=http://google.com`;
    } catch (err) {
      console.error('Connection Error:', err);
    } finally {
      setConnecting(false);
    }
  };

  const handlePayment = (pkg) => {
    setLoading(true);
    if (typeof window === 'undefined' || !window.PaystackPop) {
      alert("Payment gateway loading...");
      setLoading(false);
      return;
    }

    const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY;
    const cleanMac = macAddress ? macAddress.replace(/:/g, '') : 'unknown';
    const email = user?.email || `user-${cleanMac}@example.com`;

    try {
      const handler = window.PaystackPop.setup({
        key: publicKey,
        email: email,
        amount: pkg.price_ngn * 100,
        currency: 'NGN',
        callback: function(response) {
          const verifyPayment = async () => {
            try {
              const res = await fetch('/api/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  reference: response.reference,
                  macAddress: macAddress,
                  minutes: pkg.duration_minutes,
                  userId: user?.id // Pass user ID to link voucher
                })
              });
              const data = await res.json();
              if (data.voucherCode) setVoucher(data.voucherCode);
            } catch (error) {
              alert('Verification error.');
            }
            setLoading(false);
          };
          verifyPayment();
        },
        onClose: () => setLoading(false)
      });
      handler.openIframe();
    } catch (error) {
      console.error("Paystack Error:", error);
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(voucher);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  if (voucher) {
    return (
      <SuccessView 
        voucher={voucher} 
        copied={copied} 
        onCopy={copyToClipboard} 
        onConnect={handleConnect} 
        connecting={connecting} 
      />
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-6 border border-gray-100 overflow-hidden">
        {/* --- USER PROFILE HEADER --- */}
        <div className="bg-gray-50 -mx-6 -mt-6 p-6 mb-6 border-b border-gray-100">
          <UserProfileHeader user={user} onLogout={handleLogout} />
        </div>

        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-blue-600 tracking-tight">Internet Portal</h1>
          <p className="text-gray-500 text-sm mt-1">Select a package or enter your voucher</p>
          {macAddress && <span className="inline-block bg-gray-100 text-gray-600 text-xs font-mono px-2 py-1 rounded mt-2">MAC: {macAddress}</span>}
        </div>

        {/* --- VOUCHER REDEMPTION SECTION --- */}
        <div className="mb-8 p-4 bg-blue-50 rounded-2xl border border-blue-100">
          <label className="block text-xs font-bold text-blue-800 uppercase tracking-wider mb-2">Already have a voucher?</label>
          <div className="flex space-x-2">
            <input
              type="text"
              value={inputVoucher}
              onChange={(e) => setInputVoucher(e.target.value.toUpperCase())}
              placeholder="ENTER CODE"
              className="flex-1 bg-white border border-blue-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400"
            />
            <button
              onClick={() => handleConnect()}
              disabled={connecting || !inputVoucher}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold px-4 py-2 rounded-lg transition disabled:opacity-50"
            >
              {connecting ? '...' : 'Connect'}
            </button>
          </div>
        </div>

        <div className="relative mb-6">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200"></div></div>
          <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-2 text-gray-400 font-medium">Or Buy a New Package</span></div>
        </div>

        <div className="space-y-4">
          {fetchingPackages ? (
            <div className="text-center py-10">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-500 text-xs mt-2">Loading plans...</p>
            </div>
          ) : packages.length === 0 ? (
            <p className="text-center text-gray-500 text-sm py-10">No active plans available.</p>
          ) : (
            packages.map((pkg) => (
              <div key={pkg.id} className="border border-gray-200 rounded-xl p-4 flex justify-between items-center hover:border-blue-400 transition">
                <div>
                  <h3 className="font-semibold text-gray-800">{pkg.name}</h3>
                  <p className="text-xs text-gray-500">{pkg.description}</p>
                </div>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => handlePayment(pkg)}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm px-4 py-2 rounded-lg transition disabled:opacity-50"
                >
                  {loading ? '...' : `₦${pkg.price_ngn}`}
                </button>
              </div>
            ))
          )}
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100 flex justify-center">
          <Link href="/admin" className="flex items-center space-x-2 text-gray-400 hover:text-blue-600 transition text-xs font-medium uppercase tracking-wider">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>Admin Dashboard</span>
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function SplashPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </main>
    }>
      <SplashContent />
    </Suspense>
  );
}
