'use client';
import React from 'react';
import dynamic from 'next/dynamic';
import { VaultEntry } from '../password-vault/components/vaultData';

const StrengthPieChart = dynamic(() => import('./StrengthPieChart'), { ssr: false });

interface DashboardStrengthChartProps {
  entries: VaultEntry[];
}

export default function DashboardStrengthChart({ entries }: DashboardStrengthChartProps) {
  const buckets = {
    Strong: 0,
    Good: 0,
    Fair: 0,
    Weak: 0,
  };
  entries.forEach((entry) => {
    if (entry.strengthLabel === 'Strong') buckets.Strong += 1;
    else if (entry.strengthLabel === 'Good') buckets.Good += 1;
    else if (entry.strengthLabel === 'Fair') buckets.Fair += 1;
    else buckets.Weak += 1;
  });

  const data = [
    { name: 'Strong', value: buckets.Strong, color: 'var(--strength-strong)' },
    { name: 'Good', value: buckets.Good, color: 'var(--strength-good)' },
    { name: 'Fair', value: buckets.Fair, color: 'var(--strength-fair)' },
    { name: 'Weak', value: buckets.Weak, color: 'var(--strength-weak)' },
  ].filter((item) => item.value > 0);

  return (
    <div
      className="glass-card rounded-xl p-5 border"
      style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
    >
      <div className="mb-4">
        <p className="text-[11px] font-500 uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>Password Strength Distribution</p>
        <p className="text-lg font-600 mt-0.5" style={{ color: 'var(--foreground)' }}>{entries.length} total entries</p>
      </div>
      <StrengthPieChart data={data} />
    </div>
  );
}