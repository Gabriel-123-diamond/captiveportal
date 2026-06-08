'use client';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function ClientVouchersPage({ initialVouchers }) {
  const [vouchers, setVouchers] = useState(initialVouchers || []);
  const [loading, setLoading] = useState(false);
  const [packages, setPackages] = useState([]);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPkg, setSelectedPkg] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [generating, setGenerating] = useState(false);

  const fetchVouchers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/vouchers');
      if (res.ok) {
        const data = await res.json();
        setVouchers(data);
      }
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const fetchPackages = async () => {
    const { data } = await supabase.from('packages').select('*').eq('is_active', true);
    setPackages(data || []);
    if (data && data.length > 0) setSelectedPkg(data[0].id);
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchPackages();
    if (vouchers.length === 0) {
      fetchVouchers();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);
    
    const pkg = packages.find(p => p.id === selectedPkg);
    if (!pkg) return;

    try {
      const res = await fetch('/api/admin/vouchers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          duration_minutes: pkg.duration_minutes,
          price_ngn: pkg.price_ngn,
          custom_code: customCode.trim() || undefined
        })
      });
      
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      
      alert(`Voucher generated successfully! Code: ${data.code}`);
      setIsModalOpen(false);
      setCustomCode('');
      fetchVouchers(); // Refresh the list
    } catch (err) {
      alert('Error generating voucher: ' + err.message);
    }
    setGenerating(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Voucher Management</h1>
          <p className="text-gray-500 text-sm">View and track all generated internet access codes.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-medium transition shadow-lg shadow-blue-900/10 flex items-center space-x-2"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          <span>Generate Voucher</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Code</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">MAC Address</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Duration</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Price</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? (
                <tr><td colSpan="6" className="px-6 py-10 text-center text-gray-500">Loading...</td></tr>
              ) : vouchers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-10 text-center text-gray-500 text-sm">
                    No vouchers found in the database.
                  </td>
                </tr>
              ) : (
                vouchers.map((v) => (
                  <tr key={v.id} className="hover:bg-gray-50/50 transition">
                    <td className="px-6 py-4">
                      <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded text-sm">
                        {v.code}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600 font-mono">
                      {v.mac_address}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {v.duration_minutes >= 1440 
                        ? `${Math.floor(v.duration_minutes / 1440)} Day(s)` 
                        : `${v.duration_minutes} Mins`}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-800">
                      ₦{v.price_ngn?.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      {v.is_used ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          Used
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-400">
                      {new Date(v.created_at).toLocaleDateString()} {new Date(v.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* GENERATE VOUCHER MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-800">Generate Voucher Offline</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <form onSubmit={handleGenerate} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Select Package</label>
                <select 
                  value={selectedPkg} 
                  onChange={(e) => setSelectedPkg(e.target.value)} 
                  className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  {packages.map(pkg => (
                    <option key={pkg.id} value={pkg.id}>
                      {pkg.name} - ₦{pkg.price_ngn}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Custom Code (Optional)</label>
                <input 
                  type="text" 
                  value={customCode} 
                  onChange={(e) => setCustomCode(e.target.value.toUpperCase())} 
                  className="w-full border border-gray-200 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none placeholder-gray-400 font-mono text-sm" 
                  placeholder="e.g. VIP-ACCESS" 
                />
                <p className="text-xs text-gray-400 mt-1">Leave blank to auto-generate a secure random code.</p>
              </div>

              <button type="submit" disabled={generating} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition mt-4 disabled:opacity-50">
                {generating ? 'Generating...' : 'Create Voucher Now'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
