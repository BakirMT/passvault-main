'use client';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import AuthBrandPanel from './AuthBrandPanel';
import LoginForm from './LoginForm';
import SignupForm from './SignupForm';
import ThemeSwitcher from '@/components/ThemeSwitcher';
import { supabase } from '@/lib/supabaseClient';

export default function AuthScreen() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const router = useRouter();

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted && data.session) {
        router.replace('/');
      }
    });
    return () => {
      mounted = false;
    };
  }, [router]);

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: 'var(--background)' }}>
      {/* Left brand panel — hidden on mobile */}
      <AuthBrandPanel />

      {/* Right form panel */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 py-4 flex-shrink-0">
          <div className="flex items-center gap-2 lg:hidden">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ backgroundColor: 'var(--primary)' }}>
              <span className="text-white text-xs font-700">PV</span>
            </div>
            <span className="font-700 text-base" style={{ color: 'var(--foreground)' }}>PassVault</span>
          </div>
          <div className="ml-auto">
            <ThemeSwitcher />
          </div>
        </div>

        {/* Form area */}
        <div className="flex-1 flex items-center justify-center px-6 py-8">
          <div className="w-full max-w-md">
            {/* Mode toggle */}
            <div
              className="flex rounded-xl p-1 mb-8 border"
              style={{ backgroundColor: 'var(--muted)', borderColor: 'var(--border)' }}
            >
              {(['login', 'signup'] as const).map((m) => (
                <button
                  key={`mode-${m}`}
                  onClick={() => setMode(m)}
                  className={`flex-1 py-2 text-sm font-600 rounded-lg transition-all duration-200 ${
                    mode === m ? 'shadow-card' : ''
                  }`}
                  style={{
                    backgroundColor: mode === m ? 'var(--card)' : 'transparent',
                    color: mode === m ? 'var(--foreground)' : 'var(--muted-foreground)',
                  }}
                >
                  {m === 'login' ? 'Sign In' : 'Create Account'}
                </button>
              ))}
            </div>

            {mode === 'login' ? (
              <LoginForm onSwitchToSignup={() => setMode('signup')} />
            ) : (
              <SignupForm onSwitchToLogin={() => setMode('login')} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}