'use client';
import React, { useState } from 'react';
import { Eye, EyeOff, Edit3, Trash2, Star, ExternalLink, ChevronUp, ChevronDown, ShieldCheck, ShieldOff } from 'lucide-react';
import { VaultEntry } from './vaultData';
import StatusBadge from '@/components/ui/StatusBadge';
import StrengthMeter from '@/components/ui/StrengthMeter';
import CopyButton from '@/components/ui/CopyButton';

interface VaultTableProps {
  entries: VaultEntry[];
  onEdit: (entry: VaultEntry) => void;
  onDelete: (entry: VaultEntry) => void;
  selectedIds: Set<string>;
  onSelectionChange: (ids: Set<string>) => void;
}

type SortKey = 'siteName' | 'category' | 'strengthScore' | 'lastUpdated' | 'status';
type SortDir = 'asc' | 'desc';

const statusVariant: Record<string, 'success' | 'danger' | 'warning' | 'muted'> = {
  Active: 'success',
  Compromised: 'danger',
  Weak: 'warning',
  Reused: 'warning',
};

export default function VaultTable({ entries, onEdit, onDelete, selectedIds, onSelectionChange }: VaultTableProps) {
  const [sortKey, setSortKey] = useState<SortKey>('lastUpdated');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [revealedIds, setRevealedIds] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  function handleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
    setPage(1);
  }

  const sorted = [...entries].sort((a, b) => {
    let av: string | number = a[sortKey] as string | number;
    let bv: string | number = b[sortKey] as string | number;
    if (typeof av === 'string') av = av.toLowerCase();
    if (typeof bv === 'string') bv = bv.toLowerCase();
    if (av < bv) return sortDir === 'asc' ? -1 : 1;
    if (av > bv) return sortDir === 'asc' ? 1 : -1;
    return 0;
  });

  const totalPages = Math.ceil(sorted.length / perPage);
  const paginated = sorted.slice((page - 1) * perPage, page * perPage);

  function toggleReveal(id: string) {
    setRevealedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) { next.delete(id); } else { next.add(id); }
      return next;
    });
  }

  function toggleSelect(id: string) {
    const next = new Set(selectedIds);
    if (next.has(id)) { next.delete(id); } else { next.add(id); }
    onSelectionChange(next);
  }

  function toggleSelectAll() {
    if (selectedIds.size === paginated.length) {
      onSelectionChange(new Set());
    } else {
      onSelectionChange(new Set(paginated.map(e => e.id)));
    }
  }

  function SortIcon({ col }: { col: SortKey }) {
    if (sortKey !== col) return <ChevronUp size={12} style={{ color: 'var(--border)' }} />;
    return sortDir === 'asc'
      ? <ChevronUp size={12} style={{ color: 'var(--primary)' }} />
      : <ChevronDown size={12} style={{ color: 'var(--primary)' }} />;
  }

  const maskPassword = (pw: string) => '•'.repeat(Math.min(pw.length, 14));

  if (entries.length === 0) {
    return (
      <div
        className="glass-card rounded-xl border flex flex-col items-center justify-center py-16 px-8 text-center"
        style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
      >
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
          style={{ backgroundColor: 'var(--muted)' }}
        >
          <ShieldOff size={28} style={{ color: 'var(--muted-foreground)' }} />
        </div>
        <h3 className="text-lg font-600 mb-2" style={{ color: 'var(--foreground)' }}>No passwords found</h3>
        <p className="text-sm mb-6 max-w-xs" style={{ color: 'var(--muted-foreground)' }}>
          No entries match your current filters. Try adjusting your search or category selection.
        </p>
      </div>
    );
  }

  return (
    <div
      className="glass-card rounded-xl border overflow-hidden"
      style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
    >
      {/* Table wrapper with horizontal scroll */}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full min-w-[900px]">
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--muted)' }}>
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={selectedIds.size === paginated.length && paginated.length > 0}
                  onChange={toggleSelectAll}
                  className="w-4 h-4 rounded accent-primary"
                />
              </th>
              {[
                { key: 'siteName' as SortKey, label: 'Site / App' },
                { key: null, label: 'Username' },
                { key: null, label: 'Email' },
                { key: 'category' as SortKey, label: 'Category' },
                { key: null, label: 'Tags' },
                { key: null, label: 'Password' },
                { key: 'strengthScore' as SortKey, label: 'Strength' },
                { key: null, label: '2FA' },
                { key: 'status' as SortKey, label: 'Status' },
                { key: 'lastUpdated' as SortKey, label: 'Updated' },
                { key: null, label: '' },
              ].map((col, i) => (
                <th
                  key={`th-${i}-${col.label}`}
                  className={`px-3 py-3 text-left text-[11px] font-600 uppercase tracking-wider whitespace-nowrap ${col.key ? 'cursor-pointer select-none hover:text-foreground' : ''}`}
                  style={{ color: 'var(--muted-foreground)' }}
                  onClick={col.key ? () => handleSort(col.key!) : undefined}
                >
                  <div className="flex items-center gap-1">
                    {col.label}
                    {col.key && <SortIcon col={col.key} />}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginated.map((entry) => {
              const revealed = revealedIds.has(entry.id);
              const selected = selectedIds.has(entry.id);
              return (
                <tr
                  key={entry.id}
                  className={`border-b transition-colors group ${selected ? 'bg-primary/8' : 'hover:bg-white/3'}`}
                  style={{ borderColor: 'var(--border)' }}
                >
                  {/* Checkbox */}
                  <td className="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleSelect(entry.id)}
                      className="w-4 h-4 rounded accent-primary"
                    />
                  </td>

                  {/* Site */}
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-700 flex-shrink-0"
                        style={{ backgroundColor: 'var(--muted)', color: 'var(--primary)' }}
                      >
                        {entry.siteName.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-sm font-600 truncate max-w-[120px]" style={{ color: 'var(--foreground)' }}>
                            {entry.siteName}
                          </p>
                          {entry.isFavorite && (
                            <Star size={11} style={{ color: 'var(--warning)' }} className="flex-shrink-0" fill="var(--warning)" />
                          )}
                        </div>
                        <a
                          href={entry.siteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] flex items-center gap-0.5 hover:opacity-70 transition-opacity truncate max-w-[120px]"
                          style={{ color: 'var(--muted-foreground)' }}
                        >
                          {entry.siteUrl.replace('https://', '')}
                          <ExternalLink size={9} className="flex-shrink-0" />
                        </a>
                      </div>
                    </div>
                  </td>

                  {/* Username */}
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-mono truncate max-w-[120px]" style={{ color: 'var(--foreground)' }}>
                        {entry.username}
                      </span>
                      <CopyButton value={entry.username} size={12} />
                    </div>
                  </td>

                  {/* Email */}
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1">
                      <span className="text-sm truncate max-w-[140px]" style={{ color: 'var(--foreground)' }}>
                        {entry.email}
                      </span>
                      <CopyButton value={entry.email} size={12} />
                    </div>
                  </td>

                  {/* Category */}
                  <td className="px-3 py-3">
                    <span
                      className="text-xs font-500 px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: 'var(--muted)', color: 'var(--muted-foreground)' }}
                    >
                      {entry.category}
                    </span>
                  </td>

                  {/* Tags */}
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1 flex-wrap max-w-[120px]">
                      {entry.tags.slice(0, 2).map((tag) => (
                        <span
                          key={`tag-${entry.id}-${tag}`}
                          className="text-[10px] px-1.5 py-0.5 rounded-full border"
                          style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
                        >
                          {tag}
                        </span>
                      ))}
                      {entry.tags.length > 2 && (
                        <span className="text-[10px]" style={{ color: 'var(--muted-foreground)' }}>+{entry.tags.length - 2}</span>
                      )}
                    </div>
                  </td>

                  {/* Password */}
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-mono" style={{ color: 'var(--foreground)', letterSpacing: revealed ? 'normal' : '0.05em' }}>
                        {revealed ? entry.password : maskPassword(entry.password)}
                      </span>
                      <button
                        onClick={() => toggleReveal(entry.id)}
                        className="p-1 rounded hover:bg-white/10 transition-colors flex-shrink-0"
                        title={revealed ? 'Hide password' : 'Reveal password'}
                      >
                        {revealed
                          ? <EyeOff size={12} style={{ color: 'var(--muted-foreground)' }} />
                          : <Eye size={12} style={{ color: 'var(--muted-foreground)' }} />
                        }
                      </button>
                      <CopyButton value={entry.password} size={12} />
                    </div>
                  </td>

                  {/* Strength */}
                  <td className="px-3 py-3">
                    <div className="w-24">
                      <StrengthMeter score={entry.strengthScore} compact />
                    </div>
                  </td>

                  {/* 2FA */}
                  <td className="px-3 py-3">
                    {entry.has2fa ? (
                      <div className="flex items-center gap-1">
                        <ShieldCheck size={14} style={{ color: 'var(--success)' }} />
                        <span className="text-xs font-500" style={{ color: 'var(--success)' }}>On</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <ShieldOff size={14} style={{ color: 'var(--muted-foreground)' }} />
                        <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Off</span>
                      </div>
                    )}
                  </td>

                  {/* Status */}
                  <td className="px-3 py-3">
                    <StatusBadge variant={statusVariant[entry.status] || 'muted'} label={entry.status} dot />
                  </td>

                  {/* Last updated */}
                  <td className="px-3 py-3">
                    <span className="text-xs whitespace-nowrap" style={{ color: 'var(--muted-foreground)' }}>
                      {entry.lastUpdated}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="px-3 py-3">
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => onEdit(entry)}
                        title="Edit entry"
                        className="p-1.5 rounded-lg hover:bg-white/10 transition-all active:scale-95"
                      >
                        <Edit3 size={14} style={{ color: 'var(--muted-foreground)' }} />
                      </button>
                      <button
                        onClick={() => onDelete(entry)}
                        title="Delete entry — this cannot be undone"
                        className="p-1.5 rounded-lg hover:bg-danger/20 transition-all active:scale-95"
                      >
                        <Trash2 size={14} style={{ color: 'var(--danger)' }} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div
        className="flex items-center justify-between px-4 py-3 border-t"
        style={{ borderColor: 'var(--border)' }}
      >
        <div className="flex items-center gap-2">
          <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Rows per page:</span>
          <select
            value={perPage}
            onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}
            className="text-xs rounded-lg px-2 py-1 border outline-none"
            style={{ backgroundColor: 'var(--input)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
          >
            {[10, 25, 50].map(n => (
              <option key={`perpage-${n}`} value={n}>{n}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1">
          <span className="text-xs mr-2 tabular-nums" style={{ color: 'var(--muted-foreground)' }}>
            {(page - 1) * perPage + 1}–{Math.min(page * perPage, sorted.length)} of {sorted.length}
          </span>
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-2.5 py-1 text-xs rounded-lg border transition-all hover:bg-white/5 disabled:opacity-40"
            style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
          >
            Prev
          </button>
          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map((p) => (
            <button
              key={`page-${p}`}
              onClick={() => setPage(p)}
              className={`w-7 h-7 text-xs rounded-lg border transition-all ${page === p ? 'bg-primary/20 border-primary/40' : 'hover:bg-white/5'}`}
              style={{ borderColor: page === p ? 'rgba(124,58,237,0.4)' : 'var(--border)', color: page === p ? 'var(--primary)' : 'var(--muted-foreground)' }}
            >
              {p}
            </button>
          ))}
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-2.5 py-1 text-xs rounded-lg border transition-all hover:bg-white/5 disabled:opacity-40"
            style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}