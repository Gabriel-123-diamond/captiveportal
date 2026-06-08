'use client';
import Link from 'next/link';

export default function UserProfileHeader({ user, onLogout }) {
  if (user) {
    return (
      <div className="flex justify-between items-center">
        <div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Logged in as</p>
          <p className="text-sm font-bold text-blue-600 truncate max-w-[150px]">{user.email}</p>
        </div>
        <div className="flex items-center space-x-3">
          <Link href="/my-vouchers" className="bg-white border border-gray-200 text-gray-600 px-3 py-1.5 rounded-lg text-xs font-bold hover:border-blue-300 transition">
            History
          </Link>
          <button onClick={onLogout} className="text-red-500 hover:text-red-700 transition" aria-label="Logout">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-between items-center">
      <div className="flex flex-col">
        <p className="text-sm font-bold text-gray-700">Account Access</p>
        <p className="text-xs text-gray-400">Save vouchers to your email</p>
      </div>
      <div className="flex space-x-2">
        <Link href="/login" className="text-blue-600 text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-blue-50 transition border border-transparent">
          Login
        </Link>
        <Link href="/signup" className="bg-blue-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-blue-700 transition shadow-lg shadow-blue-900/20">
          Join
        </Link>
      </div>
    </div>
  );
}
