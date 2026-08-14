'use client';

import { useState, useEffect } from 'react';
import ChatBox from '@/components/ChatBox';
import TaskList from '@/components/TaskList';
import { getItems, addItem, deleteItem, updateItem, getTaskSummary, STORAGE_KEYS } from '@/lib/storage';
import { SYSTEM_PROMPTS, TASK_PRIORITIES } from '@/lib/constants';

// =============================================================
// Waktu Page — Schedule management + AI Planner
// =============================================================

export default function WaktuPage() {
  const [tasks, setTasks] = useState([]);
  const [summary, setSummary] = useState({ pending: 0, todayTasks: 0, overdue: 0 });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', deadline: '', priority: 'medium' });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setTasks(getItems(STORAGE_KEYS.TASKS));
    setSummary(getTaskSummary());
  };

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    addItem(STORAGE_KEYS.TASKS, {
      name: form.name.trim(),
      deadline: form.deadline,
      priority: form.priority,
      status: 'pending',
    });

    setForm({ name: '', deadline: '', priority: 'medium' });
    setShowForm(false);
    loadData();
  };

  const handleToggleStatus = (id, newStatus) => {
    updateItem(STORAGE_KEYS.TASKS, id, { status: newStatus });
    loadData();
  };

  const handleDelete = (id) => {
    deleteItem(STORAGE_KEYS.TASKS, id);
    loadData();
  };

  // Build context for AI
  const buildContext = () => {
    const activeTasks = tasks.filter((t) => t.status !== 'done').slice(0, 15);
    const lines = activeTasks.map(
      (t) => `- ${t.name} (Deadline: ${t.deadline || 'Tidak ada'}, Prioritas: ${t.priority})`
    );
    return `Tugas pending: ${summary.pending}\nTugas hari ini: ${summary.todayTasks}\nTugas terlambat: ${summary.overdue}\n\nDaftar Tugas Aktif:\n${lines.join('\n')}`;
  };

  // Sort tasks: pending first, then by priority, then done
  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.status === 'done' && b.status !== 'done') return 1;
    if (a.status !== 'done' && b.status === 'done') return -1;
    if (a.priority === 'high' && b.priority !== 'high') return -1;
    if (a.priority !== 'high' && b.priority === 'high') return 1;
    return 0;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            ⏰ Waktu & Jadwal
          </h1>
          <p className="text-slate-500 text-sm mt-1">Kelola tugas dan atur prioritas dengan AI</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium rounded-xl
            hover:from-blue-500 hover:to-indigo-500 transition-all shadow-lg shadow-blue-500/20 active:scale-95"
        >
          {showForm ? '✕ Tutup' : '+ Tambah Tugas'}
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-slate-500/10 border border-slate-500/20 rounded-2xl p-4 text-center">
          <p className="text-[11px] text-slate-500 uppercase">Tugas Pending</p>
          <p className="text-lg font-bold text-slate-300 mt-1">{summary.pending}</p>
        </div>
        <div className="bg-blue-500/10 border border-blue-500/20 rounded-2xl p-4 text-center">
          <p className="text-[11px] text-slate-500 uppercase">Deadline Hari Ini</p>
          <p className="text-lg font-bold text-blue-400 mt-1">{summary.todayTasks}</p>
        </div>
        <div className={`${summary.overdue > 0 ? 'bg-red-500/10 border-red-500/20' : 'bg-emerald-500/10 border-emerald-500/20'} border rounded-2xl p-4 text-center`}>
          <p className="text-[11px] text-slate-500 uppercase">Terlambat</p>
          <p className={`text-lg font-bold mt-1 ${summary.overdue > 0 ? 'text-red-400' : 'text-emerald-400'}`}>{summary.overdue}</p>
        </div>
      </div>

      {/* Add Task Form */}
      {showForm && (
        <form onSubmit={handleAdd} className="bg-[#0a0a2a]/50 rounded-2xl border border-purple-500/20 p-5 animate-slideUp space-y-4">
          <h3 className="text-sm font-medium text-slate-300">Tambah Tugas Baru</h3>

          <div>
            <label className="text-xs text-slate-500 mb-1 block">Nama Tugas</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Misal: PR Matematika Bab 3"
              required
              className="w-full bg-[#1a1a3e] text-white text-sm px-4 py-3 rounded-xl border border-purple-500/20 
                focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Deadline</label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="w-full bg-[#1a1a3e] text-white text-sm px-4 py-3 rounded-xl border border-purple-500/20 
                  focus:outline-none focus:border-purple-500/50 [color-scheme:dark]"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500 mb-1 block">Prioritas</label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full bg-[#1a1a3e] text-white text-sm px-4 py-3 rounded-xl border border-purple-500/20 
                  focus:outline-none focus:border-purple-500/50"
              >
                {TASK_PRIORITIES.map((p) => (
                  <option key={p.value} value={p.value}>{p.label}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium rounded-xl
              hover:from-blue-500 hover:to-indigo-500 transition-all active:scale-[0.98]"
          >
            Simpan Tugas
          </button>
        </form>
      )}

      {/* Two-column: Tasks + AI Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#0a0a2a]/50 rounded-2xl border border-purple-500/20 p-5">
          <h3 className="text-sm font-medium text-slate-300 mb-4">📋 Daftar Tugas</h3>
          <TaskList tasks={sortedTasks} onToggleStatus={handleToggleStatus} onDelete={handleDelete} />
        </div>

        <ChatBox
          systemPrompt={SYSTEM_PROMPTS.waktu}
          contextData={buildContext()}
          placeholder="Tanya AI: 'Bantuin susun prioritas tugasku dong!'"
          moduleKey="waktu"
        />
      </div>
    </div>
  );
}
