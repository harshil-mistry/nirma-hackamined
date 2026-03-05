'use client';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    LineChart,
    Line,
    Legend,
} from 'recharts';

function StatCard({ label, value, icon, color }) {
    return (
        <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-3">
                <span className="text-gray-400 text-sm">{label}</span>
                <span className="text-2xl">{icon}</span>
            </div>
            <div className={`text-3xl font-black ${color}`}>{value}</div>
        </div>
    );
}

export default function DashboardClient({ chartData, totalRevenue, totalOrders }) {
    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-white">Dashboard</h1>
                <p className="text-gray-500 text-sm mt-1">Overview of your restaurant performance</p>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <StatCard
                    label="Total Revenue"
                    value={`₹${totalRevenue.toLocaleString('en-IN')}`}
                    icon="💰"
                    color="text-green-400"
                />
                <StatCard
                    label="Total Orders"
                    value={totalOrders}
                    icon="📦"
                    color="text-orange-400"
                />
                <StatCard
                    label="Avg Order Value"
                    value={`₹${totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0}`}
                    icon="📈"
                    color="text-blue-400"
                />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
                    <h2 className="text-base font-semibold text-white mb-4">Orders – Last 7 Days</h2>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={chartData} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                            <XAxis dataKey="day" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                            <Tooltip
                                contentStyle={{ background: '#111827', border: '1px solid #ffffff10', borderRadius: '12px', color: '#fff' }}
                            />
                            <Bar dataKey="orders" fill="#f97316" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
                    <h2 className="text-base font-semibold text-white mb-4">Revenue – Last 7 Days</h2>
                    <ResponsiveContainer width="100%" height={220}>
                        <LineChart data={chartData} margin={{ top: 4, right: 4, left: -10, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" />
                            <XAxis dataKey="day" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} />
                            <Tooltip
                                contentStyle={{ background: '#111827', border: '1px solid #ffffff10', borderRadius: '12px', color: '#fff' }}
                                formatter={(v) => [`₹${v}`, 'Revenue']}
                            />
                            <Line type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={2.5} dot={{ fill: '#f97316', r: 4 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
