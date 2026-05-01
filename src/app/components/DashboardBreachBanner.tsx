import React from 'react';
import { AlertTriangle, ExternalLink } from 'lucide-react';

export default function DashboardBreachBanner() {
  return (
    <div
      className="flex items-center gap-4 px-4 py-3 rounded-xl border animate-slide-up"
      style={{ backgroundColor: 'var(--danger-bg)', borderColor: 'var(--danger)', borderOpacity: 0.4 }}
    >
      <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(239,68,68,0.2)' }}>
        <AlertTriangle size={16} style={{ color: 'var(--danger)' }} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-600" style={{ color: 'var(--danger)' }}>
          2 passwords found in known data breaches
        </p>
        <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
          Your LinkedIn and Dropbox credentials appear in the Have I Been Pwned database. Update them immediately.
        </p>
      </div>
      <a
        href="/password-vault"
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-600 flex-shrink-0 transition-all hover:opacity-80"
        style={{ backgroundColor: 'var(--danger)', color: '#fff' }}
      >
        Review Now
        <ExternalLink size={11} />
      </a>
    </div>
  );
}