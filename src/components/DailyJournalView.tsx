import { useMemo, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CalendarCheck,
  CalendarX,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Columns3,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import type { JajanRecord, PriceMap, SnackPriceTier } from '../types';
import type { ThemeId } from '../themes';
import {
  HARGA_PER_100_PCS,
  HARGA_PER_100_SPESIAL,
  calculateTotalsByTier,
  calculateValueFrom100Pcs,
  formatFullDateID,
  formatMonthLabel,
  formatNumber,
  formatRupiah,
  getDateParts,
  getSnackPriceTier,
  getTodayISO,
  normalizeSnackKey,
} from '../utils/jajan';
import { AnimatedNumber } from './AnimatedNumber';
import { PriceTierToggle } from './PriceTierToggle';
import { ThemeAccentIcon, ThemeEmblem } from './ThemeIcons';

interface DailyJournalViewProps {
  records: JajanRecord[];
  priceMap: PriceMap;
  activeDate: string;
  monthFilter: string;
  monthOptions: string[];
  suggestions: string[];
  activeTheme: ThemeId;
  onSetActiveDate: (date: string, autoScroll?: boolean) => void;
  onShiftActiveDate: (delta: number) => void;
  onGoToToday: () => void;
  onMonthFilterChange: (value: string) => void;
  onQuickAdd: (nama: string, jumlah: number, hargaPer100: SnackPriceTier) => void;
  onToggleSnackPrice: (nama: string, nextTier: SnackPriceTier) => void;
  onOpenAddModalForDate: (date: string) => void;
  onEditRecord: (record: JajanRecord) => void;
  onRequestDeleteRecord: (record: JajanRecord) => void;
  onJumpToCalculator: () => void;
  onPrefillFeedback: (name: string) => void;
}

export function DailyJournalView({
  records,
  priceMap,
  activeDate,
  monthFilter,
  monthOptions,
  suggestions,
  activeTheme,
  onSetActiveDate,
  onShiftActiveDate,
  onGoToToday,
  onMonthFilterChange,
  onQuickAdd,
  onToggleSnackPrice,
  onOpenAddModalForDate,
  onEditRecord,
  onRequestDeleteRecord,
  onJumpToCalculator,
  onPrefillFeedback,
}: DailyJournalViewProps) {
  const [nama, setNama] = useState('');
  const [jumlah, setJumlah] = useState('');
  const [hargaPer100, setHargaPer100] = useState<SnackPriceTier>(HARGA_PER_100_PCS);
  const [tierTouched, setTierTouched] = useState(false);
  const namaInputRef = useRef<HTMLInputElement>(null);
  const jumlahInputRef = useRef<HTMLInputElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const todayISO = getTodayISO();

  const { sortedDates, byDate } = useMemo(() => {
    const map = new Map<string, JajanRecord[]>();
    for (const item of records) {
      if (monthFilter !== 'ALL' && !item.date.startsWith(monthFilter)) continue;
      const list = map.get(item.date);
      if (list) list.push(item);
      else map.set(item.date, [item]);
    }
    if (monthFilter === 'ALL' || activeDate.startsWith(monthFilter)) {
      if (!map.has(activeDate)) map.set(activeDate, []);
    }
    const sorted = Array.from(map.keys()).sort((a, b) => b.localeCompare(a));
    return { sortedDates: sorted, byDate: map };
  }, [records, monthFilter, activeDate]);

  const { catalogItems, grandTotalPcs, maxItemPcs } = useMemo(() => {
    const grouped = new Map<
      string,
      { name: string; totalPcs: number; count: number; tier: SnackPriceTier }
    >();
    let total = 0;

    for (const item of records) {
      if (monthFilter !== 'ALL' && !item.date.startsWith(monthFilter)) continue;
      const key = normalizeSnackKey(item.nama);
      const qty = Number(item.jumlah) || 0;
      const tier = getSnackPriceTier(item.nama, priceMap, item.hargaPer100);
      total += qty;
      const existing = grouped.get(key);
      if (existing) {
        existing.totalPcs += qty;
        existing.count += 1;
        existing.tier = tier;
      } else {
        grouped.set(key, { name: item.nama.trim(), totalPcs: qty, count: 1, tier });
      }
    }

    const items = Array.from(grouped.values()).sort((a, b) => b.totalPcs - a.totalPcs);
    return {
      catalogItems: items,
      grandTotalPcs: total,
      maxItemPcs: items[0]?.totalPcs ?? 1,
    };
  }, [records, priceMap, monthFilter]);

  const handleNamaChange = (val: string) => {
    setNama(val);
    const key = normalizeSnackKey(val);
    if (!tierTouched) {
      setHargaPer100(getSnackPriceTier(val, priceMap));
    } else if (key && priceMap[key]) {
      setHargaPer100(priceMap[key]);
    }
  };

  const handleQuickSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = nama.trim();
    const qty = parseInt(jumlah, 10);
    if (!cleanName || Number.isNaN(qty) || qty <= 0) return;
    onQuickAdd(cleanName, qty, hargaPer100);
    setNama('');
    setJumlah('');
    setHargaPer100(HARGA_PER_100_PCS);
    setTierTouched(false);
    namaInputRef.current?.focus();
  };

  const handlePrefill = (itemName: string, tier: SnackPriceTier) => {
    setNama(itemName);
    setHargaPer100(tier);
    setTierTouched(true);
    namaInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => jumlahInputRef.current?.focus(), 200);
    onPrefillFeedback(itemName);
  };

  const scrollColumns = (px: number) => {
    trackRef.current?.scrollBy({ left: px, behavior: 'smooth' });
  };

  const handleSelectDateAndScroll = (dateStr: string) => {
    onSetActiveDate(dateStr, true);
    setTimeout(() => {
      const target = trackRef.current?.querySelector(`[data-col-date="${dateStr}"]`);
      if (target instanceof HTMLElement) {
        target.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
      }
    }, 60);
  };

  return (
    <div className="space-y-6">
      {/* Unified Date Controller & Quick Entry Card */}
      <section className="bg-surface rounded-3xl p-4 sm:p-6 border border-line shadow-soft">
        {/* Date Navigation Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 pb-5 border-b border-line">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-11 h-11 rounded-2xl bg-accent-soft text-accent-soft-fg flex items-center justify-center shrink-0">
              <CalendarCheck className="w-5 h-5" strokeWidth={2.2} />
            </span>
            <div className="min-w-0">
              <span className="text-xs font-medium text-ink-muted block">
                Tanggal jurnal aktif
              </span>
              <AnimatePresence mode="wait">
                <motion.h2
                  key={activeDate}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="font-display font-bold text-base sm:text-xl text-ink truncate"
                >
                  {formatFullDateID(activeDate)}
                </motion.h2>
              </AnimatePresence>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap sm:flex-nowrap">
            {activeTheme !== 'default' && (
              <span className="hidden lg:flex items-center justify-center mr-1">
                <ThemeAccentIcon theme={activeTheme} className="w-7 h-7" />
              </span>
            )}

            <button
              type="button"
              onClick={() => onShiftActiveDate(-1)}
              aria-label="Tanggal sebelumnya"
              className="min-h-[40px] min-w-[40px] rounded-xl bg-surface-hover hover:bg-accent-soft text-ink-secondary hover:text-accent-soft-fg border border-line flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={2.3} />
            </button>

            <label className="relative cursor-pointer shrink-0">
              <input
                type="date"
                value={activeDate}
                onChange={(e) => {
                  if (e.target.value) handleSelectDateAndScroll(e.target.value);
                }}
                className="sr-only"
              />
              <span className="min-h-[40px] px-3.5 rounded-xl bg-accent-soft hover:bg-accent-soft-hover text-accent-soft-fg text-xs font-semibold border border-accent-soft-border inline-flex items-center gap-1.5 transition-colors whitespace-nowrap">
                <Calendar className="w-3.5 h-3.5" strokeWidth={2.25} />
                <span>Ganti Tanggal</span>
              </span>
            </label>

            <button
              type="button"
              onClick={() => onShiftActiveDate(1)}
              aria-label="Tanggal berikutnya"
              className="min-h-[40px] min-w-[40px] rounded-xl bg-surface-hover hover:bg-accent-soft text-ink-secondary hover:text-accent-soft-fg border border-line flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={2.3} />
            </button>

            <button
              type="button"
              onClick={onGoToToday}
              className="min-h-[40px] px-3.5 rounded-xl bg-surface hover:bg-surface-hover text-ink text-xs font-semibold border border-line transition-colors whitespace-nowrap cursor-pointer"
            >
              Hari Ini
            </button>
          </div>
        </div>

        {/* Quick Entry Form */}
        <form onSubmit={handleQuickSubmit} className="pt-5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end">
            <div className="sm:col-span-5">
              <label
                htmlFor="quick-nama"
                className="block text-xs font-semibold text-ink-secondary mb-1.5"
              >
                Nama jajan
              </label>
              <input
                ref={namaInputRef}
                id="quick-nama"
                type="text"
                value={nama}
                onChange={(e) => handleNamaChange(e.target.value)}
                list="jajan-history-datalist"
                placeholder="Contoh: Basreng Pedas, Keripik Kaca..."
                required
                autoComplete="off"
                className="theme-input w-full h-11 px-4 rounded-xl bg-input border border-line text-sm font-medium text-ink placeholder:text-ink-muted/75 focus:bg-surface focus:outline-none transition"
              />
              <datalist id="jajan-history-datalist">
                {suggestions.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="quick-jumlah"
                className="block text-xs font-semibold text-ink-secondary mb-1.5"
              >
                Jumlah (pcs)
              </label>
              <input
                ref={jumlahInputRef}
                id="quick-jumlah"
                type="number"
                value={jumlah}
                onChange={(e) => setJumlah(e.target.value)}
                placeholder="0"
                min={1}
                step={1}
                required
                className="theme-input w-full h-11 px-3.5 rounded-xl bg-input border border-line text-sm font-semibold tabular-nums text-ink placeholder:text-ink-muted/75 focus:bg-surface focus:outline-none transition"
              />
            </div>

            <div className="sm:col-span-3">
              <span className="block text-xs font-semibold text-ink-secondary mb-1.5">
                Harga / 100 pcs
              </span>
              <PriceTierToggle
                value={hargaPer100}
                onChange={(tier) => {
                  setHargaPer100(tier);
                  setTierTouched(true);
                }}
                layoutId="quick-add-price-tier"
                compact
              />
            </div>

            <div className="sm:col-span-2">
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="submit"
                className="w-full h-11 px-4 rounded-xl bg-accent hover:bg-accent-hover text-accent-fg font-semibold text-sm shadow-sm flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
              >
                <Plus className="w-4 h-4" strokeWidth={2.6} />
                <span>Catat</span>
              </motion.button>
            </div>
          </div>
        </form>
      </section>

      {/* Date Columns Header & Controls */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3 px-0.5">
          <div className="flex items-baseline gap-2.5 min-w-0">
            <Columns3 className="w-4 h-4 text-accent-soft-fg shrink-0 self-center" strokeWidth={2.2} />
            <h3 className="font-display font-bold text-base sm:text-lg text-ink whitespace-nowrap">
              Kolom Jajan Per Tanggal
            </h3>
            <span className="text-xs font-medium text-ink-muted tabular-nums whitespace-nowrap">
              · {sortedDates.length} tanggal
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => scrollColumns(-360)}
                aria-label="Geser kolom ke kiri"
                className="min-h-[38px] min-w-[38px] rounded-xl bg-surface hover:bg-surface-hover text-ink-secondary hover:text-accent-soft-fg border border-line flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={2.2} />
              </button>
              <button
                type="button"
                onClick={() => scrollColumns(360)}
                aria-label="Geser kolom ke kanan"
                className="min-h-[38px] min-w-[38px] rounded-xl bg-surface hover:bg-surface-hover text-ink-secondary hover:text-accent-soft-fg border border-line flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" strokeWidth={2.2} />
              </button>
            </div>

            <select
              value={monthFilter}
              onChange={(e) => onMonthFilterChange(e.target.value)}
              aria-label="Filter bulan dan tahun"
              className="theme-input min-h-[38px] px-3 rounded-xl bg-surface border border-line text-xs font-semibold text-ink focus:outline-none transition cursor-pointer"
            >
              <option value="ALL">Semua Bulan & Tahun</option>
              {monthOptions.map((ym) => (
                <option key={ym} value={ym}>
                  {formatMonthLabel(ym)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Horizontal Snap Columns Track (ignored by tab swipe gesture) */}
        <div
          ref={trackRef}
          data-horizontal-scroll="true"
          className="date-columns-track"
        >
          {sortedDates.length === 0 ? (
            <div className="w-full bg-surface rounded-3xl p-10 border border-line shadow-soft text-center">
              <div className="w-12 h-12 rounded-2xl bg-accent-soft text-accent-soft-fg flex items-center justify-center mx-auto mb-3">
                <CalendarX className="w-6 h-6" strokeWidth={2} />
              </div>
              <h4 className="font-display font-bold text-ink text-base">
                Belum ada catatan di bulan ini
              </h4>
              <p className="text-sm text-ink-muted mt-1">
                Pilih tanggal lain atau tambahkan stok jajan baru di form atas.
              </p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {sortedDates.map((dateStr) => {
                const items = byDate.get(dateStr) ?? [];
                const parts = getDateParts(dateStr);
                const isSelected = dateStr === activeDate;
                const isToday = dateStr === todayISO;
                const dayTotals = calculateTotalsByTier(items, priceMap);

                return (
                  <motion.article
                    key={dateStr}
                    layout
                    initial={{ opacity: 0, scale: 0.96, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    data-col-date={dateStr}
                    className={`date-column-card bg-surface rounded-3xl border flex flex-col overflow-hidden ${
                      isSelected
                        ? 'theme-col-active'
                        : 'border-line shadow-soft hover:border-line-strong'
                    }`}
                  >
                    {/* Column Header */}
                    <div
                      onClick={() => onSetActiveDate(dateStr, false)}
                      className={`p-4 flex items-center justify-between gap-3 cursor-pointer border-b border-line transition-colors ${
                        isSelected ? 'bg-accent-soft/55' : 'bg-surface hover:bg-surface-hover'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center shrink-0 font-display transition-colors ${
                            isSelected
                              ? 'bg-accent text-accent-fg shadow-sm'
                              : 'bg-surface-muted text-ink'
                          }`}
                        >
                          <span className="text-lg font-bold leading-none tabular-nums">
                            {parts.tanggal}
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wide mt-0.5 opacity-85">
                            {parts.bulanShort}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-semibold">
                            <span className={isSelected ? 'text-accent-soft-fg' : 'text-ink-muted'}>
                              {parts.hari}
                            </span>
                            {(isToday || isSelected) && (
                              <>
                                <span aria-hidden="true" className="text-ink-muted/50">
                                  ·
                                </span>
                                <span className="text-accent-soft-fg">
                                  {isToday ? 'Hari ini' : 'Aktif'}
                                </span>
                              </>
                            )}
                          </div>
                          <h4 className="font-display font-bold text-sm sm:text-base text-ink truncate">
                            {parts.tanggal} {parts.bulan} {parts.tahun}
                          </h4>
                        </div>
                      </div>

                      <motion.button
                        whileTap={{ scale: 0.92 }}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenAddModalForDate(dateStr);
                        }}
                        aria-label={`Tambah jajan tanggal ${parts.tanggal} ${parts.bulan}`}
                        title="Tambah jajan di tanggal ini"
                        className="min-h-[38px] min-w-[38px] rounded-xl bg-surface hover:bg-accent-soft text-accent-soft-fg border border-line flex items-center justify-center transition-colors shrink-0 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" strokeWidth={2.5} />
                      </motion.button>
                    </div>

                    {/* Column Items List */}
                    <div className="p-3.5 flex-1 max-h-[340px] min-h-[168px] overflow-y-auto column-items-scroll">
                      {items.length === 0 ? (
                        <div className="h-full min-h-[140px] flex flex-col items-center justify-center text-center px-3">
                          <div className="w-11 h-11 rounded-2xl bg-surface-muted text-ink-muted flex items-center justify-center mb-2">
                            <ThemeEmblem
                              theme={activeTheme}
                              className={activeTheme === 'default' ? 'w-5 h-5' : 'w-7 h-7'}
                            />
                          </div>
                          <p className="text-xs font-semibold text-ink-secondary">
                            Belum ada catatan di tanggal ini
                          </p>
                          <button
                            type="button"
                            onClick={() => onOpenAddModalForDate(dateStr)}
                            className="mt-2 text-xs font-semibold text-accent-soft-fg hover:underline cursor-pointer"
                          >
                            + Tambah jajan
                          </button>
                        </div>
                      ) : (
                        <ul className="divide-y divide-line">
                          <AnimatePresence initial={false}>
                            {items.map((item, idx) => {
                              const itemTier = getSnackPriceTier(
                                item.nama,
                                priceMap,
                                item.hargaPer100,
                              );
                              const isSpecial = itemTier === HARGA_PER_100_SPESIAL;
                              return (
                                <motion.li
                                  key={item.id}
                                  layout
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={{ opacity: 0, x: 16, height: 0 }}
                                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                                  className="py-2.5 first:pt-1 last:pb-1 flex items-center justify-between gap-2 group"
                                >
                                  <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-ink truncate">
                                      <span className="text-ink-muted font-medium tabular-nums mr-1.5 text-xs">
                                        {idx + 1}.
                                      </span>
                                      {item.nama}
                                    </p>
                                    <p className="text-xs text-ink-muted mt-0.5 tabular-nums flex items-center gap-1.5 flex-wrap">
                                      <span>{item.time || 'Tercatat'}</span>
                                      <span aria-hidden="true" className="opacity-45">
                                        ·
                                      </span>
                                      <span className="font-semibold text-accent-soft-fg">
                                        {formatNumber(item.jumlah)} pcs
                                      </span>
                                      {isSpecial && (
                                        <>
                                          <span aria-hidden="true" className="opacity-45">
                                            ·
                                          </span>
                                          <span className="font-semibold text-amber-600">
                                            18rb/100
                                          </span>
                                        </>
                                      )}
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-1 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => onEditRecord(item)}
                                      aria-label={`Edit ${item.nama}`}
                                      title="Edit"
                                      className="min-h-[34px] min-w-[34px] rounded-lg text-ink-muted hover:text-accent-soft-fg hover:bg-accent-soft flex items-center justify-center transition-colors cursor-pointer"
                                    >
                                      <Pencil className="w-3.5 h-3.5" strokeWidth={2.2} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => onRequestDeleteRecord(item)}
                                      aria-label={`Hapus ${item.nama}`}
                                      title="Hapus"
                                      className="min-h-[34px] min-w-[34px] rounded-lg text-ink-muted hover:text-danger-fg hover:bg-danger-bg flex items-center justify-center transition-colors cursor-pointer"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" strokeWidth={2.2} />
                                    </button>
                                  </div>
                                </motion.li>
                              );
                            })}
                          </AnimatePresence>
                        </ul>
                      )}
                    </div>

                    {/* Column Subtotal Footer */}
                    <div className="px-4 py-3.5 bg-surface-hover/85 border-t border-line flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <span className="text-xs text-ink-muted block tabular-nums">
                          {items.length} catatan · {formatRupiah(dayTotals.grandTotalRupiah)}
                        </span>
                      </div>
                      <span className="font-display font-bold text-sm text-accent-soft-fg tabular-nums whitespace-nowrap">
                        {formatNumber(dayTotals.grandTotalPcs)} pcs
                      </span>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          )}
        </div>
      </section>

      {/* Catalog Summary List */}
      <section className="bg-surface rounded-3xl border border-line shadow-soft overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-line flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-success-bg text-success-fg flex items-center justify-center shrink-0">
              <ClipboardList className="w-5 h-5" strokeWidth={2.1} />
            </span>
            <div className="min-w-0">
              <h3 className="font-display font-bold text-base sm:text-lg text-ink truncate">
                Daftar Jajan & Jumlah Total
              </h3>
              <p className="text-xs text-ink-muted">
                Ketuk nama untuk isi cepat · ketuk harga untuk ubah 15rb / 18rb
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="font-display font-bold text-sm text-ink tabular-nums whitespace-nowrap">
              <AnimatedNumber value={grandTotalPcs} /> pcs
            </span>
            <button
              type="button"
              onClick={onJumpToCalculator}
              className="min-h-[38px] px-3.5 rounded-xl bg-accent-soft hover:bg-accent-soft-hover text-accent-soft-fg text-xs font-semibold border border-accent-soft-border transition-colors whitespace-nowrap cursor-pointer"
            >
              Hitung Total
            </button>
          </div>
        </div>

        {catalogItems.length === 0 ? (
          <div className="p-8 text-center text-sm text-ink-muted">
            Belum ada daftar jajan tercatat. Gunakan form di atas untuk menambah stok jajan.
          </div>
        ) : (
          <div className="divide-y divide-line">
            {catalogItems.map((it, idx) => {
              const calc = calculateValueFrom100Pcs(it.totalPcs, it.tier);
              const isSpecial = it.tier === HARGA_PER_100_SPESIAL;
              const pct = Math.max(4, Math.round((it.totalPcs / maxItemPcs) * 100));
              return (
                <div
                  key={it.name}
                  className="px-4 sm:px-6 py-4 hover:bg-surface-hover transition-colors flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between gap-3 w-full">
                    <button
                      type="button"
                      onClick={() => handlePrefill(it.name, it.tier)}
                      className="min-w-0 flex-1 text-left cursor-pointer group"
                    >
                      <p className="text-sm font-semibold text-ink group-hover:text-accent-soft-fg transition-colors truncate">
                        <span className="text-ink-muted font-medium tabular-nums mr-2 text-xs">
                          {idx + 1}.
                        </span>
                        {it.name}
                      </p>
                      <p className="text-xs text-ink-muted mt-0.5 tabular-nums">
                        {it.count}x input · Estimasi {formatRupiah(calc.totalRupiah)}
                      </p>
                    </button>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onToggleSnackPrice(
                            it.name,
                            isSpecial ? HARGA_PER_100_PCS : HARGA_PER_100_SPESIAL,
                          )
                        }
                        title="Ketuk untuk ubah tarif Rp 15.000 / Rp 18.000 per 100 pcs"
                        className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-semibold tabular-nums border transition-colors cursor-pointer whitespace-nowrap ${
                          isSpecial
                            ? 'bg-amber-100 text-amber-900 border-amber-300/90 hover:bg-amber-200/80'
                            : 'bg-surface-muted text-ink-secondary border-line hover:text-ink hover:border-line-strong'
                        }`}
                      >
                        {isSpecial ? '18rb/100' : '15rb/100'}
                      </button>

                      <span className="font-display font-bold text-sm text-success-fg tabular-nums whitespace-nowrap min-w-[64px] text-right">
                        {formatNumber(it.totalPcs)} pcs
                      </span>
                    </div>
                  </div>

                  <div className="h-1.5 w-full rounded-full bg-bar-track overflow-hidden">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: pct / 100 }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      style={{ transformOrigin: 'left' }}
                      className={`h-full w-full rounded-full ${
                        isSpecial ? 'bg-amber-500' : 'bg-bar-secondary'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
