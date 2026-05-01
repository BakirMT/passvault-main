'use client';
import React from 'react';
import dynamic from 'next/dynamic';
import { VaultEntry } from '../password-vault/components/vaultData';

const SecurityScoreChart = dynamic(() => import('./SecurityScoreChart'), { ssr: false });

interface DashboardSecurityScoreProps {
  entries: VaultEntry[];
}

export default function DashboardSecurityScore({ entries }: DashboardSecurityScoreProps) {
  const total = entries.length;
  const weak = entries.filter((e) => e.strengthLabel === 'Weak' || e.strengthLabel === 'Very Weak').length;
  const compromised = entries.filter((e) => e.status === 'Compromised').length;
  const twoFa = entries.filter((e) => e.has2fa).length;
  const twoFaPct = total > 0 ? (twoFa / total) * 100 : 0;
  const weakPct = total > 0 ? (weak / total) * 100 : 0;
  const compromisedPct = total > 0 ? (compromised / total) * 100 : 0;
  const score = Math.max(0, Math.min(100, Math.round(100 - weakPct * 0.8 - compromisedPct * 1.2 + twoFaPct * 0.4)));

  return (
    <div
      className="glass-card rounded-xl p-5 h-full flex flex-col items-center justify-center border"
      style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
    >
      <p className="text-[11px] font-500 uppercase tracking-wider mb-3 self-start" style={{ color: 'var(--muted-foreground)' }}>
        Security Score
      </p>
      <SecurityScoreChart score={score} />
      <div className="mt-4 text-center">
        <p className="text-sm font-500" style={{ color: 'var(--muted-foreground)' }}>
          {weak + compromised > 0 ? 'Your vault needs attention' : 'Your vault health looks good'}
        </p>
        <p className="text-xs mt-1" style={{ color: 'var(--muted-foreground)' }}>
          {`Fix ${weak} weak + ${compromised} compromised`}
        </p>
      </div>
    </div>
  );
}