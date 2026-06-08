'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function MyVouchersPage() {
  const [vouchers, setVouchers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const router = useRouter();

  useEffect(() => {
    const checkUserAndFetchVouchers = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }
      setUser(user);

      const { data, error } = await supabase
        .from('vouchers')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) console.error('Error:', error);
      else setVouchers(data || []);
      setLoading(false);
    };

    checkUserAndFetchVouchers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">My WiFi Vouchers</h1>
            <p className="text-gray-500">History of your internet access codes</p>
          </div>
          <Link href="/" className="bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-xl font-bold hover:bg-gray-50 transition flex items-center space-x-2">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Back to Portal</span>
          </Link>
        </div>

        {vouchers.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-gray-300">
            <div className="mx-auto h-16 w-16 bg-blue-50 rounded-full flex items-center justify-center mb-4">
              <svg className="h-8 w-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-800">No vouchers yet</h3>
            <p className="text-gray-500 mt-2 mb-6">Your purchased vouchers will appear here.</p>
            <Link href="/" className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition inline-block">
              Buy a Package
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {vouchers.map((v) => (
              <div key={v.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition group">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Voucher Code</span>
                    <div className="text-2xl font-mono font-black text-blue-600 tracking-wider mt-1">{v.code}</div>
                  </div>
                  <div className={`px-3 py-1 rounded-full text-xs font-bold ${v.is_used ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                    {v.is_used ? 'Used' : 'Active'}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-gray-50">
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Duration</p>
                    <p className="text-sm font-bold text-gray-700">
                      {v.duration_minutes >= 1440 
                        ? `${Math.floor(v.duration_minutes / 1440)} Day(s)` 
                        : `${v.duration_minutes} Mins`}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-gray-400 uppercase">Purchased On</p>
                    <p className="text-sm font-bold text-gray-700">{new Date(v.created_at).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="mt-6 flex space-x-2">
                   <button 
                     onClick={() => {
                       navigator.clipboard.writeText(v.code);
                       alert('Code copied!');
                     }}
                     className="flex-1 bg-gray-50 text-gray-600 py-2 rounded-lg text-xs font-bold hover:bg-gray-100 transition"
                   >
                     Copy Code
                   </button>
                   <Link 
                     href={`/?clientmac=${v.mac_address || ''}`}
                     className="flex-1 bg-blue-50 text-blue-600 py-2 rounded-lg text-xs font-bold hover:bg-blue-100 transition text-center"
                   >
                     Use Now
                   </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
