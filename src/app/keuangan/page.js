'use client';

import { useState, useEffect } from 'react';
import ChatBox from '@/components/ChatBox';
import TransactionList from '@/components/TransactionList';
import { getItems, addItem, deleteItem, getFinanceSummary, STORAGE_KEYS } from '@/lib/storage';
import { SYSTEM_PROMPTS, FINANCE_CATEGORIES } from '@/lib/constants';

// =============================================================
// Keuangan Page — Financial tracking + AI advisor
// =============================================================

export default function KeuanganPage() {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({ income: 0, expense: 0, balance: 0 });
  const [form, setForm] = useState({ type: 'expense', amount: '', category: 'Makanan', note: '' });
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setTransactions(getItems(STORAGE_KEYS.FINANCES));
    setSummary(getFinanceSummary());
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.amount || Number(form.amount) <= 0) return;

    addItem(STORAGE_KEYS.FINANCES, {
      type: form.type,
      amount: Number(form.amount),
      category: form.category,
      note: form.note,
    });

    setForm({ type: 'expense', amount: '', category: 'Makanan', note: '' });
    setShowForm(false);
    loadData();
  };

  const handleDelete = (id) => {
    deleteItem(STORAGE_KEYS.FINANCES, id);
    loadData();
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  };

  // Build context for AI
  const buildContext = () => {
    const recent = transactions.slice(0, 15);
    const lines = recent.map(
      (t) => `${t.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}: ${t.category} - Rp${t.amount} ${t.note ? `(${t.note})` : ''}`
    );
    return `Saldo bulan ini: ${formatCurrency(summary.balance)}\nTotal pemasukan: ${formatCurrency(summary.income)}\nTotal pengeluaran: ${formatCurrency(summary.expense)}\n\nTransaksi terakhir:\n${lines.join('\n')}`;
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">
            💰 Keuangan
          </h1>
          <p className="text-slate-500 text-sm mt-1">Catat dan kelola uang sakumu</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-blue-600 text-white text-sm font-medium rounded-xl
            hover:from-emerald-500 hover:to-blue-500 transition-all shadow-lg shadow-emerald-500/20 active:scale-95"
        >
          {showForm ? '✕ Tutup' : '+ Tambah Transaksi'}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 text-center">
          <p className="text-[11px] text-slate-500 uppercase">Pemasukan</p>
          <p className="text-lg font-bold text-emerald-400 mt-1">{formatCurrency(summary.income)}</p>
        </div>
        <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 text-center">
          <p className="text-[11px] text-slate-500 uppercase">Pengeluaran</p>
          <p className="text-lg font-bold text-red-400 mt-1">{formatCurrency(summary.expense)}</p>
        </div>
        <div className={`${summary.balance >= 0 ? 'bg-blue-500/10 border-blue-500/20' : 'bg-red-500/10 border-red-500/20'} border rounded-2xl p-4 text-center`}>
          <p className="text-[11px] text-slate-500 uppercase">Saldo</p>
          <p className={`text-lg font-bold mt-1 ${summary.balance >= 0 ? 'text-blue-400' : 'text-red-400'}`}>{formatCurrency(summary.balance)}</p>
        </div>
      </div>

      {/* Add Transaction Form */}
      {showForm && (
        <form onSubmit={handleAdd} className="bg-[#0a0a2a]/50 rounded-2xl border border-purple-500/20 p-5 animate-slideUp space-y-4">
          <h3 className="text-sm font-medium text-slate-300">Tambah Transaksi</h3>
          
          {/* Type Toggle */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setForm({ ...form, type: 'expense', category: 'Makanan' })}
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all
                ${form.type === 'expense' ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-[#1a1a3e] text-slate-500 border border-transparent'}`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => setForm({ ...form, type: 'income', category: 'Uang Saku' })}
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all
                ${form.type === 'income' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-[#1a1a3e] text-slate-500 border border-transparent'}`}
            >
              Pemasukan
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Jumlah (Rp)</label>
              <input
                type="number"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                placeholder="15000"
                min="1"
                required
                className="w-full bg-[#1a1a3e] text-white text-sm px-4 py-3 rounded-xl border border-purple-500/20 
                  focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Kategori</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full bg-[#1a1a3e] text-white text-sm px-4 py-3 rounded-xl border border-purple-500/20 
                  focus:outline-none focus:border-purple-500/50"
              >
                {FINANCE_CATEGORIES[form.type].map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-500 mb-1 block">Catatan (opsional)</label>
            <input
              type="text"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              placeholder="Bakso depan kampus"
              className="w-full bg-[#1a1a3e] text-white text-sm px-4 py-3 rounded-xl border border-purple-500/20 
                focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-emerald-600 to-blue-600 text-white text-sm font-medium rounded-xl
              hover:from-emerald-500 hover:to-blue-500 transition-all active:scale-[0.98]"
          >
            Simpan Transaksi
          </button>
        </form>
      )}

      {/* Two-column: Transactions + AI Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#0a0a2a]/50 rounded-2xl border border-purple-500/20 p-5">
          <h3 className="text-sm font-medium text-slate-300 mb-4">📋 Riwayat Transaksi</h3>
          <TransactionList transactions={transactions} onDelete={handleDelete} />
        </div>

        <ChatBox
          systemPrompt={SYSTEM_PROMPTS.keuangan}
          contextData={buildContext()}
          placeholder="Tanya AI soal keuanganmu... (misal: 'Aku boros ga bulan ini?')"
          moduleKey="keuangan"
        />
      </div>
    </div>
  );
}
