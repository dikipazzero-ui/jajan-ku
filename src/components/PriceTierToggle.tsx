import { motion } from 'framer-motion';
import type { SnackPriceTier } from '../types';
import { HARGA_PER_100_PCS, HARGA_PER_100_SPESIAL } from '../utils/jajan';

interface PriceTierToggleProps {
  value: SnackPriceTier;
  onChange: (tier: SnackPriceTier) => void;
  layoutId: string;
  compact?: boolean;
}

const TIERS: Array<{ value: SnackPriceTier; label: string; shortLabel: string }> = [
  { value: HARGA_PER_100_PCS, label: 'Rp 15.000', shortLabel: '15rb' },
  { value: HARGA_PER_100_SPESIAL, label: 'Rp 18.000', shortLabel: '18rb' },
];

export function PriceTierToggle({
  value,
  onChange,
  layoutId,
  compact = false,
}: PriceTierToggleProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Harga per 100 pcs"
      className={`grid grid-cols-2 p-1 rounded-xl bg-surface-muted border border-line ${
        compact ? 'h-11' : 'h-11'
      }`}
    >
      {TIERS.map((tier) => {
        const isActive = value === tier.value;
        const isSpecial = tier.value === HARGA_PER_100_SPESIAL;
        return (
          <button
            key={tier.value}
            type="button"
            role="radio"
            aria-checked={isActive}
            onClick={() => onChange(tier.value)}
            className={`relative rounded-lg text-xs font-semibold tabular-nums flex items-center justify-center transition-colors whitespace-nowrap cursor-pointer px-2 ${
              isActive
                ? isSpecial
                  ? 'text-amber-800 dark:text-amber-200'
                  : 'text-ink'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                className={`absolute inset-0 rounded-lg shadow-sm border ${
                  isSpecial
                    ? 'bg-amber-100 border-amber-300/90'
                    : 'bg-surface border-line'
                }`}
              />
            )}
            <span className={`relative z-10 ${isActive && isSpecial ? 'text-amber-900' : ''}`}>
              {compact ? tier.shortLabel : tier.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
