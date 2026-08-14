'use client';

import { TASK_PRIORITIES } from '@/lib/constants';

// =============================================================
// TaskList — Displays tasks with priority badge and status toggle
// =============================================================

export default function TaskList({ tasks = [], onToggleStatus, onDelete }) {
  if (tasks.length === 0) {
    return (
      <div className="text-center py-8 text-slate-600 text-sm">
        Belum ada tugas. Tambah tugas pertamamu!
      </div>
    );
  }

  const statusMap = {
    pending: { label: 'Belum', style: 'bg-slate-500/20 text-slate-400' },
    'in-progress': { label: 'Proses', style: 'bg-blue-500/20 text-blue-400' },
    done: { label: 'Selesai', style: 'bg-emerald-500/20 text-emerald-400' },
  };

  const nextStatus = { pending: 'in-progress', 'in-progress': 'done', done: 'pending' };

  const getPriorityStyle = (priority) => {
    const p = TASK_PRIORITIES.find((tp) => tp.value === priority);
    return p || TASK_PRIORITIES[1];
  };

  return (
    <div className="space-y-2 max-h-[400px] overflow-y-auto scrollbar-thin pr-1">
      {tasks.map((task) => {
        const priority = getPriorityStyle(task.priority);
        const status = statusMap[task.status] || statusMap.pending;
        const isOverdue = task.deadline < new Date().toISOString().split('T')[0] && task.status !== 'done';

        return (
          <div
            key={task.id}
            className={`flex items-center justify-between p-3 rounded-xl border transition-all duration-200 group
              ${task.status === 'done' 
                ? 'bg-emerald-900/10 border-emerald-500/10 opacity-60' 
                : 'bg-[#0a0a2a]/50 border-purple-500/10 hover:border-purple-500/25'}`}
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              {/* Status toggle button */}
              <button
                onClick={() => onToggleStatus(task.id, nextStatus[task.status] || 'pending')}
                className={`shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all
                  ${task.status === 'done' 
                    ? 'border-emerald-500 bg-emerald-500 text-white' 
                    : task.status === 'in-progress'
                    ? 'border-blue-500 bg-blue-500/30'
                    : 'border-slate-600 hover:border-purple-500'}`}
                title="Toggle status"
              >
                {task.status === 'done' && (
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
                {task.status === 'in-progress' && <div className="w-2 h-2 rounded-full bg-blue-400" />}
              </button>

              <div className="min-w-0">
                <p className={`text-sm truncate ${task.status === 'done' ? 'text-slate-500 line-through' : 'text-slate-300'}`}>
                  {task.name}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${priority.bg} ${priority.color}`}>
                    {priority.label}
                  </span>
                  {task.deadline && (
                    <span className={`text-[11px] ${isOverdue ? 'text-red-400' : 'text-slate-600'}`}>
                      {isOverdue ? '⚠️ ' : '📅 '}
                      {new Date(task.deadline + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className={`text-[10px] px-2 py-0.5 rounded-full ${status.style}`}>
                {status.label}
              </span>
              <button
                onClick={() => onDelete(task.id)}
                className="opacity-0 group-hover:opacity-100 text-slate-600 hover:text-red-400 transition-all duration-200 p-1"
                title="Hapus"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
