// =============================================================
// NEXUS AI — localStorage CRUD Utilities
// =============================================================
// Semua data disimpan di browser pengguna (localStorage).
// Keterbatasan: data hilang jika cache dihapus, hanya 5-10MB.
// =============================================================

const STORAGE_KEYS = {
  FINANCES: 'nexus_finances',
  TASKS: 'nexus_tasks',
  JOURNALS: 'nexus_journals',
  ROADMAP: 'nexus_roadmap',
  STUDY_HISTORY: 'nexus_study_history',
  PROFILE: 'nexus_profile',
  CHAT_HISTORY: 'nexus_chat_history',
};

// --- Helper: Safe localStorage access (handles SSR) ---
function getStorage(key) {
  if (typeof window === 'undefined') return null;
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

function setStorage(key, value) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('localStorage full or unavailable:', e);
  }
}

// --- Generic CRUD ---
export function getItems(key) {
  return getStorage(key) || [];
}

export function addItem(key, item) {
  const items = getItems(key);
  const newItem = {
    ...item,
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    createdAt: new Date().toISOString(),
  };
  items.unshift(newItem); // newest first
  setStorage(key, items);
  return newItem;
}

export function updateItem(key, id, updates) {
  const items = getItems(key);
  const index = items.findIndex((item) => item.id === id);
  if (index === -1) return null;
  items[index] = { ...items[index], ...updates, updatedAt: new Date().toISOString() };
  setStorage(key, items);
  return items[index];
}

export function deleteItem(key, id) {
  const items = getItems(key);
  const filtered = items.filter((item) => item.id !== id);
  setStorage(key, filtered);
  return filtered;
}

// --- Profile ---
export function getProfile() {
  return getStorage(STORAGE_KEYS.PROFILE) || { name: '', monthlyBudget: 0 };
}

export function saveProfile(profile) {
  setStorage(STORAGE_KEYS.PROFILE, profile);
}

// --- Chat History (per module) ---
export function getChatHistory(moduleKey) {
  const allChats = getStorage(STORAGE_KEYS.CHAT_HISTORY) || {};
  return allChats[moduleKey] || [];
}

export function saveChatHistory(moduleKey, messages) {
  const allChats = getStorage(STORAGE_KEYS.CHAT_HISTORY) || {};
  // Keep only last 50 messages per module to save space
  allChats[moduleKey] = messages.slice(-50);
  setStorage(STORAGE_KEYS.CHAT_HISTORY, allChats);
}

// --- Finance Helpers ---
export function getFinanceSummary() {
  const items = getItems(STORAGE_KEYS.FINANCES);
  const now = new Date();
  const thisMonth = items.filter((item) => {
    const d = new Date(item.createdAt);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const income = thisMonth
    .filter((i) => i.type === 'income')
    .reduce((sum, i) => sum + Number(i.amount), 0);
  const expense = thisMonth
    .filter((i) => i.type === 'expense')
    .reduce((sum, i) => sum + Number(i.amount), 0);

  return { income, expense, balance: income - expense, totalTransactions: thisMonth.length };
}

// --- Task Helpers ---
export function getTaskSummary() {
  const items = getItems(STORAGE_KEYS.TASKS);
  const today = new Date().toISOString().split('T')[0];
  const pending = items.filter((i) => i.status !== 'done');
  const todayTasks = items.filter((i) => i.deadline === today);
  const overdue = items.filter(
    (i) => i.deadline < today && i.status !== 'done'
  );
  return { total: items.length, pending: pending.length, todayTasks: todayTasks.length, overdue: overdue.length };
}

// --- Journal/Mood Helpers ---
export function getMoodData(days = 7) {
  const items = getItems(STORAGE_KEYS.JOURNALS);
  const moodMap = { Senang: 5, Netral: 3, Cemas: 2, Sedih: 1, Marah: 1, Krisis: 0 };

  const result = [];
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const dayEntries = items.filter((j) => j.createdAt?.startsWith(dateStr));

    if (dayEntries.length > 0) {
      const avgMood =
        dayEntries.reduce((sum, j) => sum + (moodMap[j.mood] || 3), 0) / dayEntries.length;
      result.push({
        date: date.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' }),
        mood: Math.round(avgMood * 10) / 10,
        label: dayEntries[dayEntries.length - 1]?.mood || 'Netral',
      });
    } else {
      result.push({
        date: date.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' }),
        mood: null,
        label: '-',
      });
    }
  }
  return result;
}

export function getJournalStreak() {
  const items = getItems(STORAGE_KEYS.JOURNALS);
  if (items.length === 0) return 0;

  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    const hasEntry = items.some((j) => j.createdAt?.startsWith(dateStr));
    if (hasEntry) streak++;
    else break;
  }
  return streak;
}

export function getLatestMood() {
  const items = getItems(STORAGE_KEYS.JOURNALS);
  if (items.length === 0) return 'Belum ada';
  return items[0]?.mood || 'Netral';
}

export { STORAGE_KEYS };
