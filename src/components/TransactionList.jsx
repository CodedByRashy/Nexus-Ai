'use client';

// =============================================================
// TransactionList — Displays financial transactions with delete
// =============================================================

export default function TransactionList({ transactions = [], onDelete }) {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-8 text-slate-600 text-sm">
        Belum ada transaksi. Mulai catat pengeluaranmu!
      </div>
    );
  }

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(amount);
  };

  return (
    <div className="space-y-2 max-h-[400px] overflow-y-auto scrollbar-thin pr-1">
      {transactions.map((tx) => (
        <div
          key={tx.id}
          className="flex items-center justify-between p-3 rounded-xl bg-[#0a0a2a]/50 border border-purple-500/10 
            hover:border-purple-500/25 transition-all duration-200 group"
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm
                ${tx.type === 'income' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}
            >
              {tx.type === 'income' ? '↗' : '↘'}
            </div>
            <div>
              <p className="text-sm text-slate-300">{tx.note || tx.category}</p>
              <p className="text-[11px] text-slate-600">
                {tx.category} • {new Date(tx.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-sm font-semibold ${tx.type === 'income' ? 'text-emerald-400' : 'text-red-400'}`}>
              {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
            </span>
            <button
              onClick={() => onDelete(tx.id)}
              className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition-all duration-200 p-1"
              title="Hapus"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
