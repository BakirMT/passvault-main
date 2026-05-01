'use client';
import React, { useState } from 'react';

import { Menu, PanelLeftClose, PanelLeft, Search, Bell, Shield } from 'lucide-react';

import ThemeSwitcher from './ThemeSwitcher';

interface TopbarProps {
  onMenuClick: () => void;
  onSidebarToggle: () => void;
  sidebarCollapsed: boolean;
}

export default function Topbar({ onMenuClick, onSidebarToggle, sidebarCollapsed }: TopbarProps) {
  const [searchFocused, setSearchFocused] = useState(false);

  return (
    <header
      className="relative z-40 h-16 flex items-center gap-3 px-4 lg:px-6 border-b flex-shrink-0 glass-card"
      style={{ borderColor: 'var(--border)' }}
    >
      {/* Mobile menu */}
      <button
        onClick={onMenuClick}
        className="lg:hidden p-2 rounded-lg hover:bg-white/10 transition-colors"
      >
        <Menu size={20} style={{ color: 'var(--muted-foreground)' }} />
      </button>

      {/* Sidebar toggle (desktop) */}
      <button
        onClick={onSidebarToggle}
        className="hidden lg:flex p-2 rounded-lg hover:bg-white/10 transition-colors"
        title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {sidebarCollapsed
          ? <PanelLeft size={18} style={{ color: 'var(--muted-foreground)' }} />
          : <PanelLeftClose size={18} style={{ color: 'var(--muted-foreground)' }} />
        }
      </button>

      {/* Search */}
      <div className={`flex-1 max-w-md relative transition-all duration-200 ${searchFocused ? 'max-w-xl' : ''}`}>
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
        <input
          type="text"
          placeholder="Search vault... (⌘K)"
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border transition-all duration-200 outline-none"
          style={{
            backgroundColor: 'var(--input)',
            borderColor: searchFocused ? 'var(--primary)' : 'var(--border)',
            color: 'var(--foreground)',
          }}
        />
      </div>

      <div className="flex items-center gap-2 ml-auto">
        {/* Security status */}
        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-500" style={{ backgroundColor: 'var(--success-bg)', color: 'var(--success)' }}>
          <Shield size={13} />
          <span>Vault Secure</span>
        </div>

        {/* Notifications */}
        <button className="relative p-2 rounded-lg hover:bg-white/10 transition-colors">
          <Bell size={18} style={{ color: 'var(--muted-foreground)' }} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-danger" />
        </button>

        {/* Theme switcher */}
        <ThemeSwitcher />
      </div>
    </header>
  );
}