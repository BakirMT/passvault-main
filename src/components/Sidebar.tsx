'use client';
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import AppLogo from '@/components/ui/AppLogo';
import {
  LayoutDashboard,
  KeyRound,
  Wand2,
  FolderOpen,
  Tag,
  Settings,
  LogOut,
  Lock,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';
import { useSettings } from '@/contexts/SettingsContext';

interface SidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

const navGroups = [
  {
    label: 'Main',
    items: [
      { href: '/', label: 'Dashboard', icon: LayoutDashboard, badge: null },
      { href: '/password-vault', label: 'Vault', icon: KeyRound, badge: null },
      { href: '/generator', label: 'Generator', icon: Wand2, badge: null },
    ],
  },
  {
    label: 'Organize',
    items: [
      { href: '/categories', label: 'Categories', icon: FolderOpen, badge: null },
      { href: '/tags', label: 'Tags', icon: Tag, badge: null },
    ],
  },
];

const bottomItems = [
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar({ collapsed, mobileOpen, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile } = useSettings();

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.push('/sign-up-login-screen');
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`
          hidden lg:flex flex-col flex-shrink-0 h-screen sticky top-0
          transition-all duration-300 ease-in-out
          border-r glass-card
          ${collapsed ? 'w-16' : 'w-60'}
        `}
        style={{ borderColor: 'var(--border)' }}
      >
        <SidebarContent
          collapsed={collapsed}
          isActive={isActive}
          onClose={undefined}
          userEmail={profile.email}
          userName={profile.name}
          onSignOut={handleSignOut}
        />
      </aside>

      {/* Mobile sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex flex-col w-64
          lg:hidden glass-bg border-r
          transition-transform duration-300 ease-in-out
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
        style={{ borderColor: 'var(--border)' }}
      >
        <SidebarContent
          collapsed={false}
          isActive={isActive}
          onClose={onMobileClose}
          userEmail={profile.email}
          userName={profile.name}
          onSignOut={handleSignOut}
        />
      </aside>
    </>
  );
}

function SidebarContent({
  collapsed,
  isActive,
  onClose,
  userEmail,
  userName,
  onSignOut,
}: {
  collapsed: boolean;
  isActive: (href: string) => boolean;
  onClose?: () => void;
  userEmail: string;
  userName: string;
  onSignOut: () => void;
}) {
  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center h-16 px-4 border-b flex-shrink-0 ${collapsed ? 'justify-center' : 'gap-3'}`} style={{ borderColor: 'var(--border)' }}>
        <AppLogo size={32} />
        {!collapsed && (
          <span className="font-bold text-lg tracking-tight" style={{ color: 'var(--foreground)' }}>
            PassVault
          </span>
        )}
        {onClose && (
          <button onClick={onClose} className="ml-auto p-1 rounded-lg hover:bg-white/10 transition-colors">
            <X size={18} style={{ color: 'var(--muted-foreground)' }} />
          </button>
        )}
      </div>

      {/* Nav groups */}
      <nav className="flex-1 overflow-y-auto scrollbar-thin px-2 py-4 space-y-6">
        {navGroups.map((group) => (
          <div key={`group-${group.label}`}>
            {!collapsed && (
              <p className="px-3 mb-2 text-[11px] font-600 uppercase tracking-widest" style={{ color: 'var(--muted-foreground)' }}>
                {group.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <li key={`nav-${item.label}`}>
                    <Link
                      href={item.href}
                      title={collapsed ? item.label : undefined}
                      className={`
                        flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                        transition-all duration-150 group relative
                        ${active
                          ? 'bg-primary/15 text-primary' :'hover:bg-white/5 text-muted-foreground hover:text-foreground'
                        }
                        ${collapsed ? 'justify-center' : ''}
                      `}
                    >
                      <item.icon size={18} className="flex-shrink-0" />
                      {!collapsed && (
                        <>
                          <span className="flex-1 truncate">{item.label}</span>
                          {item.badge && (
                            <span
                              className={`text-[11px] font-600 px-1.5 py-0.5 rounded-full tabular-nums ${
                                item.badgeDanger
                                  ? 'bg-danger/20 text-danger' :'bg-primary/20 text-primary'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                      {collapsed && item.badge && (
                        <span
                          className={`absolute top-1 right-1 w-2 h-2 rounded-full ${
                            item.badgeDanger ? 'bg-danger' : 'bg-primary'
                          }`}
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Bottom items */}
      <div className="px-2 py-3 border-t space-y-0.5" style={{ borderColor: 'var(--border)' }}>
        {bottomItems.map((item) => (
          <Link
            key={`bottom-${item.label}`}
            href={item.href}
            title={collapsed ? item.label : undefined}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 hover:bg-white/5 ${collapsed ? 'justify-center' : ''}`}
            style={{ color: 'var(--muted-foreground)' }}
          >
            <item.icon size={18} className="flex-shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </Link>
        ))}

        {/* User profile */}
        <div className={`flex items-center gap-3 px-3 py-2.5 mt-2 rounded-lg border ${collapsed ? 'justify-center' : ''}`} style={{ borderColor: 'var(--border)', backgroundColor: 'var(--muted)' }}>
          <div className="w-7 h-7 rounded-full bg-primary/30 flex items-center justify-center flex-shrink-0 text-[11px] font-700" style={{ color: 'var(--primary)' }}>
            {userName ? userName.charAt(0).toUpperCase() : 'U'}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-xs font-600 truncate" style={{ color: 'var(--foreground)' }}>{userName || 'User'}</p>
              <p className="text-[11px] truncate" style={{ color: 'var(--muted-foreground)' }}>{userEmail}</p>
            </div>
          )}
          {!collapsed && (
            <button type="button" onClick={onSignOut}>
              <LogOut size={15} style={{ color: 'var(--muted-foreground)' }} className="hover:text-danger transition-colors" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}