import React from 'react';
import { KeyRound, AlertTriangle, RefreshCw, ShieldOff, ShieldCheck, FolderOpen } from 'lucide-react';
import { VaultEntry } from '../password-vault/components/vaultData';

const trendBorderColor: Record<string, string> = {
  danger: 'var(--danger)',
  warning: 'var(--warning)',
  success: 'var(--success)',
  neutral: 'var(--border)',
};

interface DashboardKPIGridProps {
  entries: VaultEntry[];
}

export default function DashboardKPIGrid({ entries }: DashboardKPIGridProps) {
  const total = entries.length;
  const weak = entries.filter((e) => e.strengthLabel === 'Weak' || e.strengthLabel === 'Very Weak').length;
  const compromised = entries.filter((e) => e.status === 'Compromised').length;
  const twoFa = entries.filter((e) => e.has2fa).length;
  const categories = new Set(entries.map((e) => e.category)).size;

  const passwordCounts: Record<string, number> = {};
  entries.forEach((e) => {
    passwordCounts[e.password] = (passwordCounts[e.password] || 0) + 1;
  });
  const reused = entries.filter((e) => passwordCounts[e.password] > 1).length;

  const kpis = [
    {
      id: 'kpi-total',
      label: 'Total Passwords',
      value: String(total),
      change: 'Stored in vault',
      icon: KeyRound,
      iconBg: 'rgba(124,58,237,0.15)',
      iconColor: 'var(--primary)',
      trend: 'neutral',
    },
    {
      id: 'kpi-weak',
      label: 'Weak Passwords',
      value: String(weak),
      change: weak > 0 ? 'Needs strengthening' : 'All good',
      icon: ShieldOff,
      iconBg: 'var(--warning-bg)',
      iconColor: 'var(--warning)',
      trend: weak > 0 ? 'warning' : 'success',
    },
    {
      id: 'kpi-reused',
      label: 'Reused Passwords',
      value: String(reused),
      change: reused > 0 ? 'Duplicate passwords found' : 'No duplicates',
      icon: RefreshCw,
      iconBg: 'var(--warning-bg)',
      iconColor: 'var(--warning)',
      trend: reused > 0 ? 'warning' : 'success',
    },
    {
      id: 'kpi-compromised',
      label: 'Compromised',
      value: String(compromised),
      change: compromised > 0 ? 'Action required' : 'No active alerts',
      icon: AlertTriangle,
      iconBg: 'var(--danger-bg)',
      iconColor: 'var(--danger)',
      trend: compromised > 0 ? 'danger' : 'success',
    },
    {
      id: 'kpi-2fa',
      label: '2FA Enabled',
      value: String(twoFa),
      change: total > 0 ? `${Math.round((twoFa / total) * 100)}% of vault` : '0% of vault',
      icon: ShieldCheck,
      iconBg: 'var(--success-bg)',
      iconColor: 'var(--success)',
      trend: 'success',
    },
    {
      id: 'kpi-categories',
      label: 'Categories',
      value: String(categories),
      change: `${total} entries`,
      icon: FolderOpen,
      iconBg: 'var(--info-bg)',
      iconColor: 'var(--info)',
      trend: 'neutral',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-3 gap-3 h-full">
      {kpis.map((kpi) => (
        <div
          key={kpi.id}
          className="glass-card rounded-xl p-4 flex flex-col gap-3 transition-all duration-200 hover:shadow-card-hover border"
          style={{
            borderColor: kpi.trend === 'neutral' ? 'var(--border)' : trendBorderColor[kpi.trend] + '55',
            backgroundColor: 'var(--card)',
          }}
        >
          <div className="flex items-center justify-between">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: kpi.iconBg }}
            >
              <kpi.icon size={17} style={{ color: kpi.iconColor }} />
            </div>
            {kpi.trend === 'danger' && (
              <span className="text-[10px] font-600 px-2 py-0.5 rounded-full animate-pulse" style={{ backgroundColor: 'var(--danger-bg)', color: 'var(--danger)' }}>
                ALERT
              </span>
            )}
          </div>
          <div>
            <p className="text-[11px] font-500 uppercase tracking-wider mb-1" style={{ color: 'var(--muted-foreground)' }}>
              {kpi.label}
            </p>
            <p className="text-2xl font-700 tabular-nums" style={{ color: 'var(--foreground)' }}>{kpi.value}</p>
            <p className="text-xs mt-1" style={{ color: 'var(--muted-foreground)' }}>{kpi.change}</p>
          </div>
        </div>
      ))}
    </div>
  );
}