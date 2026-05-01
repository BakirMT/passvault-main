'use client';
import React from 'react';
import { RadialBarChart, RadialBar, ResponsiveContainer, PolarAngleAxis } from 'recharts';

interface SecurityScoreChartProps {
  score: number;
}

export default function SecurityScoreChart({ score }: SecurityScoreChartProps) {
  const data = [{ value: score, fill: 'url(#scoreGradient)' }];
  const grade = score >= 85 ? 'Excellent' : score >= 70 ? 'Good' : score >= 50 ? 'Fair' : 'Weak';
  const gradeColor = score >= 85 ? 'var(--success)' : score >= 70 ? 'var(--strength-good)' : score >= 50 ? 'var(--warning)' : 'var(--danger)';

  return (
    <div className="relative w-40 h-40">
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart
          cx="50%"
          cy="50%"
          innerRadius="70%"
          outerRadius="100%"
          barSize={12}
          data={data}
          startAngle={90}
          endAngle={-270}
        >
          <defs>
            <linearGradient id="scoreGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#EF4444" />
            </linearGradient>
          </defs>
          <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
          <RadialBar
            background={{ fill: 'var(--muted)' }}
            dataKey="value"
            angleAxisId={0}
            cornerRadius={6}
          />
        </RadialBarChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-700 tabular-nums" style={{ color: 'var(--foreground)' }}>{score}</span>
        <span className="text-[11px] font-500" style={{ color: gradeColor }}>{grade}</span>
      </div>
    </div>
  );
}