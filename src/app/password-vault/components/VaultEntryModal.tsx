'use client';
import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, X, Wand2, Globe, User, Mail, Lock, FileText, Tag, ShieldCheck, ChevronDown } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import StrengthMeter from '@/components/ui/StrengthMeter';
import { VaultEntry } from './vaultData';
import { useSettings } from '@/contexts/SettingsContext';

interface VaultEntryModalProps {
  open: boolean;
  entry: VaultEntry | null;
  onClose: () => void;
  onSave: (entry: VaultEntry) => Promise<void> | void;
  onOpenGenerator: () => void;
}

interface FormData {
  siteName: string;
  siteUrl: string;
  username: string;
  email: string;
  password: string;
  category: string;
  notes: string;
  totpSecret: string;
  isFavorite: boolean;
}

function getScore(pw: string): number {
  if (!pw) return 0;
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 14) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(s, 4);
}

function getStrengthLabel(score: number): VaultEntry['strengthLabel'] {
  return (['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'] as const)[Math.min(score, 4)];
}

export default function VaultEntryModal({ open, entry, onClose, onSave, onOpenGenerator }: VaultEntryModalProps) {
  const { settings, setSettings } = useSettings();
  const allCategories = settings.customCategories.map(c => c.name);
  const allTags = settings.customTags.map(t => t.name);

  const [activeTab, setActiveTab] = useState<'basic' | 'security' | 'totp' | 'notes'>('basic');
  const [showPassword, setShowPassword] = useState(false);
  const [tagDropdownOpen, setTagDropdownOpen] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customFields, setCustomFields] = useState<Array<{ label: string; value: string }>>([]);
  const [newTagInput, setNewTagInput] = useState('');
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<FormData>({
    defaultValues: {
      siteName: '', siteUrl: '', username: '', email: '',
      password: '', category: 'Work', notes: '', totpSecret: '', isFavorite: false,
    },
  });

  const passwordValue = watch('password', '');
  const passwordScore = getScore(passwordValue);

  useEffect(() => {
    if (open && entry) {
      reset({
        siteName: entry.siteName,
        siteUrl: entry.siteUrl,
        username: entry.username,
        email: entry.email,
        password: entry.password,
        category: entry.category,
        notes: entry.notes || '',
        totpSecret: entry.totpSecret || '',
        isFavorite: entry.isFavorite,
      });
      setSelectedTags(entry.tags);
      setCustomFields(entry.customFields || []);
    } else if (open && !entry) {
      reset({ siteName: '', siteUrl: '', username: '', email: '', password: '', category: 'Work', notes: '', totpSecret: '', isFavorite: false });
      setSelectedTags([]);
      setCustomFields([]);
    }
    setActiveTab('basic');
  }, [open, entry, reset]);

  function toggleTag(tag: string) {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  }

  function addCustomField() {
    setCustomFields(prev => [...prev, { label: '', value: '' }]);
  }

  function updateCustomField(idx: number, key: 'label' | 'value', val: string) {
    setCustomFields(prev => {
      const next = [...prev];
      next[idx] = { ...next[idx], [key]: val };
      return next;
    });
  }

  function removeCustomField(idx: number) {
    setCustomFields(prev => prev.filter((_, i) => i !== idx));
  }

  async function onSubmit(data: FormData) {
    setSaving(true);
    // Backend integration point: POST/PUT /api/vault/entries
    await new Promise(r => setTimeout(r, 700));
    const score = getScore(data.password);
    const saved: VaultEntry = {
      id: entry?.id || `entry-${Date.now()}`,
      siteName: data.siteName,
      siteUrl: data.siteUrl,
      username: data.username,
      email: data.email,
      password: data.password,
      category: data.category,
      tags: selectedTags,
      strengthScore: score,
      strengthLabel: getStrengthLabel(score),
      status: score < 2 ? 'Weak' : 'Active',
      has2fa: !!data.totpSecret,
      totpSecret: data.totpSecret || undefined,
      notes: data.notes || undefined,
      customFields: customFields.filter(f => f.label),
      lastUpdated: 'Apr 30, 2026',
      isFavorite: data.isFavorite,
    };
    await onSave(saved);
    setSaving(false);
  }

  const tabs = [
    { id: 'basic' as const, label: 'Basic Info', icon: Globe },
    { id: 'security' as const, label: 'Security', icon: Lock },
    { id: 'totp' as const, label: '2FA / TOTP', icon: ShieldCheck },
    { id: 'notes' as const, label: 'Notes & Fields', icon: FileText },
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={entry ? `Edit: ${entry.siteName}` : 'Add New Password'}
      subtitle={entry ? 'Update credential details and security settings' : 'Store a new credential securely in your vault'}
      size="lg"
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        {/* Tabs */}
        <div className="flex border-b px-6" style={{ borderColor: 'var(--border)' }}>
          {tabs.map((tab) => (
            <button
              key={`tab-${tab.id}`}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-3 text-sm font-500 border-b-2 transition-all -mb-px ${
                activeTab === tab.id ? 'border-primary' : 'border-transparent hover:border-border'
              }`}
              style={{ color: activeTab === tab.id ? 'var(--primary)' : 'var(--muted-foreground)' }}
            >
              <tab.icon size={14} />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          ))}
        </div>

        <div className="px-6 py-5 space-y-4">
          {/* Basic Info Tab */}
          {activeTab === 'basic' && (
            <div className="space-y-4 animate-slide-up">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-500 mb-1.5" style={{ color: 'var(--foreground)' }}>
                    Site / App name <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <div className="relative">
                    <Globe size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
                    <input
                      type="text"
                      placeholder="e.g. GitHub"
                      {...register('siteName', { required: 'Site name is required' })}
                      className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border outline-none transition-all"
                      style={{ backgroundColor: 'var(--input)', borderColor: errors.siteName ? 'var(--danger)' : 'var(--border)', color: 'var(--foreground)' }}
                    />
                  </div>
                  {errors.siteName && <p className="text-xs mt-1" style={{ color: 'var(--danger)' }}>{errors.siteName.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-500 mb-1.5" style={{ color: 'var(--foreground)' }}>Website URL</label>
                  <input
                    type="url"
                    placeholder="https://github.com"
                    {...register('siteUrl')}
                    className="w-full px-3 py-2.5 text-sm rounded-xl border outline-none transition-all"
                    style={{ backgroundColor: 'var(--input)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-500 mb-1.5" style={{ color: 'var(--foreground)' }}>Username</label>
                  <div className="relative">
                    <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
                    <input
                      type="text"
                      placeholder="your_username"
                      {...register('username')}
                      className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border outline-none transition-all"
                      style={{ backgroundColor: 'var(--input)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-500 mb-1.5" style={{ color: 'var(--foreground)' }}>Email address</label>
                  <div className="relative">
                    <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
                    <input
                      type="email"
                      placeholder="you@example.com"
                      {...register('email')}
                      className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border outline-none transition-all"
                      style={{ backgroundColor: 'var(--input)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-500 mb-1.5" style={{ color: 'var(--foreground)' }}>Category</label>
                <select
                  {...register('category')}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border outline-none transition-all"
                  style={{ backgroundColor: 'var(--input)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                >
                  {allCategories.map((cat) => (
                    <option key={`opt-cat-${cat}`} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Tags */}
              <div className="relative">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Tag size={13} style={{ color: 'var(--muted-foreground)' }} />
                  <label className="text-sm font-500" style={{ color: 'var(--foreground)' }}>Tags</label>
                </div>
                
                {/* Custom Dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setTagDropdownOpen(!tagDropdownOpen)}
                    className="w-full px-3 py-2.5 text-sm rounded-xl border flex items-center justify-between transition-all"
                    style={{ backgroundColor: 'var(--input)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                  >
                    <span className="truncate" style={{ color: selectedTags.length ? 'var(--foreground)' : 'var(--muted-foreground)' }}>
                      {selectedTags.length > 0 ? `${selectedTags.length} tag(s) selected` : 'Select tags...'}
                    </span>
                    <ChevronDown size={16} style={{ color: 'var(--muted-foreground)', transform: tagDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                  </button>

                  {tagDropdownOpen && (
                    <div className="absolute top-full left-0 w-full mt-1.5 rounded-xl border shadow-xl z-20 py-1 max-h-48 overflow-y-auto animate-scale-in" style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}>
                      {allTags.length === 0 ? (
                        <div className="px-3 py-2 text-xs" style={{ color: 'var(--muted-foreground)' }}>No tags available</div>
                      ) : (
                        allTags.map((tag) => (
                          <label key={`opt-tag-${tag}`} className="flex items-center gap-2 px-3 py-2 hover:bg-white/5 cursor-pointer transition-colors">
                            <input
                              type="checkbox"
                              checked={selectedTags.includes(tag)}
                              onChange={() => toggleTag(tag)}
                              className="w-4 h-4 rounded accent-primary"
                            />
                            <span className="text-sm font-500" style={{ color: 'var(--foreground)' }}>{tag}</span>
                          </label>
                        ))
                      )}
                      
                      <div className="px-3 py-2 border-t mt-1" style={{ borderColor: 'var(--border)' }}>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newTagInput}
                            onChange={(e) => setNewTagInput(e.target.value)}
                            placeholder="Add custom tag..."
                            className="flex-1 px-3 py-1.5 text-xs rounded-lg border outline-none transition-all"
                            style={{ backgroundColor: 'var(--input)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && newTagInput.trim()) {
                                e.preventDefault();
                                const tag = newTagInput.trim().toLowerCase();
                                if (!selectedTags.includes(tag)) toggleTag(tag);
                                if (!allTags.includes(tag)) {
                                  setSettings(prev => ({
                                    ...prev,
                                    customTags: [...prev.customTags, { id: Date.now().toString(), name: tag, color: '#7C3AED' }]
                                  }));
                                }
                                setNewTagInput('');
                              }
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (newTagInput.trim()) {
                                const tag = newTagInput.trim().toLowerCase();
                                if (!selectedTags.includes(tag)) toggleTag(tag);
                                if (!allTags.includes(tag)) {
                                  setSettings(prev => ({
                                    ...prev,
                                    customTags: [...prev.customTags, { id: Date.now().toString(), name: tag, color: '#7C3AED' }]
                                  }));
                                }
                                setNewTagInput('');
                              }
                            }}
                            className="px-3 py-1.5 text-xs rounded-lg border transition-all hover:bg-white/5"
                            style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {selectedTags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {selectedTags.map(tag => (
                      <span
                        key={`selected-tag-${tag}`}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-500"
                        style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}
                      >
                        {tag}
                        <button type="button" onClick={() => toggleTag(tag)} className="hover:opacity-70 transition-opacity">
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" {...register('isFavorite')} className="w-4 h-4 rounded accent-primary" />
                <span className="text-sm" style={{ color: 'var(--muted-foreground)' }}>Pin to favorites (quick access)</span>
              </label>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="space-y-4 animate-slide-up">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-500" style={{ color: 'var(--foreground)' }}>
                    Password <span style={{ color: 'var(--danger)' }}>*</span>
                  </label>
                  <button
                    type="button"
                    onClick={onOpenGenerator}
                    className="flex items-center gap-1.5 text-xs font-500 transition-colors hover:opacity-70"
                    style={{ color: 'var(--primary)' }}
                  >
                    <Wand2 size={12} />
                    Generate strong password
                  </button>
                </div>
                <p className="text-xs mb-2" style={{ color: 'var(--muted-foreground)' }}>
                  Use at least 16 characters with uppercase, numbers, and symbols
                </p>
                <div className="relative">
                  <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter or generate a password"
                    {...register('password', { required: 'Password is required' })}
                    className="w-full pl-9 pr-10 py-2.5 text-sm rounded-xl border outline-none transition-all font-mono"
                    style={{ backgroundColor: 'var(--input)', borderColor: errors.password ? 'var(--danger)' : 'var(--border)', color: 'var(--foreground)' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                  >
                    {showPassword
                      ? <X size={14} style={{ color: 'var(--muted-foreground)' }} />
                      : <Lock size={14} style={{ color: 'var(--muted-foreground)' }} />
                    }
                  </button>
                </div>
                {errors.password && <p className="text-xs mt-1" style={{ color: 'var(--danger)' }}>{errors.password.message}</p>}

                {passwordValue && (
                  <div className="mt-3">
                    <StrengthMeter score={passwordScore} />
                    <div className="mt-2 grid grid-cols-2 gap-1.5">
                      {[
                        { label: '8+ characters', ok: passwordValue.length >= 8 },
                        { label: 'Uppercase letter', ok: /[A-Z]/.test(passwordValue) },
                        { label: 'Number', ok: /[0-9]/.test(passwordValue) },
                        { label: 'Symbol', ok: /[^A-Za-z0-9]/.test(passwordValue) },
                        { label: '14+ characters', ok: passwordValue.length >= 14 },
                      ].map((check) => (
                        <div key={`check-${check.label}`} className="flex items-center gap-1.5">
                          <span
                            className="w-3.5 h-3.5 rounded-full flex items-center justify-center text-[9px] font-700"
                            style={{
                              backgroundColor: check.ok ? 'var(--success-bg)' : 'var(--muted)',
                              color: check.ok ? 'var(--success)' : 'var(--muted-foreground)',
                            }}
                          >
                            {check.ok ? '✓' : '·'}
                          </span>
                          <span className="text-[11px]" style={{ color: check.ok ? 'var(--success)' : 'var(--muted-foreground)' }}>
                            {check.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TOTP Tab */}
          {activeTab === 'totp' && (
            <div className="space-y-4 animate-slide-up">
              <div
                className="flex items-start gap-3 p-3 rounded-xl border"
                style={{ backgroundColor: 'rgba(6,182,212,0.08)', borderColor: 'rgba(6,182,212,0.3)' }}
              >
                <ShieldCheck size={16} style={{ color: 'var(--accent)' }} className="mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-600" style={{ color: 'var(--accent)' }}>Two-Factor Authentication</p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                    Store your TOTP secret key here. PassVault will generate live 6-digit codes so you don&apos;t need a separate authenticator app.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-500 mb-1.5" style={{ color: 'var(--foreground)' }}>TOTP Secret Key</label>
                <p className="text-xs mb-2" style={{ color: 'var(--muted-foreground)' }}>
                  Find this in the app&apos;s 2FA setup page — it&apos;s usually shown as a QR code or a text key like &quot;JBSWY3DP...&quot;
                </p>
                <input
                  type="text"
                  placeholder="e.g. JBSWY3DPEHPK3PXP"
                  {...register('totpSecret')}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border outline-none transition-all font-mono uppercase"
                  style={{ backgroundColor: 'var(--input)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                />
              </div>
            </div>
          )}

          {/* Notes & Custom Fields Tab */}
          {activeTab === 'notes' && (
            <div className="space-y-4 animate-slide-up">
              <div>
                <label className="block text-sm font-500 mb-1.5" style={{ color: 'var(--foreground)' }}>Notes</label>
                <p className="text-xs mb-2" style={{ color: 'var(--muted-foreground)' }}>
                  Security hints, account details, or anything else you want to remember about this entry
                </p>
                <textarea
                  rows={4}
                  placeholder="Add private notes about this account..."
                  {...register('notes')}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border outline-none transition-all resize-none"
                  style={{ backgroundColor: 'var(--input)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-500" style={{ color: 'var(--foreground)' }}>Custom Fields</label>
                  <button
                    type="button"
                    onClick={addCustomField}
                    className="flex items-center gap-1 text-xs font-500 transition-colors hover:opacity-70"
                    style={{ color: 'var(--primary)' }}
                  >
                    <Plus size={12} />
                    Add field
                  </button>
                </div>
                <p className="text-xs mb-3" style={{ color: 'var(--muted-foreground)' }}>
                  Store extra info like account IDs, recovery codes, or PINs
                </p>
                {customFields.length === 0 && (
                  <p className="text-sm text-center py-4" style={{ color: 'var(--muted-foreground)' }}>
                    No custom fields yet — click &quot;Add field&quot; to create one
                  </p>
                )}
                <div className="space-y-2">
                  {customFields.map((field, idx) => (
                    <div key={`custom-field-${idx}`} className="flex gap-2 items-center">
                      <input
                        type="text"
                        value={field.label}
                        onChange={(e) => updateCustomField(idx, 'label', e.target.value)}
                        placeholder="Field name"
                        className="w-32 px-3 py-2 text-xs rounded-lg border outline-none"
                        style={{ backgroundColor: 'var(--input)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                      />
                      <input
                        type="text"
                        value={field.value}
                        onChange={(e) => updateCustomField(idx, 'value', e.target.value)}
                        placeholder="Value"
                        className="flex-1 px-3 py-2 text-xs rounded-lg border outline-none font-mono"
                        style={{ backgroundColor: 'var(--input)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                      />
                      <button
                        type="button"
                        onClick={() => removeCustomField(idx)}
                        className="p-1.5 rounded-lg hover:bg-danger/20 transition-colors"
                      >
                        <X size={13} style={{ color: 'var(--danger)' }} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t" style={{ borderColor: 'var(--border)' }}>
          <div className="flex gap-2">
            {tabs.map((tab, i) => (
              <button
                key={`dot-${tab.id}`}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-2 h-2 rounded-full transition-all ${activeTab === tab.id ? 'w-6' : ''}`}
                style={{ backgroundColor: activeTab === tab.id ? 'var(--primary)' : 'var(--border)' }}
              />
            ))}
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-500 rounded-xl border transition-all hover:bg-white/5"
              style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-5 py-2 text-sm font-600 rounded-xl transition-all duration-150 active:scale-95 disabled:opacity-60 shadow-glow-primary"
              style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}
            >
              {saving ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : (
                entry ? 'Update Entry' : 'Save to Vault'
              )}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}