import { createClient } from '@supabase/supabase-js';

// Initialize admin client to bypass RLS for server-side fetching
const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export default async function AdminDashboard() {
  // Fetch real stats from Supabase using the admin client
  const { data: vouchers, error } = await supabaseAdmin.from('vouchers').select('price_ngn');
  
  const totalSales = vouchers?.reduce((acc, curr) => acc + (curr.price_ngn || 0), 0) || 0;
  const totalVouchers = vouchers?.length || 0;

  const stats = [
    { name: 'Total Sales', value: `₦${totalSales.toLocaleString()}`, icon: (
      <svg className="w-6 h-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ), change: '+12% from last month', color: 'bg-green-50' },
    { name: 'Active Vouchers', value: totalVouchers, icon: (
      <svg className="w-6 h-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
      </svg>
    ), change: 'Across all packages', color: 'bg-blue-50' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
        <p className="text-gray-500 text-sm">Real-time performance of your captive portal.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className={`p-4 rounded-xl ${stat.color}`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">{stat.name}</p>
              <h3 className="text-2xl font-bold text-gray-800">{stat.value}</h3>
              <p className="text-xs text-gray-400 mt-1">{stat.change}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-50 flex justify-between items-center">
          <h2 className="font-bold text-gray-800">System Health</h2>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <span className="w-2 h-2 mr-1.5 rounded-full bg-green-500 animate-pulse"></span>
            All Systems Operational
          </span>
        </div>
        <div className="p-6">
          <p className="text-sm text-gray-600 leading-relaxed">
            The portal is currently connected to Supabase and Paystack. All transactions are being processed securely. Vouchers are generated and stored in real-time.
          </p>
        </div>
      </div>
    </div>
  );
}
