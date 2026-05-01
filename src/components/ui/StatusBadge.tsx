import React from 'react';

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'muted' | 'primary';

interface StatusBadgeProps {
  variant: BadgeVariant;
  label: string;
  dot?: boolean;
  size?: 'sm' | 'md';
}

const variantStyles: Record<BadgeVariant, { bg: string; text: string; dot: string }> = {
  success: { bg: 'var(--success-bg)', text: 'var(--success)', dot: 'var(--success)' },
  warning: { bg: 'var(--warning-bg)', text: 'var(--warning)', dot: 'var(--warning)' },
  danger: { bg: 'var(--danger-bg)', text: 'var(--danger)', dot: 'var(--danger)' },
  info: { bg: 'var(--info-bg)', text: 'var(--info)', dot: 'var(--info)' },
  muted: { bg: 'var(--muted)', text: 'var(--muted-foreground)', dot: 'var(--muted-foreground)' },
  primary: { bg: 'rgba(124,58,237,0.15)', text: 'var(--primary)', dot: 'var(--primary)' },
};

export default function StatusBadge({ variant, label, dot = false, size = 'sm' }: StatusBadgeProps) {
  const styles = variantStyles[variant];
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-500 rounded-full ${size === 'sm' ? 'text-[11px] px-2 py-0.5' : 'text-xs px-2.5 py-1'}`}
      style={{ backgroundColor: styles.bg, color: styles.text }}
    >
      {dot && (
        <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: styles.dot }} />
      )}
      {label}
    </span>
  );
}