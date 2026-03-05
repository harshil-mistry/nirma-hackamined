import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import LogoutButton from '@/components/LogoutButton';

export default async function AdminLayout({ children }) {
    const cookieStore = await cookies();
    const auth = cookieStore.get('auth');
    if (!auth || auth.value !== 'authenticated') {
        redirect('/login');
    }

    return (
        <div className="min-h-screen bg-gray-950 flex">
            {/* Sidebar */}
            <aside className="w-64 bg-gray-900 border-r border-white/5 flex flex-col">
                <div className="p-6 border-b border-white/5">
                    <h1 className="text-xl font-black text-white">
                        Voice<span className="text-orange-400">Eats</span>
                    </h1>
                    <p className="text-xs text-gray-500 mt-0.5">Admin Panel</p>
                </div>

                <nav className="flex-1 p-4 space-y-1">
                    <Link
                        href="/admin/dashboard"
                        className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all text-sm font-medium"
                    >
                        📊 Dashboard
                    </Link>
                    <Link
                        href="/admin/menu"
                        className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all text-sm font-medium"
                    >
                        🍽️ Menu Management
                    </Link>
                    <Link
                        href="/order"
                        target="_blank"
                        className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all text-sm font-medium"
                    >
                        🎤 Order Interface ↗
                    </Link>
                </nav>

                <div className="p-4 border-t border-white/5">
                    <LogoutButton />
                </div>
            </aside>

            {/* Main content */}
            <main className="flex-1 p-8 overflow-y-auto">
                {children}
            </main>
        </div>
    );
}
