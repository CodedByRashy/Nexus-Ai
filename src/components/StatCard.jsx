// =============================================================
// StatCard — Dashboard statistic card with icon and gradient
// =============================================================

export default function StatCard({ icon, label, value, subtext, color = 'purple' }) {
  const colorMap = {
    purple: { bg: 'from-purple-600/20 to-purple-900/20', border: 'border-purple-500/20', text: 'text-purple-400', icon: 'from-purple-500 to-purple-700' },
    blue: { bg: 'from-blue-600/20 to-blue-900/20', border: 'border-blue-500/20', text: 'text-blue-400', icon: 'from-blue-500 to-blue-700' },
    green: { bg: 'from-emerald-600/20 to-emerald-900/20', border: 'border-emerald-500/20', text: 'text-emerald-400', icon: 'from-emerald-500 to-emerald-700' },
    rose: { bg: 'from-rose-600/20 to-rose-900/20', border: 'border-rose-500/20', text: 'text-rose-400', icon: 'from-rose-500 to-rose-700' },
    amber: { bg: 'from-amber-600/20 to-amber-900/20', border: 'border-amber-500/20', text: 'text-amber-400', icon: 'from-amber-500 to-amber-700' },
  };

  const c = colorMap[color] || colorMap.purple;

  return (
    <div className={`relative overflow-hidden bg-gradient-to-br ${c.bg} rounded-2xl border ${c.border} p-5 
      hover:scale-[1.02] transition-transform duration-300 group`}>
      {/* Decorative glow */}
      <div className={`absolute -top-6 -right-6 w-20 h-20 rounded-full bg-gradient-to-br ${c.icon} opacity-10 group-hover:opacity-20 transition-opacity`} />
      
      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</p>
          <p className={`text-2xl font-bold ${c.text}`}>{value}</p>
          {subtext && <p className="text-xs text-slate-500 mt-1">{subtext}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${c.icon} flex items-center justify-center text-white shadow-lg`}>
          <span className="text-lg">{icon}</span>
        </div>
      </div>
    </div>
  );
}
