'use client';
import { useState, useEffect } from 'react';

const CATEGORIES = ['Starter', 'Main', 'Beverage', 'Dessert'];

export default function MenuPage() {
    const [menuItems, setMenuItems] = useState([]);
    const [form, setForm] = useState({ name: '', price: '', category: 'Main' });
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState('');

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(''), 3000);
    };

    const fetchMenu = async () => {
        const res = await fetch('/api/menu');
        const data = await res.json();
        setMenuItems(data);
    };

    useEffect(() => {
        fetchMenu();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const method = editingId ? 'PUT' : 'POST';
        const body = editingId ? { ...form, id: editingId } : form;

        const res = await fetch('/api/menu', {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });

        setLoading(false);

        if (res.ok) {
            showToast(editingId ? '✅ Item updated!' : '✅ Item added!');
            setForm({ name: '', price: '', category: 'Main' });
            setEditingId(null);
            fetchMenu();
        }
    };

    const handleEdit = (item) => {
        setForm({ name: item.name, price: item.price, category: item.category });
        setEditingId(item.id);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        if (!confirm('Delete this item?')) return;
        await fetch('/api/menu', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id }),
        });
        showToast('🗑️ Item deleted.');
        fetchMenu();
    };

    const handleCancel = () => {
        setForm({ name: '', price: '', category: 'Main' });
        setEditingId(null);
    };

    const categoryColor = {
        Starter: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
        Main: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
        Beverage: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
        Dessert: 'bg-pink-500/10 text-pink-400 border-pink-500/20',
    };

    return (
        <div className="space-y-8">
            {toast && (
                <div className="fixed top-6 right-6 z-50 bg-gray-800 border border-white/10 text-white px-5 py-3 rounded-xl shadow-xl text-sm font-medium">
                    {toast}
                </div>
            )}

            <div>
                <h1 className="text-2xl font-bold text-white">Menu Management</h1>
                <p className="text-gray-500 text-sm mt-1">Add, edit, or remove dishes from your menu</p>
            </div>

            {/* Form */}
            <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
                <h2 className="text-base font-semibold text-white mb-4">
                    {editingId ? '✏️ Edit Dish' : '➕ Add New Dish'}
                </h2>
                <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                    <div>
                        <label className="block text-xs text-gray-400 mb-1.5">Dish Name</label>
                        <input
                            id="dish-name"
                            type="text"
                            value={form.name}
                            onChange={(e) => setForm({ ...form, name: e.target.value })}
                            placeholder="e.g. Paneer Tikka"
                            required
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-orange-500 transition-colors text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-gray-400 mb-1.5">Price (₹)</label>
                        <input
                            id="dish-price"
                            type="number"
                            value={form.price}
                            onChange={(e) => setForm({ ...form, price: e.target.value })}
                            placeholder="e.g. 250"
                            required
                            min="0"
                            step="0.01"
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-600 focus:outline-none focus:border-orange-500 transition-colors text-sm"
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-gray-400 mb-1.5">Category</label>
                        <select
                            id="dish-category"
                            value={form.category}
                            onChange={(e) => setForm({ ...form, category: e.target.value })}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-orange-500 transition-colors text-sm"
                        >
                            {CATEGORIES.map((c) => (
                                <option key={c} value={c} className="bg-gray-800">
                                    {c}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="sm:col-span-3 flex gap-3">
                        <button
                            id="save-dish-btn"
                            type="submit"
                            disabled={loading}
                            className="bg-orange-500 hover:bg-orange-400 disabled:opacity-50 text-white font-semibold px-6 py-2.5 rounded-xl transition-all text-sm"
                        >
                            {loading ? 'Saving...' : editingId ? 'Update Dish' : 'Add Dish'}
                        </button>
                        {editingId && (
                            <button
                                type="button"
                                onClick={handleCancel}
                                className="bg-white/5 hover:bg-white/10 text-gray-400 font-semibold px-6 py-2.5 rounded-xl transition-all text-sm"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            {/* Table */}
            <div className="bg-gray-900 border border-white/5 rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-white/5">
                    <h2 className="text-base font-semibold text-white">
                        Menu Items <span className="text-gray-600 font-normal">({menuItems.length})</span>
                    </h2>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-gray-500 text-xs uppercase">
                                <th className="px-6 py-3 text-left">Dish Name</th>
                                <th className="px-6 py-3 text-left">Category</th>
                                <th className="px-6 py-3 text-left">Price</th>
                                <th className="px-6 py-3 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {menuItems.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-8 text-center text-gray-600">
                                        No menu items yet. Add one above!
                                    </td>
                                </tr>
                            )}
                            {menuItems.map((item) => (
                                <tr key={item.id} className="hover:bg-white/2 transition-colors">
                                    <td className="px-6 py-4 text-white font-medium">{item.name}</td>
                                    <td className="px-6 py-4">
                                        <span
                                            className={`px-2.5 py-1 rounded-full text-xs font-medium border ${categoryColor[item.category] || 'bg-gray-500/10 text-gray-400 border-gray-500/20'
                                                }`}
                                        >
                                            {item.category}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-green-400 font-semibold">₹{item.price}</td>
                                    <td className="px-6 py-4 text-right space-x-2">
                                        <button
                                            onClick={() => handleEdit(item)}
                                            className="px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 rounded-lg text-xs transition-all"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDelete(item.id)}
                                            className="px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-xs transition-all"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
