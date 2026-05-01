import React from 'react';
import { Edit3, AlertTriangle, ShieldCheck, RefreshCw } from 'lucide-react';
import { VaultEntry } from '../password-vault/components/vaultData';

interface DashboardActivityFeedProps {
  entries: VaultEntry[];
}

export default function DashboardActivityFeed({ entries }: DashboardActivityFeedProps) {
  const activities = entries.slice(0, 7).map((entry) => {
    const isCompromised = entry.status === 'Compromised';
    const isWeak = entry.strengthLabel === 'Weak' || entry.strengthLabel === 'Very Weak';
    const has2fa = entry.has2fa;

    const icon = isCompromised ? AlertTriangle : isWeak ? RefreshCw : has2fa ? ShieldCheck : Edit3;
    const iconBg = isCompromised ? 'var(--danger-bg)' : isWeak ? 'var(--warning-bg)' : has2fa ? 'var(--success-bg)' : 'rgba(124,58,237,0.12)';
    const iconColor = isCompromised ? 'var(--danger)' : isWeak ? 'var(--warning)' : has2fa ? 'var(--success)' : 'var(--primary)';
    const text = isCompromised
      ? 'Compromised entry found'
      : isWeak
        ? 'Weak password detected'
        : has2fa
          ? '2FA protected entry'
          : 'Updated password for';

    return {
      id: `act-${entry.id}`,
      icon,
      iconBg,
      iconColor,
      text,
      entity: entry.siteName,
      time: entry.lastUpdated,
      category: entry.category,
    };
  });

  return (
    <div
      className="glass-card rounded-xl border h-full"
      style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
    >
      <div className="px-5 py-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
        <div>
          <p className="text-[11px] font-500 uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>Recent Activity</p>
          <p className="text-base font-600 mt-0.5" style={{ color: 'var(--foreground)' }}>Vault audit trail</p>
        </div>
        <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: 'var(--muted)', color: 'var(--muted-foreground)' }}>
          Last 7 days
        </span>
      </div>
      <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
        {activities.length === 0 && (
          <div className="px-5 py-8 text-sm text-center" style={{ color: 'var(--muted-foreground)' }}>
            No vault activity yet
          </div>
        )}
        {activities?.map((activity) => (
          <div
            key={activity?.id}
            className="flex items-center gap-3 px-5 py-3 hover:bg-white/3 transition-colors"
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: activity?.iconBg }}
            >
              <activity.icon size={14} style={{ color: activity?.iconColor }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm" style={{ color: 'var(--foreground)' }}>
                {activity?.text}{' '}
                <span className="font-600">{activity?.entity}</span>
              </p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                {activity?.category} · {activity?.time}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}