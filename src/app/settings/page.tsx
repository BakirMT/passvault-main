'use client';
import React, { useState, useEffect } from 'react';
import AppLayout from '@/components/AppLayout';
import { Settings, User, Shield, Bell, Palette, Database, Key, ChevronRight, Check, Moon, Sun, Layers } from 'lucide-react';
import { useSettings } from '@/contexts/SettingsContext';
import ConfirmModal from '@/components/ui/ConfirmModal';
import { supabase } from '@/lib/supabaseClient';

type ThemeType = 'dark' | 'light' | 'glass';

interface SettingToggleProps {
  label: string;
  description: string;
  value: boolean;
  onChange: (v: boolean) => void;
}

function SettingToggle({ label, description, value, onChange }: SettingToggleProps) {
  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex-1 mr-4">
        <p className="text-sm font-500" style={{ color: 'var(--foreground)' }}>{label}</p>
        <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>{description}</p>
      </div>
      <div
        onClick={() => onChange(!value)}
        className={`relative w-10 h-5 rounded-full transition-all duration-200 cursor-pointer flex-shrink-0 ${value ? 'bg-primary' : ''}`}
        style={!value ? { backgroundColor: 'var(--muted)' } : {}}
      >
        <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-200 ${value ? 'left-5' : 'left-0.5'}`} />
      </div>
    </div>
  );
}

const sections = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'advanced', label: 'Advanced', icon: Key },
];

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState('profile');
  const { theme, setTheme, profile, setProfile, settings, setSettings, updateProfileInSupabase } = useSettings();
  const [localProfile, setLocalProfile] = useState(profile);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmModal, setConfirmModal] = useState<{ open: boolean; type: 'clear' | 'delete' | null; loading: boolean }>({ open: false, type: null, loading: false });

  // Sync local input state with global profile when it loads
  useEffect(() => {
    setLocalProfile(profile);
  }, [profile]);

  function toggle(key: keyof typeof settings) {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  }

  async function handleSave() {
    setSaving(true);
    // Update name in Supabase if changed
    if (localProfile.name !== profile.name) {
      await updateProfileInSupabase(localProfile.name);
    }
    
    setSaved(true);
    setSaving(false);
    setTimeout(() => setSaved(false), 2000);
  }

  async function handleConfirmDangerAction() {
    if (!confirmModal.type) return;
    setConfirmModal(prev => ({ ...prev, loading: true }));

    try {
      if (confirmModal.type === 'clear') {
        const { data: userData } = await supabase.auth.getUser();
        if (userData.user) {
          // Clear All Data: deletes vault records but keeps account
          await supabase.from('vault_entries').delete().eq('user_id', userData.user.id);
        }
        
        // Reset custom categories and tags to default
        setSettings(prev => ({
          ...prev,
          customCategories: [
            { id: '1', name: 'Social Media', icon: 'Globe', color: '#3B82F6', description: 'Facebook, Twitter, Instagram and more' },
            { id: '2', name: 'Banking', icon: 'CreditCard', color: '#10B981', description: 'Bank accounts and financial services' },
            { id: '3', name: 'Work', icon: 'ShieldCheck', color: '#7C3AED', description: 'Work tools, VPNs, and corporate accounts' },
            { id: '4', name: 'Personal', icon: 'User', color: '#F59E0B', description: 'Personal accounts and subscriptions' },
            { id: '5', name: 'Network', icon: 'Wifi', color: '#06B6D4', description: 'Wi-Fi passwords and router credentials' },
            { id: '6', name: 'Passwords', icon: 'KeyRound', color: '#EC4899', description: 'General login credentials' },
          ],
          customTags: [
            { id: '1', name: 'important', color: '#EF4444' },
            { id: '2', name: 'work', color: '#7C3AED' },
            { id: '3', name: 'personal', color: '#3B82F6' },
            { id: '4', name: '2fa-enabled', color: '#10B981' },
            { id: '5', name: 'shared', color: '#F59E0B' },
            { id: '6', name: 'legacy', color: '#8B5CF6' },
            { id: '7', name: 'subscription', color: '#EC4899' },
            { id: '8', name: 'api-key', color: '#06B6D4' },
            { id: '9', name: 'social', color: '#F97316' },
            { id: '10', name: 'banking', color: '#14B8A6' },
          ]
        }));
      } else if (confirmModal.type === 'delete') {
        // Delete Account: completely remove user from database using RPC, sign out, and redirect
        await supabase.rpc('delete_user');
        localStorage.removeItem('masterPassword');
        await supabase.auth.signOut();
        window.location.href = '/';
      }
      
    } catch (err) {
      console.error(err);
    } finally {
      setConfirmModal({ open: false, type: null, loading: false });
    }
  }

  const themeOptions: { value: ThemeType; label: string; icon: React.ReactNode; desc: string }[] = [
    { value: 'dark', label: 'Dark', icon: <Moon size={16} />, desc: 'Deep purple dark mode' },
    { value: 'light', label: 'Light', icon: <Sun size={16} />, desc: 'Clean light interface' },
    { value: 'glass', label: 'Glass', icon: <Layers size={16} />, desc: 'Frosted glass aesthetic' },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--primary)', opacity: 0.9 }}>
            <Settings size={20} color="white" />
          </div>
          <div>
            <h1 className="text-2xl font-700 tracking-tight" style={{ color: 'var(--foreground)' }}>Settings</h1>
            <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>Manage your account, security, and preferences</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar nav */}
          <div className="glass-card rounded-2xl p-2 h-fit">
            {sections.map(s => (
              <button
                key={s.id}
                onClick={() => setActiveSection(s.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-500 transition-all ${activeSection === s.id ? 'bg-primary/15 text-primary' : 'hover:bg-white/5'}`}
                style={{ color: activeSection === s.id ? 'var(--primary)' : 'var(--muted-foreground)' }}
              >
                <s.icon size={16} />
                <span className="flex-1 text-left">{s.label}</span>
                <ChevronRight size={14} className={`transition-transform ${activeSection === s.id ? 'rotate-90' : ''}`} />
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="lg:col-span-3 glass-card rounded-2xl p-6">
            {activeSection === 'profile' && (
              <div className="space-y-5">
                <h2 className="text-base font-600" style={{ color: 'var(--foreground)' }}>Profile Information</h2>
                <div className="flex items-center gap-4 p-4 rounded-xl" style={{ backgroundColor: 'var(--muted)' }}>
                  <div className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-700" style={{ backgroundColor: 'var(--primary)', color: 'white' }}>
                    {localProfile.name ? localProfile.name.charAt(0).toUpperCase() : 'U'}
                  </div>
                  <div>
                    <p className="font-600" style={{ color: 'var(--foreground)' }}>{localProfile.name || 'User'}</p>
                    <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>{localProfile.email || 'No email'}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-600 mb-1.5" style={{ color: 'var(--muted-foreground)' }}>Display Name</label>
                    <input
                      value={localProfile.name}
                      onChange={e => setLocalProfile(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl text-sm border outline-none focus:ring-2 focus:ring-primary/40"
                      style={{ backgroundColor: 'var(--input)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-600 mb-1.5" style={{ color: 'var(--muted-foreground)' }}>Email Address</label>
                    <input
                      value={localProfile.email}
                      disabled
                      className="w-full px-3 py-2 rounded-xl text-sm border outline-none opacity-60 cursor-not-allowed"
                      style={{ backgroundColor: 'var(--input)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-600 mb-1.5" style={{ color: 'var(--muted-foreground)' }}>Master Password</label>
                  <input
                    type="password"
                    placeholder="Enter new master password"
                    className="w-full px-3 py-2 rounded-xl text-sm border outline-none focus:ring-2 focus:ring-primary/40"
                    style={{ backgroundColor: 'var(--input)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                  />
                </div>
              </div>
            )}

            {activeSection === 'appearance' && (
              <div className="space-y-5">
                <h2 className="text-base font-600" style={{ color: 'var(--foreground)' }}>Appearance</h2>
                <div>
                  <p className="text-xs font-600 uppercase tracking-wider mb-3" style={{ color: 'var(--muted-foreground)' }}>Theme</p>
                  <div className="grid grid-cols-3 gap-3">
                    {themeOptions.map(t => (
                      <button
                        key={t.value}
                        onClick={() => setTheme(t.value)}
                        className="p-4 rounded-xl border-2 text-left transition-all"
                        style={{ borderColor: theme === t.value ? 'var(--primary)' : 'var(--border)', backgroundColor: theme === t.value ? 'var(--primary)' + '15' : 'var(--muted)' }}
                      >
                        <div className="mb-2" style={{ color: theme === t.value ? 'var(--primary)' : 'var(--muted-foreground)' }}>{t.icon}</div>
                        <p className="text-sm font-600" style={{ color: 'var(--foreground)' }}>{t.label}</p>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>{t.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
                <div className="border-t pt-4" style={{ borderColor: 'var(--border)' }}>
                  <SettingToggle label="Compact View" description="Show more items with reduced spacing" value={settings.compactView} onChange={() => toggle('compactView')} />
                  <SettingToggle label="Show Password Strength" description="Display strength indicators in vault" value={settings.showStrength} onChange={() => toggle('showStrength')} />
                </div>
              </div>
            )}

            {activeSection === 'advanced' && (
              <div className="space-y-5">
                <h2 className="text-base font-600" style={{ color: 'var(--foreground)' }}>Advanced Settings</h2>
                <div className="p-4 rounded-xl border" style={{ borderColor: 'var(--danger)', backgroundColor: 'var(--danger-bg)' }}>
                  <p className="text-sm font-600 mb-1" style={{ color: 'var(--danger)' }}>Danger Zone</p>
                  <p className="text-xs mb-3" style={{ color: 'var(--muted-foreground)' }}>These actions are irreversible. Proceed with caution.</p>
                  <div className="flex flex-wrap gap-2">
                    <button 
                      onClick={() => setConfirmModal({ open: true, type: 'clear', loading: false })}
                      className="px-4 py-2 rounded-xl text-sm font-500 border transition-all hover:bg-danger/20" 
                      style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                    >
                      Clear All Data
                    </button>
                    <button 
                      onClick={() => setConfirmModal({ open: true, type: 'delete', loading: false })}
                      className="px-4 py-2 rounded-xl text-sm font-500 border transition-all hover:bg-danger/20" 
                      style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}
                    >
                      Delete Account
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Save button */}
            <div className="flex justify-end mt-6 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-600 transition-all hover:opacity-90 active:scale-95 disabled:opacity-70"
                style={{ backgroundColor: saved ? 'var(--success)' : 'var(--primary)', color: 'white' }}
              >
                {saving ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>
                ) : saved ? (
                  <><Check size={14} /> Saved!</>
                ) : (
                  'Save Changes'
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
      <ConfirmModal
        open={confirmModal.open}
        onClose={() => setConfirmModal({ open: false, type: null, loading: false })}
        onConfirm={handleConfirmDangerAction}
        loading={confirmModal.loading}
        title={confirmModal.type === 'clear' ? 'Clear All Data?' : 'Delete Account?'}
        description={
          confirmModal.type === 'clear'
            ? 'This will permanently delete all your passwords, secure notes, and reset your tags/categories. Your identity and master password will be preserved.'
            : 'This will completely delete your account from the database, wipe all your data forever, and log you out immediately. This action cannot be undone.'
        }
        confirmLabel={confirmModal.type === 'clear' ? 'Clear Data' : 'Delete Account'}
      />
    </AppLayout>
  );
}
