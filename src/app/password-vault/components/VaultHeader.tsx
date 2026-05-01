'use client';
import React from 'react';
import { Search, Plus, Wand2, SlidersHorizontal, Trash2, X } from 'lucide-react';
import { ActiveFilter } from './VaultScreen';

interface VaultHeaderProps {
  totalCount: number;
  onAdd: () => void;
  onGenerator: () => void;
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
  filters: ActiveFilter;
  onSearchChange: (s: string) => void;
  selectedCount: number;
  onBulkDelete: () => void;
}

export default function VaultHeader({
  totalCount,
  onAdd,
  onGenerator,
  onToggleSidebar,
  filters,
  onSearchChange,
  selectedCount,
  onBulkDelete,
}: VaultHeaderProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-600" style={{ color: 'var(--foreground)' }}>Password Vault</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
            {totalCount} {totalCount === 1 ? 'entry' : 'entries'} stored securely
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onGenerator}
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-500 border transition-all hover:bg-white/5"
            style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
          >
            <Wand2 size={15} />
            <span className="hidden sm:inline">Generator</span>
          </button>
          <button
            onClick={onAdd}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-600 transition-all duration-150 active:scale-95 shadow-glow-primary"
            style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}
          >
            <Plus size={16} />
            Add Password
          </button>
        </div>
      </div>

      {/* Search + filter toggle */}
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleSidebar}
          className="p-2.5 rounded-xl border transition-all hover:bg-white/5 flex-shrink-0"
          style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
          title="Toggle filters"
        >
          <SlidersHorizontal size={16} />
        </button>
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
          <input
            type="text"
            placeholder="Search by site, username, or email..."
            value={filters.search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border outline-none transition-all"
            style={{ backgroundColor: 'var(--input)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
          />
          {filters.search && (
            <button
              onClick={() => onSearchChange('')}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <X size={14} style={{ color: 'var(--muted-foreground)' }} />
            </button>
          )}
        </div>
      </div>

      {/* Bulk action bar */}
      {selectedCount > 0 && (
        <div
          className="flex items-center justify-between px-4 py-2.5 rounded-xl border animate-slide-up"
          style={{ backgroundColor: 'rgba(124,58,237,0.1)', borderColor: 'rgba(124,58,237,0.3)' }}
        >
          <p className="text-sm font-500" style={{ color: 'var(--primary)' }}>
            {selectedCount} {selectedCount === 1 ? 'entry' : 'entries'} selected
          </p>
          <button
            onClick={onBulkDelete}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-600 transition-all hover:opacity-80"
            style={{ backgroundColor: 'var(--danger)', color: '#fff' }}
          >
            <Trash2 size={12} />
            Delete Selected
          </button>
        </div>
      )}
    </div>
  );
}