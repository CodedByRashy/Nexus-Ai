'use client';

import { useState, useEffect } from 'react';
import ChatBox from '@/components/ChatBox';
import MoodChart from '@/components/MoodChart';
import { getItems, addItem, deleteItem, getMoodData, STORAGE_KEYS } from '@/lib/storage';
import { SYSTEM_PROMPTS, MOOD_EMOJI } from '@/lib/constants';

// =============================================================
// Jurnal Page — Mental health journaling & sentiment analysis
// =============================================================

export default function JurnalPage() {
  const [journals, setJournals] = useState([]);
  const [moodData, setMoodData] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setJournals(getItems(STORAGE_KEYS.JOURNALS));
    setMoodData(getMoodData(7));
  };

  const handleDelete = (id) => {
    deleteItem(STORAGE_KEYS.JOURNALS, id);
    loadData();
  };

  // Callback dipanggil oleh ChatBox ketika AI merespons
  const handleAiResponse = (data) => {
    // Cari pesan user terakhir dari history ChatBox (ini agak tricky, 
    // cara paling sederhana adalah mengambil pesan dari DOM atau state global.
    // Tapi karena ChatBox independen, kita bisa asumsikan ChatBox yang handle UI,
    // dan kita simpan mood tag ke jurnal statis jika ada mood).
    
    if (data && data.mood) {
      // Dapatkan chat history terakhir dari storage
      const allChats = getItems(STORAGE_KEYS.CHAT_HISTORY) || {};
      const jurnalChats = allChats['jurnal'] || [];
      
      // Ambil pesan user terakhir sebelum response AI ini
      let userText = "Curhat interaktif via Chat";
      for (let i = jurnalChats.length - 1; i >= 0; i--) {
        if (jurnalChats[i].role === 'user') {
          userText = jurnalChats[i].text;
          break;
        }
      }

      addItem(STORAGE_KEYS.JOURNALS, {
        text: userText,
        aiReply: data.reply,
        mood: data.mood
      });
      loadData();
    }
  };

  // Handle manual journal entry (tanpa AI chat real-time)
  const handleManualSubmit = async (e) => {
    e.preventDefault();
    const text = e.target.journal.value;
    if (!text.trim()) return;

    // Untuk manual entry, kita tetap panggil AI untuk klasifikasi mood
    try {
      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: text,
          systemPrompt: SYSTEM_PROMPTS.jurnal,
        }),
      });
      const data = await response.json();
      
      addItem(STORAGE_KEYS.JOURNALS, {
        text: text.trim(),
        aiReply: data.reply,
        mood: data.mood || 'Netral'
      });
      
      e.target.journal.value = '';
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const getMoodColor = (mood) => {
    const map = {
      'Senang': 'bg-green-500/20 text-green-400 border-green-500/30',
      'Sedih': 'bg-red-500/20 text-red-400 border-red-500/30',
      'Cemas': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      'Marah': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
      'Krisis': 'bg-rose-600/30 text-rose-300 border-rose-500/50',
      'Netral': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    };
    return map[mood] || map['Netral'];
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
          💜 Jurnal Mental
        </h1>
        <p className="text-slate-500 text-sm mt-1">Ruang aman untuk pikiranmu. Tulis atau chat langsung dengan Zen.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Column: Chart & Manual Entry */}
        <div className="space-y-6">
          <MoodChart moodData={moodData} />

          <div className="bg-[#0a0a2a]/50 rounded-2xl border border-purple-500/20 p-5">
            <h3 className="text-sm font-medium text-slate-300 mb-3">Tulis Jurnal Cepat</h3>
            <form onSubmit={handleManualSubmit}>
              <textarea
                name="journal"
                rows="3"
                placeholder="Apa yang memberatkan pikiranmu hari ini?"
                required
                className="w-full bg-[#1a1a3e] text-white text-sm px-4 py-3 rounded-xl border border-purple-500/20 focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 resize-none mb-3"
              />
              <button type="submit" className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-medium rounded-xl hover:from-purple-500 hover:to-pink-500 transition-all active:scale-[0.98]">
                Simpan & Analisis Mood
              </button>
            </form>
          </div>

          {/* History */}
          <div className="space-y-3 max-h-[400px] overflow-y-auto scrollbar-thin pr-1">
            {journals.length > 0 ? (
              journals.map((j) => (
                <div key={j.id} className="bg-white/5 border border-white/5 rounded-xl p-4 group relative">
                  <button onClick={() => handleDelete(j.id)} className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-opacity">✕</button>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{MOOD_EMOJI[j.mood] || '😐'}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${getMoodColor(j.mood)} uppercase tracking-wider`}>
                      {j.mood}
                    </span>
                    <span className="text-[11px] text-slate-500 ml-auto mr-4">
                      {new Date(j.createdAt).toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 mb-2">{j.text}</p>
                  {j.aiReply && (
                    <div className="bg-[#1a1a3e] rounded-lg p-3 text-[13px] text-slate-400 border border-purple-500/10">
                      <span className="text-purple-400 font-medium text-xs block mb-1">Zen membalas:</span>
                      {j.aiReply}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <p className="text-center text-slate-500 text-sm py-8">Belum ada catatan jurnal.</p>
            )}
          </div>
        </div>

        {/* Right Column: AI Chat */}
        <div className="h-[600px] lg:h-auto lg:min-h-[700px]">
          <ChatBox
            systemPrompt={SYSTEM_PROMPTS.jurnal}
            placeholder="Curhat langsung di sini..."
            moduleKey="jurnal"
            onAiResponse={handleAiResponse}
          />
        </div>
      </div>
    </div>
  );
}
