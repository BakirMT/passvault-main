import React from 'react';
import { Star } from 'lucide-react';
import CopyButton from '@/components/ui/CopyButton';
import StatusBadge from '@/components/ui/StatusBadge';
import { VaultEntry } from '../password-vault/components/vaultData';

interface DashboardFavoritesProps {
  entries: VaultEntry[];
}

export default function DashboardFavorites({ entries }: DashboardFavoritesProps) {
  const favorites = entries.filter((entry) => entry.isFavorite).slice(0, 6);

  return (
    <div
      className="glass-card rounded-xl border h-full"
      style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
    >
      <div className="px-5 py-4 border-b flex items-center gap-2" style={{ borderColor: 'var(--border)' }}>
        <Star size={14} style={{ color: 'var(--warning)' }} />
        <div>
          <p className="text-[11px] font-500 uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>Pinned Entries</p>
          <p className="text-base font-600 mt-0.5" style={{ color: 'var(--foreground)' }}>Quick access</p>
        </div>
      </div>
      <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
        {favorites.length === 0 && (
          <div className="px-5 py-8 text-sm text-center" style={{ color: 'var(--muted-foreground)' }}>
            No pinned entries yet
          </div>
        )}
        {favorites?.map((fav) => (
          <div
            key={fav.id}
            className="flex items-center gap-3 px-5 py-3 hover:bg-white/3 transition-colors group"
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-700"
              style={{ backgroundColor: 'var(--muted)', color: 'var(--primary)' }}
            >
              {fav.siteName.slice(0, 2).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-sm font-600 truncate" style={{ color: 'var(--foreground)' }}>{fav.siteName}</p>
                {fav.has2fa && (
                  <StatusBadge variant="success" label="2FA" />
                )}
              </div>
              <p className="text-xs truncate mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                {fav.username || fav.email || 'No username'}
              </p>
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
              <CopyButton value={fav.password} size={13} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}