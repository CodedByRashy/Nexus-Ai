'use client';

import { useState, useEffect } from 'react';
import ChatBox from '@/components/ChatBox';
import { getItems, addItem, deleteItem, STORAGE_KEYS } from '@/lib/storage';
import { SYSTEM_PROMPTS } from '@/lib/constants';

// =============================================================
// Roadmap Page — Career planning & goals tracking
// =============================================================

export default function RoadmapPage() {
  const [goals, setGoals] = useState([]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setGoals(getItems(STORAGE_KEYS.ROADMAP));
  };

  const handleAdd = (e) => {
    e.preventDefault();
    const title = e.target.title.value;
    const year = e.target.year.value;
    
    if (!title) return;

    addItem(STORAGE_KEYS.ROADMAP, { title, year });
    setShowForm(false);
    loadData();
  };

  const handleDelete = (id) => {
    deleteItem(STORAGE_KEYS.ROADMAP, id);
    loadData();
  };

  return (
    <div className="space-y-6 animate-fadeIn h-[calc(100vh-80px)] flex flex-col">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
          🗺️ Roadmap Masa Depan
        </h1>
        <p className="text-slate-500 text-sm mt-1">Diskusikan minatmu dan susun rencana karier/pendidikan.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        {/* Left Column: Goals Timeline */}
        <div className="flex flex-col gap-6 lg:col-span-1 min-h-0 overflow-y-auto pr-2 scrollbar-thin">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-medium text-slate-300">Peta Tujuan (Goals)</h3>
            <button
              onClick={() => setShowForm(!showForm)}
              className="text-xs text-violet-400 hover:text-violet-300"
            >
              {showForm ? 'Batal' : '+ Tambah'}
            </button>
          </div>

          {showForm && (
            <form onSubmit={handleAdd} className="bg-[#0a0a2a]/50 rounded-xl border border-purple-500/20 p-4 space-y-3 animate-fadeIn">
              <div>
                <label className="text-xs text-slate-500">Tujuan / Pencapaian</label>
                <input name="title" type="text" required placeholder="Misal: Masuk UI Ilmu Komputer" className="w-full mt-1 bg-[#1a1a3e] text-white text-xs px-3 py-2 rounded-lg border border-purple-500/20 focus:outline-none focus:border-purple-500/50" />
              </div>
              <div>
                <label className="text-xs text-slate-500">Target Tahun</label>
                <input name="year" type="number" required placeholder="2027" min="2020" className="w-full mt-1 bg-[#1a1a3e] text-white text-xs px-3 py-2 rounded-lg border border-purple-500/20 focus:outline-none focus:border-purple-500/50" />
              </div>
              <button type="submit" className="w-full bg-violet-600/20 text-violet-400 hover:bg-violet-600/40 py-2 rounded-lg text-xs font-medium transition-colors">
                Simpan
              </button>
            </form>
          )}

          {/* Timeline View */}
          <div className="relative pl-3 border-l-2 border-violet-500/20 space-y-6">
            {goals.length > 0 ? (
              [...goals].sort((a, b) => a.year - b.year).map((goal) => (
                <div key={goal.id} className="relative group">
                  <div className="absolute w-3 h-3 bg-violet-500 rounded-full -left-[19px] top-1.5 shadow-[0_0_10px_rgba(139,92,246,0.5)]" />
                  <div className="bg-white/5 rounded-xl p-3 border border-white/5 group-hover:border-violet-500/30 transition-colors">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-bold text-violet-400">{goal.year}</span>
                        <p className="text-sm text-slate-300 mt-0.5">{goal.title}</p>
                      </div>
                      <button onClick={() => handleDelete(goal.id)} className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 px-1">✕</button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500 ml-4 py-4">Belum ada tujuan tertulis. Diskusikan dengan AI di sebelah kanan!</p>
            )}
          </div>
        </div>

        {/* Right Column: AI Chat */}
        <div className="lg:col-span-2 min-h-[400px]">
          <ChatBox
            systemPrompt={SYSTEM_PROMPTS.roadmap}
            placeholder="Tanya AI: 'Aku suka gambar tapi nilaiku bagus di Biologi. Cocoknya masuk jurusan apa ya?'"
            moduleKey="roadmap"
          />
        </div>
      </div>
    </div>
  );
}
