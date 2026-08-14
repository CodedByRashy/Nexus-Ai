import Link from 'next/link';

// =============================================================
// QuickActions — Navigation grid for dashboard quick access
// =============================================================

const ACTIONS = [
  { href: '/keuangan', label: 'Keuangan', desc: 'Catat pengeluaran', icon: '💰', gradient: 'from-emerald-600/20 to-emerald-900/10', border: 'border-emerald-500/20 hover:border-emerald-500/40' },
  { href: '/waktu', label: 'Waktu', desc: 'Atur jadwal', icon: '⏰', gradient: 'from-blue-600/20 to-blue-900/10', border: 'border-blue-500/20 hover:border-blue-500/40' },
  { href: '/belajar', label: 'Belajar', desc: 'Tanya materi', icon: '📚', gradient: 'from-amber-600/20 to-amber-900/10', border: 'border-amber-500/20 hover:border-amber-500/40' },
  { href: '/roadmap', label: 'Roadmap', desc: 'Rencana masa depan', icon: '🗺️', gradient: 'from-violet-600/20 to-violet-900/10', border: 'border-violet-500/20 hover:border-violet-500/40' },
  { href: '/jurnal', label: 'Jurnal', desc: 'Tulis curhat', icon: '💜', gradient: 'from-rose-600/20 to-rose-900/10', border: 'border-rose-500/20 hover:border-rose-500/40' },
];

export default function QuickActions() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
      {ACTIONS.map((action) => (
        <Link
          key={action.href}
          href={action.href}
          className={`bg-gradient-to-br ${action.gradient} rounded-2xl border ${action.border} p-4 
            text-center hover:scale-[1.03] transition-all duration-300 group`}
        >
          <span className="text-2xl block mb-2 group-hover:scale-110 transition-transform">{action.icon}</span>
          <p className="text-sm font-medium text-slate-300">{action.label}</p>
          <p className="text-[11px] text-slate-600">{action.desc}</p>
        </Link>
      ))}
    </div>
  );
}
