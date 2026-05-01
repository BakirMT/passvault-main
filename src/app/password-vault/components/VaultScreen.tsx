'use client';
import React, { useState, useMemo, useEffect } from 'react';
import VaultHeader from './VaultHeader';
import VaultFilterSidebar from './VaultFilterSidebar';
import VaultTable from './VaultTable';
import VaultEntryModal from './VaultEntryModal';
import PasswordGeneratorModal from './PasswordGeneratorModal';
import ConfirmModal from '@/components/ui/ConfirmModal';
import { VaultEntry } from './vaultData';
import { supabase } from '@/lib/supabaseClient';
import { rowToVaultEntry, vaultEntryToInsert, VaultRow } from './vaultSupabase';

export type ActiveFilter = {
  search: string;
  category: string;
  tags: string[];
  strength: string;
  has2fa: string;
};

export default function VaultScreen() {
  const [filters, setFilters] = useState<ActiveFilter>({
    search: '',
    category: 'all',
    tags: [],
    strength: 'all',
    has2fa: 'all',
  });
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [entryModalOpen, setEntryModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<VaultEntry | null>(null);
  const [generatorOpen, setGeneratorOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<VaultEntry | null>(null);
  const [entries, setEntries] = useState<VaultEntry[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState(false);
  const [deletingId, setDeletingId] = useState(false);
  const [loadingEntries, setLoadingEntries] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function loadEntries() {
      setLoadingEntries(true);
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) {
        if (mounted) {
          setEntries([]);
          setLoadingEntries(false);
        }
        return;
      }

      const { data, error } = await supabase
        .from('vault_entries')
        .select('*')
        .eq('user_id', userId)
        .order('last_updated', { ascending: false });

      if (!error && mounted) {
        const mapped = (data as VaultRow[]).map(rowToVaultEntry);
        setEntries(mapped);
      }
      if (mounted) {
        setLoadingEntries(false);
      }
    }

    loadEntries();
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      if (filters.search) {
        const q = filters.search.toLowerCase();
        if (!e.siteName.toLowerCase().includes(q) && !e.username.toLowerCase().includes(q) && !e.email.toLowerCase().includes(q)) return false;
      }
      if (filters.category !== 'all' && e.category !== filters.category) return false;
      if (filters.tags.length > 0 && !filters.tags.some(t => e.tags.includes(t))) return false;
      if (filters.strength !== 'all' && e.strengthLabel !== filters.strength) return false;
      if (filters.has2fa === 'yes' && !e.has2fa) return false;
      if (filters.has2fa === 'no' && e.has2fa) return false;
      return true;
    });
  }, [entries, filters]);

  function handleEdit(entry: VaultEntry) {
    setEditingEntry(entry);
    setEntryModalOpen(true);
  }

  function handleAdd() {
    setEditingEntry(null);
    setEntryModalOpen(true);
  }

  async function handleSaveEntry(entry: VaultEntry) {
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId) return;

    const payload = vaultEntryToInsert(entry, userId);
    const isUpdate = entries.some((e) => e.id === entry.id);

    const query = isUpdate
      ? supabase.from('vault_entries').update(payload).eq('id', entry.id).eq('user_id', userId).select('*').single()
      : supabase.from('vault_entries').insert(payload).select('*').single();

    const { data, error } = await query;
    if (error || !data) return;

    const savedEntry = rowToVaultEntry(data as VaultRow);
    setEntries(prev => {
      const idx = prev.findIndex(e => e.id === savedEntry.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = savedEntry;
        return next;
      }
      return [savedEntry, ...prev];
    });
    setEntryModalOpen(false);
  }

  function handleDelete(entry: VaultEntry) {
    setDeleteConfirm(entry);
  }

  async function confirmDelete() {
    if (!deleteConfirm) return;
    setDeletingId(true);
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId) return;

    const { error } = await supabase
      .from('vault_entries')
      .delete()
      .eq('id', deleteConfirm.id)
      .eq('user_id', userId);

    if (!error) {
      setEntries(prev => prev.filter(e => e.id !== deleteConfirm.id));
      setDeleteConfirm(null);
    }
    setDeletingId(false);
  }

  async function handleBulkDelete() {
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id;
    if (!userId || selectedIds.size === 0) return;

    const ids = Array.from(selectedIds);
    const { error } = await supabase
      .from('vault_entries')
      .delete()
      .in('id', ids)
      .eq('user_id', userId);

    if (!error) {
      setEntries(prev => prev.filter(e => !selectedIds.has(e.id)));
    }
    setSelectedIds(new Set());
    setBulkDeleteConfirm(false);
  }

  return (
    <div className="flex gap-4 h-full">
      {/* Filter sidebar */}
      {sidebarOpen && (
        <VaultFilterSidebar
          filters={filters}
          onChange={setFilters}
          entries={entries}
          onClose={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 min-w-0 flex flex-col gap-4">
        <VaultHeader
          totalCount={filtered.length}
          onAdd={handleAdd}
          onGenerator={() => setGeneratorOpen(true)}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          sidebarOpen={sidebarOpen}
          filters={filters}
          onSearchChange={(s) => setFilters(f => ({ ...f, search: s }))}
          selectedCount={selectedIds.size}
          onBulkDelete={() => setBulkDeleteConfirm(true)}
        />
        <VaultTable
          entries={loadingEntries ? [] : filtered}
          onEdit={handleEdit}
          onDelete={handleDelete}
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
        />
      </div>

      {/* Modals */}
      <VaultEntryModal
        open={entryModalOpen}
        entry={editingEntry}
        onClose={() => setEntryModalOpen(false)}
        onSave={handleSaveEntry}
        onOpenGenerator={() => setGeneratorOpen(true)}
      />

      <PasswordGeneratorModal
        open={generatorOpen}
        onClose={() => setGeneratorOpen(false)}
      />

      <ConfirmModal
        open={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={confirmDelete}
        title="Delete password entry"
        description={`This will permanently delete "${deleteConfirm?.siteName}". This action cannot be undone.`}
        confirmLabel="Delete Entry"
        loading={deletingId}
      />

      <ConfirmModal
        open={bulkDeleteConfirm}
        onClose={() => setBulkDeleteConfirm(false)}
        onConfirm={handleBulkDelete}
        title={`Delete ${selectedIds.size} entries`}
        description="All selected password entries will be permanently deleted. This cannot be undone."
        confirmLabel={`Delete ${selectedIds.size} Entries`}
      />
    </div>
  );
}