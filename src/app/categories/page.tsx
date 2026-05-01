'use client';
import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { FolderOpen, Plus, Pencil, Trash2, KeyRound, Globe, CreditCard, Wifi, User, ShieldCheck, MoreHorizontal, X, Check } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { useSettings } from '@/contexts/SettingsContext';

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  count: number;
  description: string;
}

const iconMap: Record<string, React.ReactNode> = {
  KeyRound: <KeyRound size={18} />,
  Globe: <Globe size={18} />,
  CreditCard: <CreditCard size={18} />,
  Wifi: <Wifi size={18} />,
  User: <User size={18} />,
  ShieldCheck: <ShieldCheck size={18} />,
  FolderOpen: <FolderOpen size={18} />,
};

const colorOptions = [
  { label: 'Purple', value: '#7C3AED' },
  { label: 'Blue', value: '#3B82F6' },
  { label: 'Cyan', value: '#06B6D4' },
  { label: 'Green', value: '#10B981' },
  { label: 'Yellow', value: '#F59E0B' },
  { label: 'Red', value: '#EF4444' },
  { label: 'Pink', value: '#EC4899' },
];

export default function CategoriesPage() {
  const { settings, setSettings } = useSettings();
  const baseCategories = settings.customCategories;
  const [categories, setCategories] = useState<Category[]>([]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function loadCounts() {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) return;

      const { data, error } = await supabase
        .from('vault_entries')
        .select('category')
        .eq('user_id', userId);

      if (!error && data && mounted) {
        const counts: Record<string, number> = {};
        data.forEach((row: { category: string }) => {
          counts[row.category] = (counts[row.category] || 0) + 1;
        });

        setCategories(baseCategories.map(cat => ({
          ...cat,
          count: counts[cat.name] || 0
        })));
      } else if (mounted) {
        setCategories(baseCategories.map(cat => ({ ...cat, count: 0 })));
      }
    }
    loadCounts();
    return () => { mounted = false; };
  }, [baseCategories]);
  const [editId, setEditId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formColor, setFormColor] = useState('#7C3AED');
  const [formIcon, setFormIcon] = useState('FolderOpen');
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  function openAdd() {
    setEditId(null);
    setFormName('');
    setFormDesc('');
    setFormColor('#7C3AED');
    setFormIcon('FolderOpen');
    setShowForm(true);
  }

  function openEdit(cat: Category) {
    setEditId(cat.id);
    setFormName(cat.name);
    setFormDesc(cat.description);
    setFormColor(cat.color);
    setFormIcon(cat.icon);
    setShowForm(true);
    setMenuOpen(null);
  }

  function handleSave() {
    if (!formName.trim()) return;
    if (editId) {
      setSettings(prev => ({
        ...prev,
        customCategories: prev.customCategories.map(c => 
          c.id === editId ? { ...c, name: formName, description: formDesc, color: formColor, icon: formIcon } : c
        )
      }));
    } else {
      const newCat = { id: Date.now().toString(), name: formName, description: formDesc, color: formColor, icon: formIcon };
      setSettings(prev => ({
        ...prev,
        customCategories: [...prev.customCategories, newCat]
      }));
    }
    setShowForm(false);
  }

  function handleDelete(id: string) {
    setSettings(prev => ({
      ...prev,
      customCategories: prev.customCategories.filter(c => c.id !== id)
    }));
    setMenuOpen(null);
  }

  const totalPasswords = categories.reduce((a, c) => a + c.count, 0);

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--primary)', opacity: 0.9 }}>
              <FolderOpen size={20} color="white" />
            </div>
            <div>
              <h1 className="text-2xl font-700 tracking-tight" style={{ color: 'var(--foreground)' }}>Categories</h1>
              <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>{categories.length} categories · {totalPasswords} total passwords</p>
            </div>
          </div>
          <button
            onClick={openAdd}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-600 transition-all hover:opacity-90 active:scale-95"
            style={{ backgroundColor: 'var(--primary)', color: 'white' }}
          >
            <Plus size={16} />
            New Category
          </button>
        </div>

        {/* Form */}
        {showForm && (
          <div className="glass-card rounded-2xl p-5 animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-600" style={{ color: 'var(--foreground)' }}>{editId ? 'Edit Category' : 'New Category'}</h2>
              <button onClick={() => setShowForm(false)} className="p-1.5 rounded-lg hover:bg-white/10 transition-colors">
                <X size={16} style={{ color: 'var(--muted-foreground)' }} />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-600 mb-1.5" style={{ color: 'var(--muted-foreground)' }}>Category Name</label>
                <input
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="e.g. Social Media"
                  className="w-full px-3 py-2 rounded-xl text-sm border outline-none focus:ring-2 focus:ring-primary/40"
                  style={{ backgroundColor: 'var(--input)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-600 mb-1.5" style={{ color: 'var(--muted-foreground)' }}>Description</label>
                <input
                  value={formDesc}
                  onChange={e => setFormDesc(e.target.value)}
                  placeholder="Short description"
                  className="w-full px-3 py-2 rounded-xl text-sm border outline-none focus:ring-2 focus:ring-primary/40"
                  style={{ backgroundColor: 'var(--input)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                />
              </div>
              <div>
                <label className="block text-xs font-600 mb-1.5" style={{ color: 'var(--muted-foreground)' }}>Color</label>
                <div className="flex gap-2 flex-wrap">
                  {colorOptions.map(c => (
                    <button
                      key={c.value}
                      onClick={() => setFormColor(c.value)}
                      className="w-7 h-7 rounded-full border-2 transition-all"
                      style={{ backgroundColor: c.value, borderColor: formColor === c.value ? 'white' : 'transparent' }}
                      title={c.label}
                    />
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-600 mb-1.5" style={{ color: 'var(--muted-foreground)' }}>Icon</label>
                <div className="flex gap-2 flex-wrap">
                  {Object.keys(iconMap).map(k => (
                    <button
                      key={k}
                      onClick={() => setFormIcon(k)}
                      className="w-9 h-9 rounded-xl flex items-center justify-center border transition-all"
                      style={{
                        borderColor: formIcon === k ? 'var(--primary)' : 'var(--border)',
                        backgroundColor: formIcon === k ? 'var(--primary)' : 'var(--muted)',
                        color: formIcon === k ? 'white' : 'var(--muted-foreground)',
                      }}
                    >
                      {iconMap[k]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <button onClick={() => setShowForm(false)} className="px-4 py-2 rounded-xl text-sm font-500 border transition-all hover:bg-white/5" style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}>Cancel</button>
              <button onClick={handleSave} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-600 transition-all hover:opacity-90" style={{ backgroundColor: 'var(--primary)', color: 'white' }}>
                <Check size={14} /> Save
              </button>
            </div>
          </div>
        )}

        {/* Categories grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map(cat => (
            <div key={cat.id} className="glass-card rounded-2xl p-5 relative group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ backgroundColor: cat.color + '22', color: cat.color }}>
                  {iconMap[cat.icon] ?? <FolderOpen size={18} />}
                </div>
                <div className="relative">
                  <button
                    onClick={() => setMenuOpen(menuOpen === cat.id ? null : cat.id)}
                    className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-white/10 transition-all"
                  >
                    <MoreHorizontal size={16} style={{ color: 'var(--muted-foreground)' }} />
                  </button>
                  {menuOpen === cat.id && (
                    <div className="absolute right-0 top-8 z-10 w-36 rounded-xl border shadow-xl py-1 animate-scale-in" style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}>
                      <button onClick={() => openEdit(cat)} className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-white/5 transition-colors" style={{ color: 'var(--foreground)' }}>
                        <Pencil size={13} /> Edit
                      </button>
                      <button onClick={() => handleDelete(cat.id)} className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-danger/10 transition-colors" style={{ color: 'var(--danger)' }}>
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <h3 className="font-600 text-base mb-1" style={{ color: 'var(--foreground)' }}>{cat.name}</h3>
              <p className="text-xs mb-3 line-clamp-2" style={{ color: 'var(--muted-foreground)' }}>{cat.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs font-600 px-2 py-1 rounded-lg" style={{ backgroundColor: cat.color + '22', color: cat.color }}>
                  {cat.count} passwords
                </span>
                <div className="h-1 flex-1 mx-3 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--muted)' }}>
                  <div className="h-full rounded-full" style={{ width: `${totalPasswords > 0 ? Math.min((cat.count / totalPasswords) * 100, 100) : 0}%`, backgroundColor: cat.color }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
