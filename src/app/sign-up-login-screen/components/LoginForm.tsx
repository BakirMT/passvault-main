'use client';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock, ArrowRight, Check, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

interface LoginStep1 {
  email: string;
  password: string;
  rememberMe: boolean;
}

interface LoginStep2 {
  masterPassword: string;
}

interface LoginFormProps {
  onSwitchToSignup: () => void;
}

export default function LoginForm({ onSwitchToSignup }: LoginFormProps) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showMaster, setShowMaster] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [pendingEmail, setPendingEmail] = useState('');

  const step1Form = useForm<LoginStep1>({
    defaultValues: { email: '', password: '', rememberMe: false },
  });

  const step2Form = useForm<LoginStep2>({
    defaultValues: { masterPassword: '' },
  });

  async function handleStep1(data: LoginStep1) {
    setAuthError('');
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: data.email.trim(),
      password: data.password,
    });
    if (error) {
      setAuthError(error.message || 'Invalid email or password.');
    } else {
      setPendingEmail(data.email.trim().toLowerCase());
      setStep(2);
    }
    setLoading(false);
  }

  async function handleStep2(data: LoginStep2) {
    setAuthError('');
    setLoading(true);
    const masterKey = `passvault-master-${pendingEmail}`;
    const expectedMaster = localStorage.getItem(masterKey);
    if (!expectedMaster || data.masterPassword === expectedMaster) {
      router.push('/');
    } else {
      setAuthError('Incorrect master password. This is different from your account password.');
    }
    setLoading(false);
  }

  return (
    <div className="animate-slide-up">
      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-6">
        {[1, 2].map((s) => (
          <React.Fragment key={`step-${s}`}>
            <div
              className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-700 transition-all duration-300 ${
                s === step ? 'shadow-glow-primary' : ''
              }`}
              style={{
                backgroundColor: s <= step ? 'var(--primary)' : 'var(--muted)',
                color: s <= step ? 'white' : 'var(--muted-foreground)',
              }}
            >
              {s < step ? <Check size={12} /> : s}
            </div>
            {s < 2 && (
              <div
                className="flex-1 h-0.5 rounded-full transition-all duration-500"
                style={{ backgroundColor: step > 1 ? 'var(--primary)' : 'var(--border)' }}
              />
            )}
          </React.Fragment>
        ))}
        <span className="ml-2 text-xs font-500" style={{ color: 'var(--muted-foreground)' }}>
          {step === 1 ? 'Account credentials' : 'Master password'}
        </span>
      </div>

      {authError && (
        <div
          className="flex items-start gap-2.5 p-3 rounded-xl mb-4 border animate-slide-up"
          style={{ backgroundColor: 'var(--danger-bg)', borderColor: 'var(--danger)', borderOpacity: 0.4 }}
        >
          <AlertCircle size={15} style={{ color: 'var(--danger)' }} className="mt-0.5 flex-shrink-0" />
          <p className="text-sm" style={{ color: 'var(--danger)' }}>{authError}</p>
        </div>
      )}

      {step === 1 && (
        <form onSubmit={step1Form.handleSubmit(handleStep1)} className="space-y-4">
          <div>
            <label className="block text-sm font-500 mb-1.5" style={{ color: 'var(--foreground)' }}>
              Email address
            </label>
            <div className="relative">
              <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
              <input
                type="email"
                placeholder="you@example.com"
                {...step1Form.register('email', {
                  required: 'Email is required',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email' },
                })}
                className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border outline-none transition-all duration-200"
                style={{
                  backgroundColor: 'var(--input)',
                  borderColor: step1Form.formState.errors.email ? 'var(--danger)' : 'var(--border)',
                  color: 'var(--foreground)',
                }}
              />
            </div>
            {step1Form.formState.errors.email && (
              <p className="text-xs mt-1.5" style={{ color: 'var(--danger)' }}>{step1Form.formState.errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-500 mb-1.5" style={{ color: 'var(--foreground)' }}>
              Account password
            </label>
            <p className="text-xs mb-2" style={{ color: 'var(--muted-foreground)' }}>
              Your regular account password — not your master password
            </p>
            <div className="relative">
              <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Account password"
                {...step1Form.register('password', { required: 'Password is required' })}
                className="w-full pl-9 pr-10 py-2.5 text-sm rounded-xl border outline-none transition-all duration-200 font-mono"
                style={{
                  backgroundColor: 'var(--input)',
                  borderColor: step1Form.formState.errors.password ? 'var(--danger)' : 'var(--border)',
                  color: 'var(--foreground)',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5"
              >
                {showPassword
                  ? <EyeOff size={15} style={{ color: 'var(--muted-foreground)' }} />
                  : <Eye size={15} style={{ color: 'var(--muted-foreground)' }} />
                }
              </button>
            </div>
            {step1Form.formState.errors.password && (
              <p className="text-xs mt-1.5" style={{ color: 'var(--danger)' }}>{step1Form.formState.errors.password.message}</p>
            )}
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                {...step1Form.register('rememberMe')}
                className="w-4 h-4 rounded accent-primary"
              />
              <span className="text-sm" style={{ color: 'var(--muted-foreground)' }}>Remember me for 30 days</span>
            </label>
            <button type="button" className="text-sm font-500 transition-colors hover:opacity-70" style={{ color: 'var(--primary)' }}>
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-600 transition-all duration-150 active:scale-95 disabled:opacity-60 shadow-glow-primary"
            style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Verifying...
              </>
            ) : (
              <>
                Continue
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={step2Form.handleSubmit(handleStep2)} className="space-y-4 animate-slide-up">
          <div
            className="flex items-start gap-3 p-3 rounded-xl border mb-2"
            style={{ backgroundColor: 'rgba(124,58,237,0.08)', borderColor: 'rgba(124,58,237,0.3)' }}
          >
            <Lock size={15} style={{ color: 'var(--primary)' }} className="mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-600" style={{ color: 'var(--primary)' }}>Master Password Required</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                This is a separate key that encrypts your vault. It&apos;s never stored on our servers — only you know it.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-sm font-500 mb-1.5" style={{ color: 'var(--foreground)' }}>
              Master password
            </label>
            <div className="relative">
              <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
              <input
                type={showMaster ? 'text' : 'password'}
                placeholder="Your vault master password"
                {...step2Form.register('masterPassword', {
                  required: 'Master password is required',
                  minLength: { value: 8, message: 'Master password must be at least 8 characters' },
                })}
                className="w-full pl-9 pr-10 py-2.5 text-sm rounded-xl border outline-none transition-all duration-200 font-mono"
                style={{
                  backgroundColor: 'var(--input)',
                  borderColor: step2Form.formState.errors.masterPassword ? 'var(--danger)' : 'var(--border)',
                  color: 'var(--foreground)',
                }}
              />
              <button
                type="button"
                onClick={() => setShowMaster(!showMaster)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5"
              >
                {showMaster
                  ? <EyeOff size={15} style={{ color: 'var(--muted-foreground)' }} />
                  : <Eye size={15} style={{ color: 'var(--muted-foreground)' }} />
                }
              </button>
            </div>
            {step2Form.formState.errors.masterPassword && (
              <p className="text-xs mt-1.5" style={{ color: 'var(--danger)' }}>{step2Form.formState.errors.masterPassword.message}</p>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-3 rounded-xl text-sm font-500 border transition-all hover:bg-white/5"
              style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-600 transition-all duration-150 active:scale-95 disabled:opacity-60 shadow-glow-primary"
              style={{ backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Unlocking vault...
                </>
              ) : (
                <>
                  Unlock Vault
                  <Lock size={15} />
                </>
              )}
            </button>
          </div>
        </form>
      )}

      <p className="text-center text-sm mt-4" style={{ color: 'var(--muted-foreground)' }}>
        Don&apos;t have an account?{' '}
        <button onClick={onSwitchToSignup} className="font-600 transition-colors hover:opacity-70" style={{ color: 'var(--primary)' }}>
          Create one free
        </button>
      </p>
    </div>
  );
}