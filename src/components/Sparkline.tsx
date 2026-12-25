import React from 'react';

interface SparklineProps {
  values: number[];
  stroke: string;
  min?: number;
  max?: number;
}

export const Sparkline: React.FC<SparklineProps> = ({ values, stroke, min = 0, max = 100 }) => {
  const w = 80;
  const h = 28;
  const range = Math.max(1, max - min);
  const points = values
    .map((v, i) => {
      const x = (i / Math.max(1, values.length - 1)) * w;
      const y = h - 3 - ((Math.max(min, Math.min(max, v)) - min) / range) * (h - 6);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-20 h-7 shrink-0" aria-hidden="true">
      <polyline fill="none" stroke={stroke} strokeWidth="1.75" points={points} />
    </svg>
  );
};
