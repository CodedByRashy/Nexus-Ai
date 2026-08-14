'use client';

import { useEffect, useRef } from 'react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip } from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Filler, Tooltip);

// =============================================================
// MoodChart — Displays 7-day mood trend using Chart.js
// Props:
//   moodData - Array of { date, mood (number), label (string) }
// =============================================================

export default function MoodChart({ moodData = [] }) {
  const chartRef = useRef(null);

  const labels = moodData.map((d) => d.date);
  const values = moodData.map((d) => d.mood);

  const data = {
    labels,
    datasets: [
      {
        label: 'Mood Score',
        data: values,
        borderColor: '#a78bfa',
        backgroundColor: (context) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 200);
          gradient.addColorStop(0, 'rgba(139, 92, 246, 0.3)');
          gradient.addColorStop(1, 'rgba(139, 92, 246, 0.0)');
          return gradient;
        },
        fill: true,
        tension: 0.4,
        pointRadius: 6,
        pointBackgroundColor: values.map((v) => {
          if (v === null) return 'transparent';
          if (v >= 4) return '#34d399'; // green - happy
          if (v >= 3) return '#a78bfa'; // purple - neutral
          if (v >= 2) return '#fbbf24'; // yellow - anxious
          return '#f87171'; // red - sad/angry
        }),
        pointBorderColor: '#1a1a3e',
        pointBorderWidth: 2,
        pointHoverRadius: 8,
        spanGaps: true,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        ticks: { color: '#64748b', font: { size: 11 } },
        grid: { display: false },
        border: { display: false },
      },
      y: {
        min: 0,
        max: 5,
        ticks: {
          color: '#64748b',
          font: { size: 11 },
          stepSize: 1,
          callback: (value) => {
            const labels = { 0: '💀', 1: '😢', 2: '😰', 3: '😐', 4: '🙂', 5: '😊' };
            return labels[value] || '';
          },
        },
        grid: { color: 'rgba(139, 92, 246, 0.08)' },
        border: { display: false },
      },
    },
    plugins: {
      tooltip: {
        backgroundColor: '#1a1a3e',
        titleColor: '#e2e8f0',
        bodyColor: '#a78bfa',
        borderColor: 'rgba(139, 92, 246, 0.3)',
        borderWidth: 1,
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => {
            const moodLabels = { 5: 'Senang', 4: 'Senang', 3: 'Netral', 2: 'Cemas', 1: 'Sedih', 0: 'Krisis' };
            return `Mood: ${moodLabels[Math.round(ctx.parsed.y)] || 'N/A'}`;
          },
        },
      },
    },
  };

  const hasData = values.some((v) => v !== null);

  return (
    <div className="bg-[#0a0a2a]/50 rounded-2xl border border-purple-500/20 p-5">
      <h3 className="text-sm font-medium text-slate-300 mb-4">📊 Tren Mood 7 Hari</h3>
      {hasData ? (
        <div className="h-[200px]">
          <Line ref={chartRef} data={data} options={options} />
        </div>
      ) : (
        <div className="h-[200px] flex items-center justify-center">
          <p className="text-slate-600 text-sm text-center">
            Belum ada data mood.<br />
            <span className="text-xs text-slate-700">Tulis jurnal pertamamu di modul Jurnal Mental!</span>
          </p>
        </div>
      )}
    </div>
  );
}
