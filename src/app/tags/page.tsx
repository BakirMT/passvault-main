'use client';
import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { Tag, Plus, X, Check, Pencil, Trash2 } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { useSettings } from '@/contexts/SettingsContext';

interface TagItem {
  id: string;
  name: string;
  color: string;
  count: number;
}

const colorOptions = [
  '#7C3AED', '#3B82F6', '#06B6D4', '#10B981',
  '#F59E0B', '#EF4444', '#EC4899', '#8B5CF6',
  '#14B8A6', '#F97316',
];

export default function TagsPage() {
  const { settings, setSettings } = useSettings();
  const baseTags = settings.customTags;
  const [tags, setTags] = useState<TagItem[]>([]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function loadCounts() {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) return;

      const { data, error } = await supabase
        .from('vault_entries')
        .select('tags')
        .eq('user_id', userId);

      if (!error && data && mounted) {
        const counts: Record<string, number> = {};
        data.forEach((row: { tags: string[] | null }) => {
          if (row.tags && Array.isArray(row.tags)) {
            row.tags.forEach(tag => {
              counts[tag] = (counts[tag] || 0) + 1;
            });
          }
        });

        setTags(baseTags.map(t => ({
          ...t,
          count: counts[t.name] || 0
        })));
      } else if (mounted) {
        setTags(baseTags.map(t => ({ ...t, count: 0 })));
      }
    }
    loadCounts();
    return () => { mounted = false; };
  }, [baseTags]);
  const [editId, setEditId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formColor, setFormColor] = useState('#7C3AED');
  const [search, setSearch] = useState('');

  function openAdd() {
    setEditId(null);
    setFormName('');
    setFormColor('#7C3AED');
    setShowForm(true);
  }

  function openEdit(tag: TagItem) {
    setEditId(tag.id);
    setFormName(tag.name);
    setFormColor(tag.color);
    setShowForm(true);
  }

  function handleSave() {
    if (!formName.trim()) return;
    if (editId) {
      setSettings(prev => ({
        ...prev,
        customTags: prev.customTags.map(t =>
          t.id === editId ? { ...t, name: formName.toLowerCase().replace(/\s+/g, '-'), color: formColor } : t
        )
      }));
    } else {
      const newTag = { id: Date.now().toString(), name: formName.toLowerCase().replace(/\s+/g, '-'), color: formColor };
      setSettings(prev => ({
        ...prev,
        customTags: [...prev.customTags, newTag]
      }));
    }
    setShowForm(false);
  }

  function handleDelete(id: string) {
    setSettings(prev => ({
      ...prev,
      customTags: prev.customTags.filter(t => t.id !== id)
    }));
  }

  const filtered = tags.filter(t => t.name.includes(search.toLowerCase()));
  const totalTagged = tags.reduce((a, t) => a + t.count, 0);

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--primary)', opacity: 0.9 }}>
              <Tag size={20} color="white" />
            </div>
            <div>
              <h1 className="text-2xl font-700 tracking-tight" style={{ color: 'var(--foreground)' }}>Tags</h1>
              <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>{tags.length} tags · {totalTagged} tagged passwords</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search tags..."
              className="px-3 py-2 rounded-xl text-sm border outline-none focus:ring-2 focus:ring-primary/40 w-44"
              style={{ backgroundColor: 'var(--input)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
            />
            <button
              onClick={openAdd}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-600 transition-all hover:opacity-90 active:scale-95"
              style={{ backgroundColor: 'var(--primary)', color: 'white' }}
            >
              <Plus size={16} />
              New Tag
            </button>
          </div>
        </div>

        {/* Form */}
        {showForm && (
          <div className="glass-card rounded-2xl p-5 animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-600" style={{ color: 'var(--foreground)' }}>{editId ? 'Edit Tag' : 'New Tag'}</h2>
              <button onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors">
                <X size={16} style={{ color: 'var(--muted-foreground)' }} />
              </button>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 items-start">
              <div className="flex-1">
                <label className="block text-xs font-600 mb-1.5" style={{ color: 'var(--muted-foreground)' }}>Tag Name</label>
                <input
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="e.g. important"
                  className="w-full px-3 py-2 rounded-xl text-sm border outline-none focus:ring-2 focus:ring-primary/40"
                  style={{ backgroundColor: 'var(--input)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                />
                <p className="text-[11px] mt-1" style={{ color: 'var(--muted-foreground)' }}>Spaces will be replaced with hyphens</p>
              </div>
              <div>
                <label className="block text-xs font-600 mb-1.5" style={{ color: 'var(--muted-foreground)' }}>Color</label>
                <div className="flex gap-2 flex-wrap max-w-[200px]">
                  {colorOptions.map(c => (
                    <button
                      key={c}
                      onClick={() => setFormColor(c)}
                      className="w-7 h-7 rounded-full border-2 transition-all"
                      style={{ backgroundColor: c, borderColor: formColor === c ? 'white' : 'transparent' }}
                    />
                  ))}
                </div>
              </div>
              <div className="flex items-end gap-2 pt-5">
                <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl text-sm font-500 border transition-all hover:bg-white/5" style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}>Cancel</button>
                <button onClick={handleSave} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-600 transition-all hover:opacity-90" style={{ backgroundColor: 'var(--primary)', color: 'white' }}>
                  <Check size={14} /> Save
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tags cloud + list */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Tag cloud */}
          <div className="lg:col-span-2 glass-card rounded-2xl p-5">
            <p className="text-xs font-600 uppercase tracking-wider mb-4" style={{ color: 'var(--muted-foreground)' }}>All Tags</p>
            {filtered.length === 0 ? (
              <p className="text-sm text-center py-8" style={{ color: 'var(--muted-foreground)' }}>No tags found</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {filtered.map(tag => (
                  <div
                    key={tag.id}
                    className="group flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-500 transition-all"
                    style={{ backgroundColor: tag.color + '22', color: tag.color, border: `1px solid ${tag.color}44` }}
                  >
                    <Tag size={12} />
                    <span>{tag.name}</span>
                    <span className="text-[11px] opacity-70 ml-0.5">({tag.count})</span>
                    <div className="flex items-center gap-0.5 ml-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openEdit(tag)} className="p-0.5 rounded hover:bg-white/20 transition-colors">
                        <Pencil size={10} />
                      </button>
                      <button onClick={() => handleDelete(tag.id)} className="p-0.5 rounded hover:bg-white/20 transition-colors">
                        <X size={10} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top tags list */}
          <div className="glass-card rounded-2xl p-5">
            <p className="text-xs font-600 uppercase tracking-wider mb-4" style={{ color: 'var(--muted-foreground)' }}>Most Used</p>
            <div className="space-y-2">
              {[...tags].sort((a, b) => b.count - a.count).slice(0, 8).map((tag, i, arr) => (
                <div key={tag.id} className="flex items-center gap-3">
                  <span className="text-xs tabular-nums w-4" style={{ color: 'var(--muted-foreground)' }}>{i + 1}</span>
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: tag.color }} />
                  <span className="text-sm flex-1 truncate" style={{ color: 'var(--foreground)' }}>{tag.name}</span>
                  <span className="text-xs font-600 tabular-nums" style={{ color: 'var(--muted-foreground)' }}>{tag.count}</span>
                  <div className="w-16 h-1 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--muted)' }}>
                    <div className="h-full rounded-full" style={{ width: `${arr[0]?.count > 0 ? (tag.count / arr[0].count) * 100 : 0}%`, backgroundColor: tag.color }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b" style={{ borderColor: 'var(--border)' }}>
            <p className="text-sm font-600" style={{ color: 'var(--foreground)' }}>All Tags ({filtered.length})</p>
          </div>
          <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
            {filtered.map(tag => (
              <div key={tag.id} className="flex items-center gap-4 px-5 py-3 hover:bg-white/3 transition-colors group">
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: tag.color }} />
                <span className="flex-1 text-sm font-500" style={{ color: 'var(--foreground)' }}>{tag.name}</span>
                <span className="text-xs tabular-nums" style={{ color: 'var(--muted-foreground)' }}>{tag.count} passwords</span>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => openEdit(tag)} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors">
                    <Pencil size={13} style={{ color: 'var(--muted-foreground)' }} />
                  </button>
                  <button onClick={() => handleDelete(tag.id)} className="p-1.5 rounded-lg hover:bg-danger/10 transition-colors">
                    <Trash2 size={13} style={{ color: 'var(--danger)' }} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
