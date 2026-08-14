'use client';

import { useState, useEffect } from 'react';
import StatCard from '@/components/StatCard';
import QuickActions from '@/components/QuickActions';
import MoodChart from '@/components/MoodChart';
import { getFinanceSummary, getTaskSummary, getMoodData, getLatestMood, getJournalStreak, getItems, STORAGE_KEYS } from '@/lib/storage';
import { MOOD_EMOJI } from '@/lib/constants';

// =============================================================
// Dashboard — Overview of all modules with stats & quick actions
// =============================================================

export default function DashboardPage() {
  const [finance, setFinance] = useState({ income: 0, expense: 0, balance: 0 });
  const [taskSummary, setTaskSummary] = useState({ pending: 0, todayTasks: 0, overdue: 0 });
  const [latestMood, setLatestMood] = useState('Belum ada');
  const [streak, setStreak] = useState(0);
  const [moodData, setMoodData] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [recentTasks, setRecentTasks] = useState([]);

  useEffect(() => {
    // Load all data from localStorage
    setFinance(getFinanceSummary());
    setTaskSummary(getTaskSummary());
    setLatestMood(getLatestMood());
    setStreak(getJournalStreak());
    setMoodData(getMoodData(7));
    setRecentTransactions(getItems(STORAGE_KEYS.FINANCES).slice(0, 3));
    setRecentTasks(getItems(STORAGE_KEYS.TASKS).filter(t => t.status !== 'done').slice(0, 3));
  }, []);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-violet-400 bg-clip-text text-transparent">
          Dashboard
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Selamat datang kembali! Berikut ringkasan aktivitasmu hari ini.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon="💰"
          label="Saldo Bulan Ini"
          value={formatCurrency(finance.balance)}
          subtext={`${finance.totalTransactions || 0} transaksi`}
          color="green"
        />
        <StatCard
          icon="📋"
          label="Tugas Pending"
          value={taskSummary.pending}
          subtext={taskSummary.overdue > 0 ? `⚠️ ${taskSummary.overdue} terlambat` : 'Semua on track'}
          color={taskSummary.overdue > 0 ? 'rose' : 'blue'}
        />
        <StatCard
          icon={MOOD_EMOJI[latestMood] || '😐'}
          label="Mood Terakhir"
          value={latestMood}
          subtext="Jurnal mental"
          color="purple"
        />
        <StatCard
          icon="🔥"
          label="Streak Jurnal"
          value={`${streak} hari`}
          subtext={streak > 0 ? 'Terus menulis!' : 'Mulai hari ini'}
          color="amber"
        />
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-sm font-medium text-slate-400 mb-3">⚡ Aksi Cepat</h2>
        <QuickActions />
      </div>

      {/* Two-column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Mood Chart */}
        <MoodChart moodData={moodData} />

        {/* Recent Activity */}
        <div className="bg-[#0a0a2a]/50 rounded-2xl border border-purple-500/20 p-5">
          <h3 className="text-sm font-medium text-slate-300 mb-4">📌 Tugas Mendatang</h3>
          {recentTasks.length > 0 ? (
            <div className="space-y-2">
              {recentTasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between p-3 rounded-xl bg-[#0d0d2b]/50 border border-purple-500/10">
                  <div className="min-w-0">
                    <p className="text-sm text-slate-300 truncate">{task.name}</p>
                    <p className="text-[11px] text-slate-600">
                      {task.deadline ? new Date(task.deadline + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Tanpa deadline'}
                    </p>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full shrink-0 ml-2
                    ${task.priority === 'high' ? 'bg-red-500/20 text-red-400' 
                      : task.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' 
                      : 'bg-green-500/20 text-green-400'}`}>
                    {task.priority === 'high' ? 'Tinggi' : task.priority === 'medium' ? 'Sedang' : 'Rendah'}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-600 text-sm text-center py-6">Belum ada tugas aktif.</p>
          )}

          {/* Recent Transactions */}
          <h3 className="text-sm font-medium text-slate-300 mb-3 mt-6">💸 Transaksi Terakhir</h3>
          {recentTransactions.length > 0 ? (
            <div className="space-y-2">
              {recentTransactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between p-3 rounded-xl bg-[#0d0d2b]/50 border border-purple-500/10">
                  <div>
                    <p className="text-sm text-slate-300">{tx.note || tx.category}</p>
                    <p className="text-[11px] text-slate-600">{tx.category}</p>
                  </div>
                  <span className={`text-sm font-semibold ${tx.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-slate-600 text-sm text-center py-4">Belum ada transaksi.</p>
          )}
        </div>
      </div>
    </div>
  );
}
