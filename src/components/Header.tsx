import { motion } from 'framer-motion';
import { Calculator, CalendarDays, DatabaseBackup, Palette } from 'lucide-react';
import type { ThemeId } from '../themes';
import { formatNumber } from '../utils/jajan';
import { ThemeEmblem } from './ThemeIcons';

interface HeaderProps {
  activeTab: 0 | 1;
  onSelectTab: (tab: 0 | 1) => void;
  totalPcsAllTime: number;
  activeTheme: ThemeId;
  onOpenThemePicker: () => void;
  onOpenBackup: () => void;
}

export function Header({
  activeTab,
  onSelectTab,
  totalPcsAllTime,
  activeTheme,
  onOpenThemePicker,
  onOpenBackup,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-header backdrop-blur-xl border-b border-line transition-colors duration-300">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Zone 1: Clean single-line brand wordmark with active theme emblem */}
        <button
          type="button"
          onClick={() => onSelectTab(0)}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-xl cursor-pointer"
        >
          <span
            className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm transition-transform duration-200 group-hover:scale-105 group-active:scale-95 ${
              activeTheme === 'default'
                ? 'bg-accent text-accent-fg'
                : 'bg-surface border border-line'
            }`}
          >
            <ThemeEmblem
              theme={activeTheme}
              className={activeTheme === 'default' ? 'w-5 h-5' : 'w-7 h-7'}
            />
          </span>
          <span className="font-display font-bold text-base sm:text-lg tracking-tight text-ink">
            Jurnal Stok Jajan
          </span>
        </button>

        {/* Zone 2: Desktop inline segmented tab navigation */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center p-1 rounded-xl bg-surface-muted border border-line transition-colors duration-300"
        >
          {[
            { index: 0 as const, label: 'Jurnal Harian', icon: CalendarDays },
            { index: 1 as const, label: 'Total & Hitung 100 Pcs', icon: Calculator },
          ].map(({ index, label, icon: Icon }) => {
            const isActive = activeTab === index;
            return (
              <button
                key={index}
                type="button"
                onClick={() => onSelectTab(index)}
                className={`relative px-4 py-1.5 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive ? 'text-ink' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="desktop-tab-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-0 bg-surface rounded-lg shadow-sm border border-line"
                  />
                )}
                <Icon className="relative z-10 w-4 h-4" strokeWidth={2.2} />
                <span className="relative z-10">{label}</span>
                {index === 1 && (
                  <span
                    className={`relative z-10 text-xs font-semibold tabular-nums transition-colors ${
                      isActive ? 'text-accent-soft-fg' : 'text-ink-muted'
                    }`}
                  >
                    · {formatNumber(totalPcsAllTime)}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme picker & Backup actions */}
        <div className="flex items-center gap-2 shrink-0">
          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.94 }}
            onClick={onOpenThemePicker}
            aria-label="Pilih tema aplikasi"
            title="Pilih Tema"
            className="min-h-[40px] min-w-[40px] px-3 rounded-xl bg-accent-soft hover:bg-accent-soft-hover border border-accent-soft-border text-accent-soft-fg flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Palette className="w-4 h-4" strokeWidth={2.2} />
            <span className="hidden sm:inline whitespace-nowrap">Tema</span>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.94 }}
            onClick={onOpenBackup}
            aria-label="Backup dan pengaturan data"
            title="Backup & Pengaturan Data"
            className="min-h-[40px] min-w-[40px] px-3 rounded-xl bg-surface hover:bg-surface-hover border border-line text-ink-secondary hover:text-ink flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer"
          >
            <DatabaseBackup className="w-4 h-4" strokeWidth={2.2} />
            <span className="hidden sm:inline whitespace-nowrap">Backup</span>
          </motion.button>
        </div>
      </div>

      {/* Mobile compact segmented bar */}
      <div className="md:hidden px-4 pb-2.5">
        <div className="grid grid-cols-2 p-1 rounded-xl bg-surface-muted border border-line">
          {[
            { index: 0 as const, label: 'Jurnal Harian', icon: CalendarDays },
            { index: 1 as const, label: 'Hitung 100 Pcs', icon: Calculator },
          ].map(({ index, label, icon: Icon }) => {
            const isActive = activeTab === index;
            return (
              <button
                key={index}
                type="button"
                onClick={() => onSelectTab(index)}
                className={`relative min-h-[38px] px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                  isActive ? 'text-ink' : 'text-ink-muted'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-tab-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-0 bg-surface rounded-lg shadow-sm border border-line"
                  />
                )}
                <Icon className="relative z-10 w-3.5 h-3.5 shrink-0" strokeWidth={2.25} />
                <span className="relative z-10 truncate">{label}</span>
                {index === 1 && (
                  <span
                    className={`relative z-10 text-[11px] font-semibold tabular-nums ${
                      isActive ? 'text-accent-soft-fg' : 'text-ink-muted'
                    }`}
                  >
                    ({formatNumber(totalPcsAllTime)})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
