'use client';
import React from 'react';
import dynamic from 'next/dynamic';
import { VaultEntry } from '../password-vault/components/vaultData';

const CategoryBarChart = dynamic(() => import('./CategoryBarChart'), { ssr: false });

interface DashboardCategoryChartProps {
  entries: VaultEntry[];
}

export default function DashboardCategoryChart({ entries }: DashboardCategoryChartProps) {
  const categoryCounts = entries.reduce<Record<string, number>>((acc, entry) => {
    acc[entry.category] = (acc[entry.category] || 0) + 1;
    return acc;
  }, {});
  const data = Object.entries(categoryCounts)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  return (
    <div
      className="glass-card rounded-xl p-5 border"
      style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-[11px] font-500 uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>Passwords by Category</p>
          <p className="text-lg font-600 mt-0.5" style={{ color: 'var(--foreground)' }}>{data.length} categories</p>
        </div>
      </div>
      <CategoryBarChart data={data} />
    </div>
  );
}