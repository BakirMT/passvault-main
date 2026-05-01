'use client';
import React, { useState, useEffect, useRef } from 'react';
import { Sun, Moon, Layers, Check } from 'lucide-react';

const themes = [
  { id: 'theme-dark', label: 'Dark', icon: Moon, description: 'Deep violet dark mode' },
  { id: 'theme-light', label: 'Light', icon: Sun, description: 'Clean white mode' },
  { id: 'theme-glass', label: 'Glass', icon: Layers, description: 'Frosted glass effect' },
];

export default function ThemeSwitcher() {
  const [open, setOpen] = useState(false);
  const [activeTheme, setActiveTheme] = useState('theme-dark');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stored = localStorage.getItem('passvault-theme') || 'theme-dark';
    setActiveTheme(stored);
    applyTheme(stored);
  }, []);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  function applyTheme(themeId: string) {
    document.documentElement.classList.remove('theme-dark', 'theme-light', 'theme-glass');
    if (themeId !== 'theme-dark') {
      document.documentElement.classList.add(themeId);
    }
  }

  function handleSelect(themeId: string) {
    setActiveTheme(themeId);
    applyTheme(themeId);
    localStorage.setItem('passvault-theme', themeId);
    setOpen(false);
  }

  const current = themes.find(t => t.id === activeTheme) || themes[0];

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 p-2 rounded-lg hover:bg-white/10 transition-colors"
        title="Switch theme"
      >
        <current.icon size={18} style={{ color: 'var(--muted-foreground)' }} />
      </button>

      {open && (
        <div
          className="absolute right-0 top-full mt-2 w-52 rounded-xl border shadow-card overflow-hidden z-50 animate-scale-in"
          style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
        >
          <div className="px-3 py-2 border-b" style={{ borderColor: 'var(--border)' }}>
            <p className="text-xs font-600 uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>Appearance</p>
          </div>
          {themes.map((theme) => (
            <button
              key={`theme-${theme.id}`}
              onClick={() => handleSelect(theme.id)}
              className="flex items-center gap-3 w-full px-3 py-2.5 text-left hover:bg-white/5 transition-colors"
            >
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${activeTheme === theme.id ? 'bg-primary/20' : 'bg-white/5'}`}>
                <theme.icon size={14} style={{ color: activeTheme === theme.id ? 'var(--primary)' : 'var(--muted-foreground)' }} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-500" style={{ color: 'var(--foreground)' }}>{theme.label}</p>
                <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>{theme.description}</p>
              </div>
              {activeTheme === theme.id && <Check size={14} style={{ color: 'var(--primary)' }} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}