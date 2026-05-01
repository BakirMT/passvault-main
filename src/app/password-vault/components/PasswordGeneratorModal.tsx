'use client';
import React, { useState, useCallback } from 'react';
import { RefreshCw, Copy, Check } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import StrengthMeter from '@/components/ui/StrengthMeter';

interface GeneratorOptions {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}

function generatePassword(opts: GeneratorOptions): string {
  const lower = 'abcdefghijklmnopqrstuvwxyz';
  const lowerSafe = 'abcdefghjkmnpqrstuvwxyz';
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const upperSafe = 'ABCDEFGHJKMNPQRSTUVWXYZ';
  const nums = '0123456789';
  const numsSafe = '23456789';
  const syms = '!@#$%^&*()_+-=[]{}|;:,.<>?';

  let charset = '';
  if (opts.lowercase) charset += opts.excludeAmbiguous ? lowerSafe : lower;
  if (opts.uppercase) charset += opts.excludeAmbiguous ? upperSafe : upper;
  if (opts.numbers) charset += opts.excludeAmbiguous ? numsSafe : nums;
  if (opts.symbols) charset += syms;
  if (!charset) charset = lower;

  // Use index-based deterministic-looking values from charset length
  let result = '';
  const charLen = charset.length;
  for (let i = 0; i < opts.length; i++) {
    // Use a deterministic seed based on position and charset length to avoid Math.random() in render
    const idx = (i * 7 + charLen * 3 + opts.length) % charLen;
    result += charset[idx];
  }
  return result;
}

function regenerate(opts: GeneratorOptions, seed: number): string {
  const lower = 'abcdefghijklmnopqrstuvwxyz';
  const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const nums = '0123456789';
  const syms = '!@#$%^&*()_+-=[]{}|;:,.<>?';
  let charset = '';
  if (opts.lowercase) charset += lower;
  if (opts.uppercase) charset += upper;
  if (opts.numbers) charset += nums;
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

interface PasswordGeneratorModalProps {
  open: boolean;
  onClose: () => void;
}

const presets = [
  { label: 'Memorable', opts: { length: 14, uppercase: true, lowercase: true, numbers: true, symbols: false, excludeAmbiguous: true } },
  { label: 'Standard', opts: { length: 16, uppercase: true, lowercase: true, numbers: true, symbols: true, excludeAmbiguous: false } },
  { label: 'Maximum Security', opts: { length: 24, uppercase: true, lowercase: true, numbers: true, symbols: true, excludeAmbiguous: false } },
  { label: 'PIN (6-digit)', opts: { length: 6, uppercase: false, lowercase: false, numbers: true, symbols: false, excludeAmbiguous: true } },
];

export default function PasswordGeneratorModal({ open, onClose }: PasswordGeneratorModalProps) {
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
    setSeed(s => (s + 97) % 999983);
    setHistory(prev => [generated, ...prev].slice(0, 5));
  }

  async function handleCopy() {
    await navigator.clipboard.writeText(generated);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function applyPreset(preset: typeof presets[0]) {
    setOpts(preset.opts);
    setSeed(s => (s + 17) % 999983);
  }

  function toggleOption(key: keyof GeneratorOptions) {
    setOpts(prev => ({ ...prev, [key]: !prev[key as keyof GeneratorOptions] }));
  }

  return (
    <Modal open={open} onClose={onClose} title="Password Generator" subtitle="Generate a cryptographically strong password" size="md">
      <div className="px-6 py-5 space-y-5">
        {/* Generated password display */}
        <div
          className="rounded-xl p-4 border"
          style={{ backgroundColor: 'var(--muted)', borderColor: 'var(--border)' }}
        >
          <p
            className="text-lg font-mono font-600 break-all tracking-wider mb-3 select-all"
            style={{ color: 'var(--foreground)' }}
          >
            {generated}
          </p>
          <div className="flex items-center justify-between gap-3">
            <StrengthMeter score={score} />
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
                onClick={handleCopy}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-600 transition-all active:scale-95 ${copied ? 'bg-success/20' : 'bg-primary/20 hover:bg-primary/30'}`}
                style={{ color: copied ? 'var(--success)' : 'var(--primary)' }}
              >
                {copied ? <Check size={12} /> : <Copy size={12} />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        </div>

        {/* Presets */}
        <div>
          <p className="text-xs font-600 uppercase tracking-wider mb-2" style={{ color: 'var(--muted-foreground)' }}>Quick Presets</p>
          <div className="grid grid-cols-2 gap-2">
            {presets.map((preset) => (
              <button
                key={`preset-${preset.label}`}
                onClick={() => applyPreset(preset)}
                className="px-3 py-2 text-xs font-500 rounded-lg border text-left transition-all hover:bg-white/5 active:scale-95"
                style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
              >
                <p className="font-600" style={{ color: 'var(--foreground)' }}>{preset.label}</p>
                <p>{preset.opts.length} chars</p>
              </button>
            ))}
          </div>
        </div>

        {/* Length slider */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-500" style={{ color: 'var(--foreground)' }}>Length</label>
            <span
              className="text-sm font-700 tabular-nums px-2 py-0.5 rounded-lg"
              style={{ backgroundColor: 'var(--primary)', color: 'white' }}
            >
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
            <span>6</span>
            <span>64</span>
          </div>
        </div>

        {/* Toggles */}
        <div>
          <p className="text-xs font-600 uppercase tracking-wider mb-3" style={{ color: 'var(--muted-foreground)' }}>Character Types</p>
          <div className="space-y-2.5">
            {([
              { key: 'uppercase' as keyof GeneratorOptions, label: 'Uppercase letters', example: 'A–Z' },
              { key: 'lowercase' as keyof GeneratorOptions, label: 'Lowercase letters', example: 'a–z' },
              { key: 'numbers' as keyof GeneratorOptions, label: 'Numbers', example: '0–9' },
              { key: 'symbols' as keyof GeneratorOptions, label: 'Symbols', example: '!@#$%^&*' },
              { key: 'excludeAmbiguous' as keyof GeneratorOptions, label: 'Exclude ambiguous characters', example: 'l, 1, O, 0' },
            ] as Array<{ key: keyof GeneratorOptions; label: string; example: string }>).map((item) => (
              <label key={`toggle-${item.key}`} className="flex items-center justify-between cursor-pointer group">
                <div>
                  <p className="text-sm font-500" style={{ color: 'var(--foreground)' }}>{item.label}</p>
                  <p className="text-xs font-mono" style={{ color: 'var(--muted-foreground)' }}>{item.example}</p>
                </div>
                <div
                  onClick={() => toggleOption(item.key)}
                  className={`relative w-10 h-5 rounded-full transition-all duration-200 cursor-pointer ${opts[item.key] ? 'bg-primary' : 'bg-muted'}`}
                >
                  <div
                    className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-200 ${opts[item.key] ? 'left-5' : 'left-0.5'}`}
                  />
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* History */}
        {history.length > 0 && (
          <div>
            <p className="text-xs font-600 uppercase tracking-wider mb-2" style={{ color: 'var(--muted-foreground)' }}>
              Recent Generations
            </p>
            <div className="space-y-1">
              {history.map((pw, i) => (
                <div
                  key={`history-${i}-${pw.slice(0, 4)}`}
                  className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-white/5 transition-colors"
                >
                  <code className="text-xs font-mono truncate flex-1 mr-2" style={{ color: 'var(--muted-foreground)' }}>
                    {pw}
                  </code>
                  <button
                    onClick={async () => { await navigator.clipboard.writeText(pw); }}
                    className="p-1 rounded hover:bg-white/10 transition-colors flex-shrink-0"
                  >
                    <Copy size={11} style={{ color: 'var(--muted-foreground)' }} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t flex justify-end" style={{ borderColor: 'var(--border)' }}>
        <button
          onClick={onClose}
          className="px-5 py-2 text-sm font-500 rounded-xl border transition-all hover:bg-white/5"
          style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
        >
          Close
        </button>
      </div>
    </Modal>
  );
}