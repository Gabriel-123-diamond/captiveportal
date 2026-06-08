import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import Sidebar from '@/app/admin/components/Sidebar';

export default async function AdminLayout({ children }) {
  const cookieStore = await cookies();
  const session = cookieStore.get('admin_session');

  // Simple auth check
  if (!session || session.value !== 'authenticated') {
    redirect('/admin/login');
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8 ml-64">
        {children}
      </main>
    </div>
  );
}
