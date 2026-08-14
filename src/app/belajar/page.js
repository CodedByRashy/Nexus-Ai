'use client';

import { useState, useEffect } from 'react';
import ChatBox from '@/components/ChatBox';
import { getItems, addItem, deleteItem, STORAGE_KEYS } from '@/lib/storage';
import { SYSTEM_PROMPTS } from '@/lib/constants';

// =============================================================
// Belajar Page — AI Tutor & Study History
// =============================================================

export default function BelajarPage() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setHistory(getItems(STORAGE_KEYS.STUDY_HISTORY));
  };

  const handleAiResponse = (data) => {
    // Optional: We could auto-extract topics from the chat, 
    // but for MVP, we just let users ask directly in chat.
  };

  const saveTopic = (topic) => {
    if (!topic.trim()) return;
    addItem(STORAGE_KEYS.STUDY_HISTORY, { topic: topic.trim() });
    loadData();
  };

  const handleDelete = (id) => {
    deleteItem(STORAGE_KEYS.STUDY_HISTORY, id);
    loadData();
  };

  return (
    <div className="space-y-6 animate-fadeIn h-[calc(100vh-80px)] flex flex-col">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
          📚 Materi Belajar
        </h1>
        <p className="text-slate-500 text-sm mt-1">Tanya materi yang bikin bingung, minta kuis, atau minta analogi gampang.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-0">
        {/* Left Column: Tips & History */}
        <div className="flex flex-col gap-6 lg:col-span-1 min-h-0 overflow-y-auto pr-2 scrollbar-thin">
          {/* Tips Card */}
          <div className="bg-gradient-to-br from-amber-500/10 to-orange-600/10 border border-amber-500/20 rounded-2xl p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl -mr-10 -mt-10" />
            <h3 className="text-sm font-medium text-amber-400 mb-2">💡 Tips Tanya AI</h3>
            <ul className="text-[13px] text-slate-300 space-y-2 list-disc pl-4">
              <li>"Tolong jelaskan fisika kuantum pakai analogi game ML."</li>
              <li>"Bikinin aku 3 soal kuis tentang rumus gaya!"</li>
              <li>"Aku udah hitung begini (masukkan cara), salahnya di mana?"</li>
            </ul>
          </div>

          {/* Quick Topic Form */}
          <div className="bg-[#0a0a2a]/50 rounded-2xl border border-purple-500/20 p-5">
            <h3 className="text-sm font-medium text-slate-300 mb-3">Tandai Topik Hari Ini</h3>
            <form onSubmit={(e) => { e.preventDefault(); saveTopic(e.target.topic.value); e.target.topic.value = ''; }} className="flex gap-2">
              <input
                name="topic"
                type="text"
                placeholder="Misal: Sel Hewan"
                required
                className="flex-1 bg-[#1a1a3e] text-white text-sm px-3 py-2 rounded-xl border border-purple-500/20 focus:outline-none focus:border-purple-500/50"
              />
              <button type="submit" className="bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 px-3 py-2 rounded-xl text-sm transition-colors">
                Simpan
              </button>
            </form>

            {/* History List */}
            <div className="mt-4 space-y-2 max-h-[200px] overflow-y-auto scrollbar-thin pr-1">
              {history.length > 0 ? history.map((item) => (
                <div key={item.id} className="flex justify-between items-center p-2 rounded-lg bg-white/5 group">
                  <span className="text-xs text-slate-300 truncate pr-2">{item.topic}</span>
                  <button onClick={() => handleDelete(item.id)} className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400">
                    ✕
                  </button>
                </div>
              )) : (
                <p className="text-[11px] text-slate-500 text-center py-2">Belum ada topik tersimpan.</p>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: AI Chat */}
        <div className="lg:col-span-2 min-h-[400px]">
          <ChatBox
            systemPrompt={SYSTEM_PROMPTS.belajar}
            placeholder="Ketik topik atau pertanyaan belajarmu di sini..."
            moduleKey="belajar"
            onAiResponse={handleAiResponse}
          />
        </div>
      </div>
    </div>
  );
}
