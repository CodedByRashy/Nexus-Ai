// =============================================================
// NEXUS AI — Gemini API Route (Server-Side Proxy)
// =============================================================
// API key disembunyikan di server. Frontend memanggil route ini,
// BUKAN langsung ke Google API.
// =============================================================

import { GoogleGenerativeAI } from '@google/generative-ai';
import { CRISIS_KEYWORDS, CRISIS_RESPONSE } from '@/lib/constants';

export async function POST(request) {
  try {
    const { prompt, systemPrompt, history } = await request.json();

    // --- Validasi Input ---
    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return Response.json({ error: 'Input tidak boleh kosong.' }, { status: 400 });
    }

    if (prompt.length > 5000) {
      return Response.json({ error: 'Input terlalu panjang (maksimal 5000 karakter).' }, { status: 400 });
    }

    // --- Deteksi Krisis (hardcoded, tidak dikirim ke AI) ---
    const lowerPrompt = prompt.toLowerCase();
    const isCrisis = CRISIS_KEYWORDS.some((keyword) => lowerPrompt.includes(keyword));
    if (isCrisis) {
      return Response.json(CRISIS_RESPONSE);
    }

    // --- Cek API Key ---
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'YOUR_GEMINI_API_KEY_HERE') {
      return Response.json(
        {
          error: 'API Key Gemini belum dikonfigurasi. Silakan isi GEMINI_API_KEY di file .env.local',
          reply: '⚠️ API Key belum diatur. Buka file .env.local dan masukkan API key dari https://aistudio.google.com/apikey',
          mood: 'Netral',
        },
        { status: 500 }
      );
    }

    // --- Inisialisasi Gemini ---
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-3.5-flash',
      systemInstruction: systemPrompt || 'Kamu adalah asisten AI yang membantu pelajar Indonesia.',
    });

    const generationConfig = {
      temperature: 0.7,
      maxOutputTokens: 1024,
      topP: 0.9,
    };

    // --- Bangun Chat History (sliding window: 5 pasang terakhir) ---
    const chatHistory = (history || []).slice(-10).map((msg) => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }],
    }));

    // --- Panggil Gemini API ---
    const chat = model.startChat({
      history: chatHistory,
      generationConfig,
    });

    const result = await chat.sendMessage(prompt);
    const aiResponse = result.response.text();

    // --- Ekstrak Mood Tag (untuk modul jurnal) ---
    const moodMatch = aiResponse.match(/\[MOOD:\s*([^\]]+)\]/i);
    const mood = moodMatch ? moodMatch[1].trim() : null;
    const cleanReply = aiResponse.replace(/\[MOOD:\s*[^\]]+\]/gi, '').trim();

    return Response.json({
      reply: cleanReply,
      mood: mood,
    });
  } catch (error) {
    console.error('Gemini API Error:', error);

    // --- Penanganan Error Spesifik ---
    if (error.status === 429 || error.message?.includes('429')) {
      return Response.json(
        {
          error: 'Terlalu banyak permintaan. Coba lagi dalam 1 menit.',
          reply: '⏳ Sistem sedang sibuk. Tarik napas sebentar, dan coba lagi dalam 1 menit ya.',
          mood: 'Netral',
        },
        { status: 429 }
      );
    }

    if (error.message?.includes('API_KEY_INVALID') || error.message?.includes('API key not valid')) {
      return Response.json(
        {
          error: 'API Key tidak valid.',
          reply: '🔑 API Key Gemini tidak valid. Periksa kembali key di file .env.local',
          mood: 'Netral',
        },
        { status: 401 }
      );
    }

    return Response.json(
      {
        error: 'Terjadi kesalahan internal.',
        reply: '😔 Maaf, terjadi kesalahan. Coba lagi nanti ya.',
        mood: 'Netral',
      },
      { status: 500 }
    );
  }
}
