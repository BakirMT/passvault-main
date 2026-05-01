'use client';
import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';

export type ThemeType = 'dark' | 'light' | 'glass';

export interface UserProfile {
  name: string;
  email: string;
}

export interface CategoryDef {
  id: string;
  name: string;
  icon: string;
  color: string;
  description: string;
}

export interface TagDef {
  id: string;
  name: string;
  color: string;
}

export interface UserSettings {
  twoFactor: boolean;
  biometric: boolean;
  autoLock: boolean;
  breachAlerts: boolean;
  weakPasswordAlerts: boolean;
  loginNotifications: boolean;
  autoFill: boolean;
  clipboardClear: boolean;
  syncEnabled: boolean;
  autoBackup: boolean;
  showStrength: boolean;
  compactView: boolean;
  customCategories: CategoryDef[];
  customTags: TagDef[];
}

interface SettingsContextValue {
  theme: ThemeType;
  setTheme: (theme: ThemeType) => void;
  profile: UserProfile;
  setProfile: (profile: UserProfile) => void;
  settings: UserSettings;
  setSettings: React.Dispatch<React.SetStateAction<UserSettings>>;
  updateProfileInSupabase: (newName: string) => Promise<{ error: any }>;
}

const defaultSettings: UserSettings = {
  twoFactor: true,
  biometric: false,
  autoLock: true,
  breachAlerts: true,
  weakPasswordAlerts: true,
  loginNotifications: false,
  autoFill: true,
  clipboardClear: true,
  syncEnabled: true,
  autoBackup: false,
  showStrength: true,
  compactView: false,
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
  ],
};

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeType>('dark');
  const [profile, setProfile] = useState<UserProfile>({ name: '', email: '' });
  const [settings, setSettings] = useState<UserSettings>(defaultSettings);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Load local storage preferences
    const savedTheme = localStorage.getItem('passvault-theme') as ThemeType;
    if (savedTheme) {
      setThemeState(savedTheme);
    }
    const savedSettings = localStorage.getItem('passvault-settings');
    if (savedSettings) {
      try {
        setSettings({ ...defaultSettings, ...JSON.parse(savedSettings) });
      } catch (e) {
        // ignore
      }
    }

    // Load user profile from Supabase
    async function loadProfile() {
      const { data } = await supabase.auth.getUser();
      if (data.user) {
        setProfile({
          name: data.user.user_metadata?.full_name || data.user.email?.split('@')[0] || 'User',
          email: data.user.email || '',
        });
      }
    }
    loadProfile();
  }, []);

  // Update HTML class when theme changes
  useEffect(() => {
    if (!mounted) return;
    const root = document.documentElement;
    root.classList.remove('theme-light', 'theme-glass');
    if (theme === 'light') root.classList.add('theme-light');
    else if (theme === 'glass') root.classList.add('theme-glass');
    
    localStorage.setItem('passvault-theme', theme);
  }, [theme, mounted]);

  // Save settings to local storage when they change
  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem('passvault-settings', JSON.stringify(settings));
  }, [settings, mounted]);

  const setTheme = (t: ThemeType) => {
    setThemeState(t);
  };

  const updateProfileInSupabase = async (newName: string) => {
    const { data, error } = await supabase.auth.updateUser({
      data: { full_name: newName }
    });
    if (!error && data.user) {
      setProfile({
        name: data.user.user_metadata?.full_name || '',
        email: data.user.email || ''
      });
    }
    return { error };
  };

  return (
    <SettingsContext.Provider value={{ theme, setTheme, profile, setProfile, settings, setSettings, updateProfileInSupabase }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
