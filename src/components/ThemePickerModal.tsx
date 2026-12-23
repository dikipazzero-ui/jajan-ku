import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Palette, X } from 'lucide-react';
import { THEMES, type ThemeId } from '../themes';
import { ThemeAccentIcon, ThemeEmblem } from './ThemeIcons';

interface ThemePickerModalProps {
  open: boolean;
  activeTheme: ThemeId;
  onSelectTheme: (theme: ThemeId) => void;
  onClose: () => void;
}

export function ThemePickerModal({
  open,
  activeTheme,
  onSelectTheme,
  onClose,
}: ThemePickerModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Pilih tema aplikasi"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 backdrop-blur-[3px]"
            style={{ backgroundColor: 'var(--backdrop-overlay)' }}
          />

          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="relative z-10 w-full max-w-lg bg-surface text-ink rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-elevated border border-line pb-safe sm:pb-6"
          >
            <div className="sm:hidden w-10 h-1 bg-line-strong rounded-full mx-auto -mt-1.5 mb-3.5" />

            <div className="flex items-center justify-between gap-3 pb-4 border-b border-line">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-accent-soft text-accent-soft-fg flex items-center justify-center shrink-0">
                  <Palette className="w-5 h-5" strokeWidth={2.2} />
                </span>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-base sm:text-lg text-ink truncate">
                    Pilih Tema Aplikasi
                  </h3>
                  <p className="text-xs text-ink-muted truncate">
                    Ubah warna, ikon & suasana animasi
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup"
                className="min-h-[36px] min-w-[36px] rounded-xl text-ink-muted hover:text-ink hover:bg-surface-muted flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" strokeWidth={2.2} />
              </button>
            </div>

            <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {THEMES.map((theme) => {
                const isSelected = theme.id === activeTheme;
                return (
                  <motion.button
                    key={theme.id}
                    type="button"
                    whileHover={{ y: -2, scale: 1.01 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => onSelectTheme(theme.id)}
                    className={`relative p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col gap-3 overflow-hidden ${
                      isSelected
                        ? 'border-accent bg-accent-soft/60 shadow-soft'
                        : 'border-line bg-surface-hover/50 hover:border-line-strong'
                    }`}
                  >
                    {/* Preview banner row */}
                    <div className="flex items-center justify-between gap-2 w-full">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-sm shrink-0 border"
                          style={{
                            backgroundColor: theme.swatches[0],
                            borderColor: `${theme.swatches[1]}45`,
                            color: theme.swatches[1],
                          }}
                        >
                          <ThemeEmblem theme={theme.id} className="w-7 h-7" animateIcon={isSelected} />
                        </span>
                        {theme.id !== 'default' && (
                          <span className="opacity-85">
                            <ThemeAccentIcon theme={theme.id} className="w-5 h-5" />
                          </span>
                        )}
                      </div>

                      {isSelected ? (
                        <motion.span
                          layoutId="theme-selected-check"
                          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                          className="w-6 h-6 rounded-full bg-accent text-accent-fg flex items-center justify-center shrink-0"
                        >
                          <Check className="w-3.5 h-3.5" strokeWidth={3} />
                        </motion.span>
                      ) : (
                        <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                          {theme.swatches.map((hex, i) => (
                            <span
                              key={i}
                              className="w-3 h-3 rounded-full border border-black/15"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="font-display font-bold text-sm text-ink truncate">
                        {theme.name}
                      </p>
                      <p className="text-xs text-ink-muted mt-0.5 leading-snug">
                        {theme.subtitle}
                      </p>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
