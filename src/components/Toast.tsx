import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import type { ToastState } from '../types';

interface ToastProps {
  toast: ToastState | null;
}

export function Toast({ toast }: ToastProps) {
  return (
    <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 pointer-events-none px-4 w-full max-w-sm flex justify-center">
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 480, damping: 32 }}
            role="status"
            aria-live="polite"
            style={{
              backgroundColor: 'var(--toast-bg)',
              color: 'var(--toast-fg)',
            }}
            className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl backdrop-blur-md shadow-elevated text-xs sm:text-sm font-semibold border border-white/15"
          >
            {toast.tone === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" strokeWidth={2.25} />
            ) : toast.tone === 'info' ? (
              <Info className="w-4 h-4 text-sky-400 shrink-0" strokeWidth={2.25} />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" strokeWidth={2.25} />
            )}
            <span className="truncate">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
