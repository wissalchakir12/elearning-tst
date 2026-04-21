'use client';

import { useMemo } from 'react';

export default function CircularProgress({
  percent,
  size = 56,
  stroke = 6,
  label,
}: {
  /** 0..100 */
  percent: number;
  size?: number;
  stroke?: number;
  label: string;
}) {
  const p = Math.min(100, Math.max(0, Number.isFinite(percent) ? percent : 0));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dash = (p / 100) * circumference;

  const aria = useMemo(() => `${label}: ${Math.round(p)}%`, [label, p]);

  const percentTextClass = size <= 36 ? 'text-[9px] font-semibold' : 'text-xs font-semibold';

  return (
    <div className="relative inline-flex items-center justify-center" aria-label={aria} role="img">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="block">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgb(228 228 231)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgb(16 185 129)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference - dash}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className={`absolute tabular-nums text-zinc-800 ${percentTextClass}`}>
        {Math.round(p)}%
      </span>
    </div>
  );
}
