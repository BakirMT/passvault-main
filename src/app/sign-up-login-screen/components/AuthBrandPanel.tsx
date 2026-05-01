import React from 'react';
import { ShieldCheck, KeyRound, Fingerprint, Lock, Zap } from 'lucide-react';

const features = [
  { icon: ShieldCheck, text: 'Zero-knowledge encryption — we never see your passwords' },
  { icon: KeyRound, text: 'Master password adds an extra layer only you control' },
  { icon: Fingerprint, text: '2FA / TOTP codes stored alongside credentials' },
  { icon: Zap, text: 'Strong password generator with custom rules' },
];

export default function AuthBrandPanel() {
  return (
    <div
      className="hidden lg:flex flex-col justify-between w-[480px] xl:w-[520px] 2xl:w-[560px] flex-shrink-0 p-12 relative overflow-hidden"
      style={{ backgroundColor: 'var(--secondary)' }}
    >
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10 blur-3xl" style={{ backgroundColor: 'var(--primary)' }} />
      <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full opacity-10 blur-3xl" style={{ backgroundColor: 'var(--accent)' }} />
      {/* Logo */}
      <div className="flex items-center gap-3 relative z-10">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shadow-glow-primary"
          style={{ background: 'linear-gradient(135deg, #5B21B6, #7C3AED)' }}
        >
          <Lock size={20} color="white" />
        </div>
        <span className="text-xl font-700" style={{ color: 'var(--foreground)' }}>PassVault</span>
      </div>
      {/* Center content */}
      <div className="relative z-10">
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center mb-8 shadow-glow-primary"
          style={{ background: 'linear-gradient(135deg, #5B21B6, #9D5CF6)' }}
        >
          <ShieldCheck size={40} color="white" />
        </div>
        <h2 className="text-3xl font-700 leading-tight mb-3" style={{ color: 'var(--foreground)' }}>
          Your passwords.<br />Your control.
        </h2>
        <p className="text-base leading-relaxed mb-8" style={{ color: 'var(--muted-foreground)' }}>
          PassVault keeps every credential encrypted and accessible only to you — with a zero-knowledge architecture that means even we can&apos;t read your data.
        </p>

        <ul className="space-y-4">
          {features?.map((feature, i) => (
            <li key={`feature-${i}`} className="flex items-start gap-3">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ backgroundColor: 'rgba(124,58,237,0.2)' }}
              >
                <feature.icon size={14} style={{ color: 'var(--primary)' }} />
              </div>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>{feature?.text}</p>
            </li>
          ))}
        </ul>
      </div>
      {/* Bottom trust signal */}
      <div className="relative z-10 flex items-center gap-2">
        <div className="flex -space-x-2">
          {['MC', 'AR', 'SL', 'KP']?.map((initials, i) => (
            <div
              key={`avatar-${initials}`}
              className="w-7 h-7 rounded-full border-2 flex items-center justify-center text-[10px] font-700"
              style={{ borderColor: 'var(--secondary)', backgroundColor: `hsl(${i * 80 + 240}, 60%, 40%)`, color: 'white' }}
            >
              {initials}
            </div>
          ))}
        </div>
        <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
          Trusted by <strong style={{ color: 'var(--foreground)' }}>50,000+</strong> users worldwide
        </p>
      </div>
    </div>
  );
}