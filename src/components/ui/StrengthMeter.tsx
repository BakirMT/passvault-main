import React from 'react';

interface StrengthMeterProps {
  score: number; // 0-4
  showLabel?: boolean;
  compact?: boolean;
}

const levels = [
  { label: 'Very Weak', color: 'var(--strength-weak)', bars: 1 },
  { label: 'Weak', color: 'var(--strength-weak)', bars: 1 },
  { label: 'Fair', color: 'var(--strength-fair)', bars: 2 },
  { label: 'Good', color: 'var(--strength-good)', bars: 3 },
  { label: 'Strong', color: 'var(--strength-strong)', bars: 4 },
];

export default function StrengthMeter({ score, showLabel = true, compact = false }: StrengthMeterProps) {
  const level = levels[Math.min(score, 4)];
  return (
    <div className={`flex items-center gap-2 ${compact ? '' : 'w-full'}`}>
      <div className={`flex gap-1 ${compact ? 'w-16' : 'flex-1'}`}>
        {[0, 1, 2, 3].map((i) => (
          <div
            key={`bar-${i}`}
            className={`h-1.5 flex-1 rounded-full transition-all duration-300`}
            style={{
              backgroundColor: i < level.bars ? level.color : 'var(--muted)',
            }}
          />
        ))}
      </div>
      {showLabel && (
        <span className="text-[11px] font-500 whitespace-nowrap" style={{ color: level.color }}>
          {level.label}
        </span>
      )}
    </div>
  );
}