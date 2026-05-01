'use client';
import React, { useEffect, useState } from 'react';
import AppLayout from '@/components/AppLayout';
import DashboardKPIGrid from './components/DashboardKPIGrid';
import DashboardSecurityScore from './components/DashboardSecurityScore';
import DashboardCategoryChart from './components/DashboardCategoryChart';
import DashboardActivityFeed from './components/DashboardActivityFeed';
import DashboardFavorites from './components/DashboardFavorites';
import DashboardStrengthChart from './components/DashboardStrengthChart';
import { VaultEntry } from './password-vault/components/vaultData';
import { supabase } from '@/lib/supabaseClient';
import { rowToVaultEntry, VaultRow } from './password-vault/components/vaultSupabase';

export default function DashboardPage() {
  const [entries, setEntries] = useState<VaultEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function loadEntries() {
      setLoading(true);
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) {
        if (mounted) {
          setEntries([]);
          setLoading(false);
        }
        return;
      }

      const { data, error } = await supabase
        .from('vault_entries')
        .select('*')
        .eq('user_id', userId)
        .order('last_updated', { ascending: false });

      if (!error && mounted) {
        setEntries((data as VaultRow[]).map(rowToVaultEntry));
      }
      if (mounted) {
        setLoading(false);
      }
    }

    loadEntries();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Page header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-600" style={{ color: 'var(--foreground)' }}>Security Dashboard</h1>
            <p className="text-sm mt-1" style={{ color: 'var(--muted-foreground)' }}>
              {loading ? 'Syncing vault data...' : `Synced ${entries.length} entries`}
            </p>
          </div>
          <a
            href="/password-vault"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-600 transition-all duration-150 active:scale-95 shadow-glow-primary"
            style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}
          >
            + Add Password
          </a>
        </div>

        {/* KPI grid + security score */}
        <div className="grid grid-cols-1 xl:grid-cols-4 2xl:grid-cols-4 gap-4">
          <div className="xl:col-span-1 2xl:col-span-1">
            <DashboardSecurityScore entries={entries} />
          </div>
          <div className="xl:col-span-3 2xl:col-span-3">
            <DashboardKPIGrid entries={entries} />
          </div>
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-2 gap-4">
          <DashboardCategoryChart entries={entries} />
          <DashboardStrengthChart entries={entries} />
        </div>

        {/* Activity + Favorites */}
        <div className="grid grid-cols-1 lg:grid-cols-5 xl:grid-cols-5 2xl:grid-cols-5 gap-4">
          <div className="lg:col-span-3 xl:col-span-3 2xl:col-span-3">
            <DashboardActivityFeed entries={entries} />
          </div>
          <div className="lg:col-span-2 xl:col-span-2 2xl:col-span-2">
            <DashboardFavorites entries={entries} />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}