'use client';
import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface CopyButtonProps {
  value: string;
  size?: number;
  className?: string;
}

export default function CopyButton({ value, size = 14, className = '' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback — backend integration point for secure clipboard API
    }
  }

  return (
    <button
      onClick={handleCopy}
      title={copied ? 'Copied!' : 'Copy to clipboard'}
      className={`p-1.5 rounded-md transition-all duration-150 active:scale-95 ${
        copied ? 'bg-success/20' : 'hover:bg-white/10'
      } ${className}`}
    >
      {copied
        ? <Check size={size} style={{ color: 'var(--success)' }} />
        : <Copy size={size} style={{ color: 'var(--muted-foreground)' }} />
      }
    </button>
  );
}