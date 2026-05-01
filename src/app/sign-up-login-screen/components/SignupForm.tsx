'use client';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import StrengthMeter from '@/components/ui/StrengthMeter';
import { supabase } from '@/lib/supabaseClient';

interface SignupData {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  masterPassword: string;
  confirmMasterPassword: string;
  agreeTerms: boolean;
}

function getPasswordScore(password: string): number {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return Math.min(score, 4);
}

interface SignupFormProps {
  onSwitchToLogin: () => void;
}

export default function SignupForm({ onSwitchToLogin }: SignupFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showMaster, setShowMaster] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignupData>();

  const passwordValue = watch('password', '');
  const masterPasswordValue = watch('masterPassword', '');
  const passwordScore = getPasswordScore(passwordValue);
  const masterScore = getPasswordScore(masterPasswordValue);

  async function onSubmit(data: SignupData) {
    setAuthError('');
    setLoading(true);
    const { data: signupData, error } = await supabase.auth.signUp({
      email: data.email.trim(),
      password: data.password,
      options: {
        data: {
          full_name: data.fullName,
        },
      },
    });
    if (error) {
      setAuthError(error.message || 'Could not create account.');
      setLoading(false);
      return;
    }
    localStorage.setItem(`passvault-master-${data.email.trim().toLowerCase()}`, data.masterPassword);
    if (signupData.session) {
      router.push('/');
    } else {
      setAuthError('Account created. Please verify your email, then sign in.');
      onSwitchToLogin();
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 animate-slide-up">
      {authError && (
        <div
          className="flex items-start gap-2.5 p-3 rounded-xl border"
          style={{ backgroundColor: 'var(--danger-bg)', borderColor: 'var(--danger)', borderOpacity: 0.4 }}
        >
          <AlertCircle size={15} style={{ color: 'var(--danger)' }} className="mt-0.5 flex-shrink-0" />
          <p className="text-sm" style={{ color: 'var(--danger)' }}>{authError}</p>
        </div>
      )}

      {/* Full name */}
      <div>
        <label className="block text-sm font-500 mb-1.5" style={{ color: 'var(--foreground)' }}>Full name</label>
        <div className="relative">
          <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
          <input
            type="text"
            placeholder="Marcus Chen"
            {...register('fullName', { required: 'Full name is required' })}
            className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border outline-none transition-all"
            style={{ backgroundColor: 'var(--input)', borderColor: errors.fullName ? 'var(--danger)' : 'var(--border)', color: 'var(--foreground)' }}
          />
        </div>
        {errors.fullName && <p className="text-xs mt-1.5" style={{ color: 'var(--danger)' }}>{errors.fullName.message}</p>}
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-500 mb-1.5" style={{ color: 'var(--foreground)' }}>Email address</label>
        <div className="relative">
          <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
          <input
            type="email"
            placeholder="you@example.com"
            {...register('email', { required: 'Email is required', pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Valid email required' } })}
            className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border outline-none transition-all"
            style={{ backgroundColor: 'var(--input)', borderColor: errors.email ? 'var(--danger)' : 'var(--border)', color: 'var(--foreground)' }}
          />
        </div>
        {errors.email && <p className="text-xs mt-1.5" style={{ color: 'var(--danger)' }}>{errors.email.message}</p>}
      </div>

      {/* Account password */}
      <div>
        <label className="block text-sm font-500 mb-1.5" style={{ color: 'var(--foreground)' }}>Account password</label>
        <div className="relative mb-2">
          <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Create a strong password"
            {...register('password', { required: 'Password required', minLength: { value: 8, message: 'At least 8 characters' } })}
            className="w-full pl-9 pr-10 py-2.5 text-sm rounded-xl border outline-none transition-all font-mono"
            style={{ backgroundColor: 'var(--input)', borderColor: errors.password ? 'var(--danger)' : 'var(--border)', color: 'var(--foreground)' }}
          />
          <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2">
            {showPassword ? <EyeOff size={15} style={{ color: 'var(--muted-foreground)' }} /> : <Eye size={15} style={{ color: 'var(--muted-foreground)' }} />}
          </button>
        </div>
        {passwordValue && <StrengthMeter score={passwordScore} />}
        {errors.password && <p className="text-xs mt-1.5" style={{ color: 'var(--danger)' }}>{errors.password.message}</p>}
      </div>

      {/* Master password */}
      <div>
        <label className="block text-sm font-500 mb-1" style={{ color: 'var(--foreground)' }}>Master password</label>
        <p className="text-xs mb-2" style={{ color: 'var(--muted-foreground)' }}>
          This encrypts your vault. If lost, your data cannot be recovered — store it safely.
        </p>
        <div className="relative mb-2">
          <ShieldCheck size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--primary)' }} />
          <input
            type={showMaster ? 'text' : 'password'}
            placeholder="Choose a unique master password"
            {...register('masterPassword', { required: 'Master password required', minLength: { value: 10, message: 'At least 10 characters recommended' } })}
            className="w-full pl-9 pr-10 py-2.5 text-sm rounded-xl border outline-none transition-all font-mono"
            style={{ backgroundColor: 'var(--input)', borderColor: errors.masterPassword ? 'var(--danger)' : 'rgba(124,58,237,0.4)', color: 'var(--foreground)' }}
          />
          <button type="button" onClick={() => setShowMaster(!showMaster)} className="absolute right-3 top-1/2 -translate-y-1/2">
            {showMaster ? <EyeOff size={15} style={{ color: 'var(--muted-foreground)' }} /> : <Eye size={15} style={{ color: 'var(--muted-foreground)' }} />}
          </button>
        </div>
        {masterPasswordValue && <StrengthMeter score={masterScore} />}
        {errors.masterPassword && <p className="text-xs mt-1.5" style={{ color: 'var(--danger)' }}>{errors.masterPassword.message}</p>}
      </div>

      {/* Terms */}
      <div>
        <label className="flex items-start gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            {...register('agreeTerms', { required: 'You must agree to continue' })}
            className="w-4 h-4 rounded mt-0.5 accent-primary"
          />
          <span className="text-sm leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
            I agree to the{' '}
            <button type="button" className="font-500 hover:opacity-70" style={{ color: 'var(--primary)' }}>Terms of Service</button>
            {' '}and{' '}
            <button type="button" className="font-500 hover:opacity-70" style={{ color: 'var(--primary)' }}>Privacy Policy</button>
          </span>
        </label>
        {errors.agreeTerms && <p className="text-xs mt-1.5" style={{ color: 'var(--danger)' }}>{errors.agreeTerms.message}</p>}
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
            Creating vault...
          </>
        ) : (
          <>Create Secure Vault <ArrowRight size={16} /></>
        )}
      </button>

      <p className="text-center text-sm" style={{ color: 'var(--muted-foreground)' }}>
        Already have an account?{' '}
        <button type="button" onClick={onSwitchToLogin} className="font-600 hover:opacity-70" style={{ color: 'var(--primary)' }}>
          Sign in
        </button>
      </p>
    </form>
  );
}