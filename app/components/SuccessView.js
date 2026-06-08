'use client';
import Link from 'next/link';

export default function SuccessView({ voucher, copied, onCopy, onConnect, connecting }) {
  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-gray-100 text-center">
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-6">
          <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-800">Payment Successful!</h1>
        <p className="text-gray-500 text-sm mt-2">Your WiFi voucher code is ready.</p>

        <div className="bg-gray-50 border border-dashed border-gray-300 rounded-xl p-6 my-6 relative">
          <div className="text-3xl font-mono font-bold text-blue-600 tracking-widest">{voucher}</div>
          <button onClick={onCopy} className="mt-3 text-xs font-medium text-blue-500 hover:text-blue-700 underline">
            {copied ? '✅ Code Copied!' : '📋 Copy Code'}
          </button>
        </div>

        <button
          onClick={() => onConnect(voucher)}
          disabled={connecting}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition shadow-lg shadow-blue-900/20 mb-6 disabled:opacity-50"
        >
          {connecting ? 'Connecting...' : 'Connect Now'}
        </button>

        <div className="text-left bg-blue-50/50 rounded-xl p-4 border border-blue-100 text-sm text-gray-600 space-y-2">
          <p className="font-semibold text-blue-800">Next Steps:</p>
          <ol className="list-decimal list-inside space-y-1 text-xs">
            <li>Click <strong>Connect Now</strong> to authenticate automatically.</li>
            <li>If it fails, copy the code and paste it manually on the login page.</li>
          </ol>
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
