'use client';
import { useSearchParams } from 'next/navigation';
import { useState, Suspense } from 'react';

function SuccessContent() {
  const searchParams = useSearchParams();
  const voucherCode = searchParams.get('code') || 'ERROR-NO-CODE';
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(voucherCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000); // Reset message after 3 seconds
  };

  return (
    <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 border border-gray-100 text-center">
        
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-6">
          <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Payment Successful!</h1>
        <p className="text-gray-500 text-sm mt-2">Your high-speed internet voucher code is generated below.</p>

        <div className="bg-gray-50 border border-dashed border-gray-300 rounded-xl p-6 my-6 relative group">
          <span className="text-xs font-semibold text-gray-400 tracking-wider uppercase block mb-1">
            WiFi Voucher Code
          </span>
          <div className="text-3xl font-mono font-bold text-blue-600 tracking-widest selection:bg-blue-100">
            {voucherCode}
          </div>
          
          <button 
            onClick={copyToClipboard}
            className="mt-3 text-xs font-medium text-blue-500 hover:text-blue-700 underline focus:outline-none"
          >
            {copied ? '✅ Code Copied!' : '📋 Copy Code'}
          </button>
        </div>

        <div className="text-left bg-blue-50/50 rounded-xl p-4 border border-blue-100 text-sm text-gray-600 space-y-2">
          <p className="font-semibold text-blue-800">How to activate:</p>
          <ol className="list-decimal list-inside space-y-1 text-xs">
            <li>Copy your unique 9-digit voucher code above.</li>
            <li>Return to your device&apos;s network login screen (or open <code className="bg-gray-100 px-1 rounded text-red-600">192.168.10.1</code>).</li>
            <li>Paste your code into the voucher box and click <strong>Connect</strong>.</li>
          </ol>
        </div>

        <p className="text-xs text-gray-400 mt-6">
          Keep this code safe. If your device disconnects, use this exact code to log back in.
        </p>

      </div>
    </main>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </main>
    }>
      <SuccessContent />
    </Suspense>
  );
}
