'use client';
import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

interface StrengthDataPoint {
  name: string;
  value: number;
  color: string;
}

const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ name: string; value: number; payload: { color: string } }> }) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="px-3 py-2 rounded-lg border text-sm shadow-card"
        style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
      >
        <p className="font-600" style={{ color: payload[0].payload.color }}>{payload[0].name}</p>
        <p style={{ color: 'var(--foreground)' }}>{payload[0].value} passwords</p>
      </div>
    );
  }
  return null;
};

const CustomLegend = ({ data }: { data: StrengthDataPoint[] }) => (
  <div className="flex flex-wrap gap-3 justify-center mt-3">
    {data.map((entry) => (
      <div key={`legend-${entry.name}`} className="flex items-center gap-1.5">
        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
        <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>{entry.name} ({entry.value})</span>
      </div>
    ))}
  </div>
);

interface StrengthPieChartProps {
  data: StrengthDataPoint[];
}

export default function StrengthPieChart({ data }: StrengthPieChartProps) {
  if (data.length === 0) {
    return (
      <div className="h-[180px] flex items-center justify-center text-sm" style={{ color: 'var(--muted-foreground)' }}>
        No strength data yet
      </div>
    );
  }

  return (
    <div>
      <ResponsiveContainer width="100%" height={180}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={80}
            paddingAngle={3}
            dataKey="value"
          >
            {data.map((entry) => (
              <Cell key={`cell-strength-${entry.name}`} fill={entry.color} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <CustomLegend data={data} />
    </div>
  );
}