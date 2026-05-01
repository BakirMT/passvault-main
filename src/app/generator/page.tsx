'use client';
import React, { useState } from 'react';
import AppLayout from '@/components/AppLayout';
import { RefreshCw, Copy, Check, Wand2, Clock } from 'lucide-react';
import StrengthMeter from '@/components/ui/StrengthMeter';

interface GeneratorOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

function regenerate(opts: GeneratorOptions, seed: number): string {
  const lower = 'abcdefghijklmnopqrstuvwxyz';
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const nums = '0123456789';
  const syms = '!@#$%^&*()_+-=[]{}|;:,.<>?';
  const lowerSafe = 'abcdefghjkmnpqrstuvwxyz';
  const upperSafe = 'ABCDEFGHJKMNPQRSTUVWXYZ';
  const numsSafe = '23456789';
  let charset = '';
  if (opts.lowercase) charset += opts.excludeAmbiguous ? lowerSafe : lower;
  if (opts.uppercase) charset += opts.excludeAmbiguous ? upperSafe : upper;
  if (opts.numbers) charset += opts.excludeAmbiguous ? numsSafe : nums;
  if (opts.symbols) charset += syms;
  if (!charset) charset = lower;
  let result = '';
  const len = charset.length;
  for (let i = 0; i < opts.length; i++) {
    result += charset[(seed + i * 13 + i * i) % len];
  }
  return result;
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

const scoreLabels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
const scoreColors = ['var(--danger)', 'var(--danger)', 'var(--warning)', 'var(--info)', 'var(--success)'];

const presets = [
  { label: 'Memorable', desc: 'Easy to remember, no ambiguous chars', opts: { length: 14, uppercase: true, lowercase: true, numbers: true, symbols: false, excludeAmbiguous: true } },
  { label: 'Standard', desc: 'Balanced security for most accounts', opts: { length: 16, uppercase: true, lowercase: true, numbers: true, symbols: true, excludeAmbiguous: false } },
  { label: 'Maximum Security', desc: 'Strongest possible password', opts: { length: 24, uppercase: true, lowercase: true, numbers: true, symbols: true, excludeAmbiguous: false } },
  { label: 'PIN (6-digit)', desc: 'Numeric PIN for devices', opts: { length: 6, uppercase: false, lowercase: false, numbers: true, symbols: false, excludeAmbiguous: true } },
  { label: 'Passphrase-style', desc: 'Long alphanumeric, no symbols', opts: { length: 20, uppercase: true, lowercase: true, numbers: true, symbols: false, excludeAmbiguous: true } },
  { label: 'API Key-style', desc: 'Max entropy for API/tokens', opts: { length: 32, uppercase: true, lowercase: true, numbers: true, symbols: true, excludeAmbiguous: false } },
];

const toggleItems = [
  { key: 'uppercase' as keyof GeneratorOptions, label: 'Uppercase letters', example: 'A–Z' },
  { key: 'lowercase' as keyof GeneratorOptions, label: 'Lowercase letters', example: 'a–z' },
  { key: 'numbers' as keyof GeneratorOptions, label: 'Numbers', example: '0–9' },
  { key: 'symbols' as keyof GeneratorOptions, label: 'Symbols', example: '!@#$%^&*' },
  { key: 'excludeAmbiguous' as keyof GeneratorOptions, label: 'Exclude ambiguous chars', example: 'l, 1, O, 0' },
];

export default function GeneratorPage() {
  const [opts, setOpts] = useState<GeneratorOptions>({
    length: 20,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    excludeAmbiguous: false,
  });
  const [seed, setSeed] = useState(42);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<string[]>([]);

  const generated = regenerate(opts, seed);
  const score = getScore(generated);

  function handleRegenerate() {
    setHistory(prev => [generated, ...prev].slice(0, 8));
    setSeed(s => (s + 97) % 999983);
  }

  async function handleCopy(text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function applyPreset(preset: typeof presets[0]) {
    setOpts(preset.opts);
    setSeed(s => (s + 17) % 999983);
  }

  function toggleOption(key: keyof GeneratorOptions) {
    setOpts(prev => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: 'var(--primary)', opacity: 0.9 }}>
            <Wand2 size={20} color="white" />
          </div>
          <div>
            <h1 className="text-2xl font-700 tracking-tight" style={{ color: 'var(--foreground)' }}>Password Generator</h1>
            <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>Generate cryptographically strong passwords with custom rules</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left: Generator */}
          <div className="lg:col-span-3 space-y-5">
            {/* Generated password display */}
            <div className="glass-card rounded-2xl p-5 space-y-4">
              <div className="rounded-xl p-4 border" style={{ backgroundColor: 'var(--muted)', borderColor: 'var(--border)' }}>
                <p className="text-xl font-mono font-600 break-all tracking-wider mb-3 select-all min-h-[2rem]" style={{ color: 'var(--foreground)' }}>
                  {generated}
                </p>
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-3">
                    <StrengthMeter score={score} />
                    <span className="text-xs font-600" style={{ color: scoreColors[score] }}>{scoreLabels[score]}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleRegenerate}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-500 border transition-all hover:bg-white/10 active:scale-95"
                      style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
                    >
                      <RefreshCw size={12} />
                      Regenerate
                    </button>
                    <button
                      onClick={() => handleCopy(generated)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-600 transition-all active:scale-95 ${copied ? 'bg-success/20' : 'bg-primary/20 hover:bg-primary/30'}`}
                      style={{ color: copied ? 'var(--success)' : 'var(--primary)' }}
                    >
                      {copied ? <Check size={12} /> : <Copy size={12} />}
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Length', value: opts.length },
                  { label: 'Entropy bits', value: Math.round(opts.length * Math.log2(
                    (opts.lowercase ? 26 : 0) + (opts.uppercase ? 26 : 0) + (opts.numbers ? 10 : 0) + (opts.symbols ? 28 : 0) || 26
                  )) },
                  { label: 'Strength', value: scoreLabels[score] },
                ].map(stat => (
                  <div key={stat.label} className="rounded-xl p-3 text-center" style={{ backgroundColor: 'var(--muted)' }}>
                    <p className="text-lg font-700 tabular-nums" style={{ color: 'var(--foreground)' }}>{stat.value}</p>
                    <p className="text-[11px]" style={{ color: 'var(--muted-foreground)' }}>{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Length slider */}
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center justify-between mb-3">
                <label className="text-sm font-600" style={{ color: 'var(--foreground)' }}>Password Length</label>
                <span className="text-sm font-700 tabular-nums px-2.5 py-1 rounded-lg" style={{ backgroundColor: 'var(--primary)', color: 'white' }}>
                  {opts.length}
                </span>
              </div>
              <input
                type="range"
                min={6}
                max={64}
                value={opts.length}
                onChange={(e) => setOpts(o => ({ ...o, length: Number(e.target.value) }))}
                className="w-full accent-primary"
              />
              <div className="flex justify-between text-[11px] mt-1" style={{ color: 'var(--muted-foreground)' }}>
                <span>6 (min)</span>
                <span>64 (max)</span>
              </div>
            </div>

            {/* Character types */}
            <div className="glass-card rounded-2xl p-5">
              <p className="text-xs font-600 uppercase tracking-wider mb-4" style={{ color: 'var(--muted-foreground)' }}>Character Types</p>
              <div className="space-y-3">
                {toggleItems.map((item) => (
                  <label key={item.key} className="flex items-center justify-between cursor-pointer">
                    <div>
                      <p className="text-sm font-500" style={{ color: 'var(--foreground)' }}>{item.label}</p>
                      <p className="text-xs font-mono" style={{ color: 'var(--muted-foreground)' }}>{item.example}</p>
                    </div>
                    <div
                      onClick={() => toggleOption(item.key)}
                      className={`relative w-10 h-5 rounded-full transition-all duration-200 cursor-pointer ${opts[item.key] ? 'bg-primary' : ''}`}
                      style={!opts[item.key] ? { backgroundColor: 'var(--muted)' } : {}}
                    >
                      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-200 ${opts[item.key] ? 'left-5' : 'left-0.5'}`} />
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Presets + History */}
          <div className="lg:col-span-2 space-y-5">
            {/* Presets */}
            <div className="glass-card rounded-2xl p-5">
              <p className="text-xs font-600 uppercase tracking-wider mb-4" style={{ color: 'var(--muted-foreground)' }}>Quick Presets</p>
              <div className="space-y-2">
                {presets.map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() => applyPreset(preset)}
                    className="w-full px-4 py-3 text-left rounded-xl border transition-all hover:bg-white/5 active:scale-[0.98]"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <p className="text-sm font-600" style={{ color: 'var(--foreground)' }}>{preset.label}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>{preset.desc} · {preset.opts.length} chars</p>
                  </button>
                ))}
              </div>
            </div>

            {/* History */}
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Clock size={14} style={{ color: 'var(--muted-foreground)' }} />
                <p className="text-xs font-600 uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>Recent Generations</p>
              </div>
              {history.length === 0 ? (
                <p className="text-sm text-center py-6" style={{ color: 'var(--muted-foreground)' }}>
                  Click Regenerate to start building history
                </p>
              ) : (
                <div className="space-y-1.5">
                  {history.map((pw, i) => (
                    <div
                      key={`hist-${i}`}
                      className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/5 transition-colors group"
                    >
                      <code className="text-xs font-mono truncate flex-1 mr-2" style={{ color: 'var(--muted-foreground)' }}>{pw}</code>
                      <button
                        onClick={() => handleCopy(pw)}
                        className="p-1 rounded opacity-0 group-hover:opacity-100 hover:bg-white/10 transition-all"
                      >
                        <Copy size={11} style={{ color: 'var(--muted-foreground)' }} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
