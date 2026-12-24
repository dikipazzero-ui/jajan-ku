import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  ChevronRight,
  Database,
  Download,
  Pencil,
  PlusCircle,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { ConfirmDialogState, JajanRecord, PriceMap, SnackPriceTier } from '../types';
import { HARGA_PER_100_PCS, getSnackPriceTier } from '../utils/jajan';
import { PriceTierToggle } from './PriceTierToggle';

interface ModalSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  icon: ReactNode;
  iconWrapClass?: string;
  maxWidthClass?: string;
  children: ReactNode;
}

function ModalSheet({
  open,
  onClose,
  title,
  icon,
  iconWrapClass = 'bg-accent-soft text-accent-soft-fg',
  maxWidthClass = 'max-w-md',
  children,
}: ModalSheetProps) {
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
          aria-label={title}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            style={{ backgroundColor: 'var(--backdrop-overlay)' }}
            className="absolute inset-0 backdrop-blur-[3px]"
          />

          <motion.div
            initial={{ opacity: 0, y: 36, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className={`relative z-10 w-full ${maxWidthClass} bg-surface text-ink rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-elevated border border-line pb-safe sm:pb-6`}
          >
            <div className="sm:hidden w-10 h-1 bg-line-strong rounded-full mx-auto -mt-1.5 mb-3.5" />

            <div className="flex items-center justify-between gap-3 pb-4 border-b border-line">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${iconWrapClass}`}
                >
                  {icon}
                </span>
                <h3 className="font-display font-bold text-base sm:text-lg text-ink truncate">
                  {title}
                </h3>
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

            <div className="pt-4">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface AddJajanModalProps {
  open: boolean;
  defaultDate: string;
  suggestions: string[];
  priceMap: PriceMap;
  onClose: () => void;
  onAdd: (date: string, nama: string, jumlah: number, hargaPer100: SnackPriceTier) => void;
}

export function AddJajanModal({
  open,
  defaultDate,
  suggestions,
  priceMap,
  onClose,
  onAdd,
}: AddJajanModalProps) {
  const [date, setDate] = useState(defaultDate);
  const [nama, setNama] = useState('');
  const [jumlah, setJumlah] = useState('');
  const [hargaPer100, setHargaPer100] = useState<SnackPriceTier>(HARGA_PER_100_PCS);
  const [tierTouched, setTierTouched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setDate(defaultDate);
      setNama('');
      setJumlah('');
      setHargaPer100(HARGA_PER_100_PCS);
      setTierTouched(false);
      const timer = setTimeout(() => inputRef.current?.focus(), 140);
      return () => clearTimeout(timer);
    }
  }, [open, defaultDate]);

  const handleNameChange = (val: string) => {
    setNama(val);
    if (!tierTouched) {
      setHargaPer100(getSnackPriceTier(val, priceMap));
    } else if (val.trim()) {
      const normalized = val.trim().toLowerCase();
      if (priceMap[normalized]) {
        setHargaPer100(priceMap[normalized]);
      }
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = nama.trim();
    const qty = parseInt(jumlah, 10);
    if (!date || !cleanName || Number.isNaN(qty) || qty <= 0) return;
    onAdd(date, cleanName, qty, hargaPer100);
    onClose();
  };

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title="Catat Stok Jajan Baru"
      icon={<PlusCircle className="w-5 h-5" strokeWidth={2.2} />}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
            Tanggal Pencatatan
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="theme-input w-full h-11 px-3.5 rounded-xl bg-input border border-line text-sm font-medium text-ink focus:bg-surface focus:outline-none transition"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
            Nama Jajan
          </label>
          <input
            ref={inputRef}
            type="text"
            value={nama}
            onChange={(e) => handleNameChange(e.target.value)}
            list="jajan-modal-suggestions"
            placeholder="Contoh: Keripik Pisang, Basreng..."
            required
            autoComplete="off"
            className="theme-input w-full h-11 px-3.5 rounded-xl bg-input border border-line text-sm font-medium text-ink placeholder:text-ink-muted/75 focus:bg-surface focus:outline-none transition"
          />
          <datalist id="jajan-modal-suggestions">
            {suggestions.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
              Jumlah (Pcs)
            </label>
            <input
              type="number"
              value={jumlah}
              onChange={(e) => setJumlah(e.target.value)}
              min={1}
              step={1}
              placeholder="Contoh: 50"
              required
              className="theme-input w-full h-11 px-3.5 rounded-xl bg-input border border-line text-sm font-semibold tabular-nums text-ink placeholder:text-ink-muted/75 focus:bg-surface focus:outline-none transition"
            />
          </div>
          <div>
            <span className="block text-xs font-semibold text-ink-secondary mb-1.5">
              Harga / 100 Pcs
            </span>
            <PriceTierToggle
              value={hargaPer100}
              onChange={(tier) => {
                setHargaPer100(tier);
                setTierTouched(true);
              }}
              layoutId="add-modal-price-tier"
              compact
            />
          </div>
        </div>

        <div className="pt-2 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-4 rounded-xl bg-surface-muted hover:bg-surface-hover text-ink text-sm font-semibold transition-colors cursor-pointer"
          >
            Batal
          </button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="submit"
            className="min-h-[42px] px-5 rounded-xl bg-accent hover:bg-accent-hover text-accent-fg text-sm font-semibold shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" strokeWidth={2.4} />
            <span>Simpan Jajan</span>
          </motion.button>
        </div>
      </form>
    </ModalSheet>
  );
}

interface EditJajanModalProps {
  record: JajanRecord | null;
  suggestions: string[];
  priceMap: PriceMap;
  onClose: () => void;
  onSave: (updated: JajanRecord, hargaPer100: SnackPriceTier) => void;
}

export function EditJajanModal({
  record,
  suggestions,
  priceMap,
  onClose,
  onSave,
}: EditJajanModalProps) {
  const [date, setDate] = useState('');
  const [nama, setNama] = useState('');
  const [jumlah, setJumlah] = useState('');
  const [hargaPer100, setHargaPer100] = useState<SnackPriceTier>(HARGA_PER_100_PCS);

  useEffect(() => {
    if (record) {
      setDate(record.date);
      setNama(record.nama);
      setJumlah(String(record.jumlah));
      setHargaPer100(getSnackPriceTier(record.nama, priceMap, record.hargaPer100));
    }
  }, [record, priceMap]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!record) return;
    const cleanName = nama.trim();
    const qty = parseInt(jumlah, 10);
    if (!date || !cleanName || Number.isNaN(qty) || qty <= 0) return;
    onSave({ ...record, date, nama: cleanName, jumlah: qty, hargaPer100 }, hargaPer100);
    onClose();
  };

  return (
    <ModalSheet
      open={Boolean(record)}
      onClose={onClose}
      title="Edit Catatan Jajan"
      icon={<Pencil className="w-4 h-4" strokeWidth={2.2} />}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
            Tanggal Pencatatan
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
            className="theme-input w-full h-11 px-3.5 rounded-xl bg-input border border-line text-sm font-medium text-ink focus:bg-surface focus:outline-none transition"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
            Nama Jajan
          </label>
          <input
            type="text"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            list="jajan-edit-suggestions"
            required
            className="theme-input w-full h-11 px-3.5 rounded-xl bg-input border border-line text-sm font-medium text-ink focus:bg-surface focus:outline-none transition"
          />
          <datalist id="jajan-edit-suggestions">
            {suggestions.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-ink-secondary mb-1.5">
              Jumlah (Pcs)
            </label>
            <input
              type="number"
              value={jumlah}
              onChange={(e) => setJumlah(e.target.value)}
              min={1}
              step={1}
              required
              className="theme-input w-full h-11 px-3.5 rounded-xl bg-input border border-line text-sm font-semibold tabular-nums text-ink focus:bg-surface focus:outline-none transition"
            />
          </div>
          <div>
            <span className="block text-xs font-semibold text-ink-secondary mb-1.5">
              Harga / 100 Pcs
            </span>
            <PriceTierToggle
              value={hargaPer100}
              onChange={setHargaPer100}
              layoutId="edit-modal-price-tier"
              compact
            />
          </div>
        </div>
        <p className="text-[11px] text-ink-muted leading-snug -mt-1">
          Harga per 100 pcs otomatis diterapkan ke semua catatan dengan nama jajan yang sama.
        </p>

        <div className="pt-2 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-4 rounded-xl bg-surface-muted hover:bg-surface-hover text-ink text-sm font-semibold transition-colors cursor-pointer"
          >
            Batal
          </button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            type="submit"
            className="min-h-[42px] px-5 rounded-xl bg-accent hover:bg-accent-hover text-accent-fg text-sm font-semibold shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" strokeWidth={2.4} />
            <span>Simpan Perubahan</span>
          </motion.button>
        </div>
      </form>
    </ModalSheet>
  );
}

interface BackupModalProps {
  open: boolean;
  onClose: () => void;
  onExportJSON: () => void;
  onImportJSON: (file: File) => void;
  onLoadSample: () => void;
  onRequestResetAll: () => void;
}

export function BackupModal({
  open,
  onClose,
  onExportJSON,
  onImportJSON,
  onLoadSample,
  onRequestResetAll,
}: BackupModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onImportJSON(file);
    e.target.value = '';
  };

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title="Backup & Manajemen Data"
      icon={<Database className="w-4 h-4" strokeWidth={2.2} />}
    >
      <p className="text-sm text-ink-secondary leading-relaxed mb-4">
        Data otomatis tersimpan di perangkat Anda. Unduh backup JSON agar catatan tetap aman atau pulihkan kapan saja.
      </p>

      <div className="space-y-2.5">
        <button
          type="button"
          onClick={onExportJSON}
          className="w-full min-h-[48px] px-4 rounded-xl bg-accent-soft hover:bg-accent-soft-hover text-accent-soft-fg border border-accent-soft-border text-sm font-semibold flex items-center justify-between transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <Download className="w-4 h-4" strokeWidth={2.2} />
            <span>Unduh Backup Data (.JSON)</span>
          </span>
          <ChevronRight className="w-4 h-4 opacity-75" strokeWidth={2.2} />
        </button>

        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="w-full min-h-[48px] px-4 rounded-xl bg-surface-hover hover:bg-surface-muted text-ink border border-line text-sm font-semibold flex items-center justify-between transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <Upload className="w-4 h-4 text-ink-muted" strokeWidth={2.2} />
            <span>Pulihkan Data dari File (.JSON)</span>
          </span>
          <ChevronRight className="w-4 h-4 text-ink-muted" strokeWidth={2.2} />
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          className="sr-only"
          onChange={handleFileChange}
        />

        <button
          type="button"
          onClick={onLoadSample}
          className="w-full min-h-[48px] px-4 rounded-xl bg-surface hover:bg-surface-hover text-ink border border-line text-sm font-semibold flex items-center justify-between transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-2.5">
            <Sparkles className="w-4 h-4 text-accent-soft-fg" strokeWidth={2.2} />
            <span>Muat Contoh Data Jurnal Jajan</span>
          </span>
          <ChevronRight className="w-4 h-4 text-ink-muted" strokeWidth={2.2} />
        </button>

        <div className="pt-1">
          <button
            type="button"
            onClick={onRequestResetAll}
            className="w-full min-h-[48px] px-4 rounded-xl bg-danger-bg hover:bg-danger-hover text-danger-fg border border-danger-border text-sm font-semibold flex items-center justify-between transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <Trash2 className="w-4 h-4" strokeWidth={2.2} />
              <span>Hapus Semua Catatan Jajan</span>
            </span>
            <ChevronRight className="w-4 h-4 opacity-75" strokeWidth={2.2} />
          </button>
        </div>
      </div>
    </ModalSheet>
  );
}

interface ConfirmModalProps {
  state: ConfirmDialogState | null;
  onClose: () => void;
}

export function ConfirmModal({ state, onClose }: ConfirmModalProps) {
  return (
    <ModalSheet
      open={Boolean(state)}
      onClose={onClose}
      title={state?.title ?? 'Konfirmasi'}
      icon={<AlertTriangle className="w-5 h-5" strokeWidth={2.2} />}
      iconWrapClass="bg-danger-bg text-danger-fg"
      maxWidthClass="max-w-sm"
    >
      <p className="text-sm text-ink-secondary leading-relaxed mb-5">
        {state?.description}
      </p>
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="min-h-[42px] px-4 rounded-xl bg-surface-muted hover:bg-surface-hover text-ink text-sm font-semibold transition-colors cursor-pointer"
        >
          Batal
        </button>
        <motion.button
          whileTap={{ scale: 0.97 }}
          type="button"
          onClick={() => {
            state?.onConfirm();
            onClose();
          }}
          className="min-h-[42px] px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          {state?.confirmLabel ?? 'Ya, Hapus'}
        </motion.button>
      </div>
    </ModalSheet>
  );
}
