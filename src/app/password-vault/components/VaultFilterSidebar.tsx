'use client';
import React from 'react';
import { X, Tag, FolderOpen, ShieldCheck, Zap } from 'lucide-react';
import { ActiveFilter } from './VaultScreen';
import { VaultEntry } from './vaultData';
import { useSettings } from '@/contexts/SettingsContext';

interface VaultFilterSidebarProps {
  filters: ActiveFilter;
  onChange: (f: ActiveFilter) => void;
  entries: VaultEntry[];
  onClose: () => void;
}

const strengthOptions = ['all', 'Strong', 'Good', 'Fair', 'Weak', 'Very Weak'];

export default function VaultFilterSidebar({ filters, onChange, entries, onClose }: VaultFilterSidebarProps) {
  const { settings } = useSettings();
  const allCategories = settings.customCategories.map(c => c.name);
  const allTags = settings.customTags.map(t => t.name);

  function setCategory(cat: string) {
    onChange({ ...filters, category: cat });
  }

  function toggleTag(tag: string) {
    const next = filters.tags.includes(tag)
      ? filters.tags.filter(t => t !== tag)
      : [...filters.tags, tag];
    onChange({ ...filters, tags: next });
  }

  function setStrength(s: string) {
    onChange({ ...filters, strength: s });
  }

  function set2fa(v: string) {
    onChange({ ...filters, has2fa: v });
  }

  function clearAll() {
    onChange({ search: filters.search, category: 'all', tags: [], strength: 'all', has2fa: 'all' });
  }

  const activeFilterCount = [
    filters.category !== 'all',
    filters.tags.length > 0,
    filters.strength !== 'all',
    filters.has2fa !== 'all',
  ].filter(Boolean).length;

  // Count per category
  const categoryCounts = allCategories.reduce<Record<string, number>>((acc, cat) => {
    acc[cat] = entries.filter(e => e.category === cat).length;
    return acc;
  }, {});

  return (
    <div
      className="w-56 flex-shrink-0 rounded-xl border overflow-y-auto scrollbar-thin h-fit sticky top-0"
      style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2">
          <p className="text-sm font-600" style={{ color: 'var(--foreground)' }}>Filters</p>
          {activeFilterCount > 0 && (
            <span
              className="text-[10px] font-700 px-1.5 py-0.5 rounded-full"
              style={{ backgroundColor: 'var(--primary)', color: 'white' }}
            >
              {activeFilterCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          {activeFilterCount > 0 && (
            <button
              onClick={clearAll}
              className="text-xs font-500 hover:opacity-70 transition-opacity"
              style={{ color: 'var(--primary)' }}
            >
              Clear
            </button>
          )}
          <button onClick={onClose} className="p-1 rounded hover:bg-white/10 transition-colors">
            <X size={14} style={{ color: 'var(--muted-foreground)' }} />
          </button>
        </div>
      </div>

      <div className="p-3 space-y-5">
        {/* Category */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <FolderOpen size={13} style={{ color: 'var(--muted-foreground)' }} />
            <p className="text-[11px] font-600 uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>Category</p>
          </div>
          <div className="space-y-0.5">
            <button
              onClick={() => setCategory('all')}
              className={`flex items-center justify-between w-full px-2.5 py-1.5 rounded-lg text-xs font-500 transition-all ${filters.category === 'all' ? 'bg-primary/15 text-primary' : 'hover:bg-white/5'}`}
              style={{ color: filters.category === 'all' ? 'var(--primary)' : 'var(--muted-foreground)' }}
            >
              <span>All Categories</span>
              <span className="tabular-nums">{entries.length}</span>
            </button>
            {allCategories.map((cat) => (
              <button
                key={`filter-cat-${cat}`}
                onClick={() => setCategory(cat)}
                className={`flex items-center justify-between w-full px-2.5 py-1.5 rounded-lg text-xs font-500 transition-all ${filters.category === cat ? 'bg-primary/15' : 'hover:bg-white/5'}`}
                style={{ color: filters.category === cat ? 'var(--primary)' : 'var(--muted-foreground)' }}
              >
                <span>{cat}</span>
                <span className="tabular-nums">{categoryCounts[cat] || 0}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Tags */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <Tag size={13} style={{ color: 'var(--muted-foreground)' }} />
            <p className="text-[11px] font-600 uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>Tags</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {allTags.slice(0, 12).map((tag) => (
              <button
                key={`filter-tag-${tag}`}
                onClick={() => toggleTag(tag)}
                className={`px-2 py-0.5 rounded-full text-[11px] font-500 transition-all border ${
                  filters.tags.includes(tag)
                    ? 'border-primary/50 bg-primary/15' :'border-transparent bg-white/5 hover:bg-white/10'
                }`}
                style={{ color: filters.tags.includes(tag) ? 'var(--primary)' : 'var(--muted-foreground)' }}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Strength */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <Zap size={13} style={{ color: 'var(--muted-foreground)' }} />
            <p className="text-[11px] font-600 uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>Strength</p>
          </div>
          <div className="space-y-0.5">
            {strengthOptions.map((s) => (
              <button
                key={`filter-strength-${s}`}
                onClick={() => setStrength(s)}
                className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-500 transition-all ${filters.strength === s ? 'bg-primary/15' : 'hover:bg-white/5'}`}
                style={{ color: filters.strength === s ? 'var(--primary)' : 'var(--muted-foreground)' }}
              >
                {s === 'all' ? 'All Strengths' : s}
              </button>
            ))}
          </div>
        </div>

        {/* 2FA */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <ShieldCheck size={13} style={{ color: 'var(--muted-foreground)' }} />
            <p className="text-[11px] font-600 uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>2FA Status</p>
          </div>
          <div className="space-y-0.5">
            {[
              { value: 'all', label: 'All entries' },
              { value: 'yes', label: '2FA enabled' },
              { value: 'no', label: 'No 2FA' },
            ].map((opt) => (
              <button
                key={`filter-2fa-${opt.value}`}
                onClick={() => set2fa(opt.value)}
                className={`flex items-center w-full px-2.5 py-1.5 rounded-lg text-xs font-500 transition-all ${filters.has2fa === opt.value ? 'bg-primary/15' : 'hover:bg-white/5'}`}
                style={{ color: filters.has2fa === opt.value ? 'var(--primary)' : 'var(--muted-foreground)' }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}