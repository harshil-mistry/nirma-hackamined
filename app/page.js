import Link from 'next/link';

export default function Home() {
    return (
        <main className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-orange-950 flex flex-col items-center justify-center px-4">
            <div className="text-center max-w-2xl">
                <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/30 rounded-full px-4 py-1.5 mb-6">
                    <span className="w-2 h-2 bg-orange-400 rounded-full animate-pulse"></span>
                    <span className="text-orange-400 text-sm font-medium">AI-Powered Ordering Live</span>
                </div>
                <h1 className="text-6xl font-black text-white mb-4 leading-tight">
                    Voice<span className="text-orange-400">Eats</span>
                </h1>
                <p className="text-gray-400 text-xl mb-10 leading-relaxed">
                    Order your food with just your voice. Speak naturally, we handle the rest.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Link
                        href="/order"
                        className="bg-orange-500 hover:bg-orange-400 text-white font-bold px-8 py-4 rounded-2xl transition-all duration-200 text-lg shadow-lg shadow-orange-500/25 hover:shadow-orange-500/50 hover:-translate-y-0.5"
                    >
                        🎤 Start Voice Order
                    </Link>
                    <Link
                        href="/login"
                        className="bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold px-8 py-4 rounded-2xl transition-all duration-200 text-lg"
                    >
                        Admin Dashboard →
                    </Link>
                </div>
            </div>
        </main>
    );
}
