'use client';

import { useState, useRef, useEffect } from 'react';
import { getChatHistory, saveChatHistory } from '@/lib/storage';

// =============================================================
// ChatBox — Reusable AI chat component used across all modules
// Props:
//   systemPrompt  - System instruction for Gemini
//   contextData   - Additional context (e.g., finance data, tasks)
//   placeholder   - Input placeholder text
//   moduleKey     - Storage key for chat history persistence
//   onAiResponse  - Optional callback when AI responds (for mood extraction etc.)
// =============================================================

export default function ChatBox({ systemPrompt, contextData = '', placeholder = 'Ketik pesan...', moduleKey = 'general', onAiResponse }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  // Load chat history from localStorage on mount
  useEffect(() => {
    const history = getChatHistory(moduleKey);
    if (history.length > 0) {
      setMessages(history);
    }
  }, [moduleKey]);

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMessage = { role: 'user', text: trimmed, timestamp: new Date().toISOString() };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);

    try {
      // Build full system prompt with context
      const fullPrompt = contextData
        ? `${systemPrompt}\n\n--- DATA KONTEKS PENGGUNA ---\n${contextData}`
        : systemPrompt;

      // Build history for API (last 10 messages = 5 pairs)
      const historyForApi = updatedMessages.slice(-10).map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const response = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: trimmed,
          systemPrompt: fullPrompt,
          history: historyForApi.slice(0, -1), // exclude current message (it's the prompt)
        }),
      });

      const data = await response.json();

      const aiMessage = {
        role: 'assistant',
        text: data.reply || data.error || 'Tidak ada respons.',
        mood: data.mood || null,
        timestamp: new Date().toISOString(),
        isError: !response.ok,
      };

      const finalMessages = [...updatedMessages, aiMessage];
      setMessages(finalMessages);
      saveChatHistory(moduleKey, finalMessages);

      // Callback for parent component (e.g., mood tracking)
      if (onAiResponse && data) {
        onAiResponse(data);
      }
    } catch (err) {
      const errorMessage = {
        role: 'assistant',
        text: '🔌 Koneksi terputus. Pastikan server berjalan dan coba lagi.',
        timestamp: new Date().toISOString(),
        isError: true,
      };
      const finalMessages = [...updatedMessages, errorMessage];
      setMessages(finalMessages);
      saveChatHistory(moduleKey, finalMessages);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const clearChat = () => {
    setMessages([]);
    saveChatHistory(moduleKey, []);
  };

  return (
    <div className="flex flex-col h-full bg-[#0a0a2a]/50 rounded-2xl border border-purple-500/20 overflow-hidden">
      {/* Chat Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-purple-500/15 bg-[#0d0d2b]/80">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-sm text-slate-400">Nexus AI</span>
        </div>
        {messages.length > 0 && (
          <button
            onClick={clearChat}
            className="text-xs text-slate-500 hover:text-red-400 transition-colors px-2 py-1 rounded-lg hover:bg-red-500/10"
          >
            Hapus Chat
          </button>
        )}
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[300px] max-h-[500px] scrollbar-thin">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center py-12 opacity-60">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center mb-4 border border-purple-500/20">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z" />
              </svg>
            </div>
            <p className="text-slate-400 text-sm">Mulai percakapan dengan AI</p>
            <p className="text-slate-600 text-xs mt-1">{placeholder}</p>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fadeIn`}
          >
            <div
              className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap
                ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-br-md'
                    : msg.isError
                    ? 'bg-red-500/15 text-red-300 border border-red-500/30 rounded-bl-md'
                    : 'bg-[#1a1a3e] text-slate-200 border border-purple-500/15 rounded-bl-md'
                }`}
            >
              {msg.text}
              {msg.mood && (
                <span className="block mt-2 text-[11px] text-purple-400/70 uppercase tracking-wider">
                  Mood: {msg.mood}
                </span>
              )}
            </div>
          </div>
        ))}

        {/* Loading indicator */}
        {isLoading && (
          <div className="flex justify-start animate-fadeIn">
            <div className="bg-[#1a1a3e] border border-purple-500/15 px-5 py-3 rounded-2xl rounded-bl-md">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Input Area */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-purple-500/15 bg-[#0d0d2b]/60">
        <div className="flex gap-3">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={placeholder}
            disabled={isLoading}
            className="flex-1 bg-[#1a1a3e] text-white text-sm placeholder-slate-500 px-4 py-3 rounded-xl border border-purple-500/20 
              focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 
              disabled:opacity-50 transition-all duration-200"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-5 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white text-sm font-medium rounded-xl
              hover:from-blue-500 hover:to-purple-500 disabled:opacity-40 disabled:cursor-not-allowed
              transition-all duration-200 shadow-lg shadow-purple-500/20 hover:shadow-purple-500/30
              active:scale-95"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 12 3.269 3.125A59.769 59.769 0 0 1 21.485 12 59.768 59.768 0 0 1 3.27 20.875L5.999 12Zm0 0h7.5" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
