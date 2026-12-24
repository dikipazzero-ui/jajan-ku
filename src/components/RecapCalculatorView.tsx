import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Banknote,
  Calculator,
  CalendarRange,
  CalendarSearch,
  Check,
  Copy,
  Inbox,
  Layers,
  ListOrdered,
  Search,
  Sigma,
  X,
} from 'lucide-react';
import type { GroupedJajan, JajanRecord, PriceMap, RecapFilterMode, SnackPriceTier } from '../types';
import { getThemeDefinition, type ThemeId } from '../themes';
import {
  HARGA_PER_100_PCS,
  HARGA_PER_100_SPESIAL,
  buildReportText,
  calculateTotalsByTier,
  calculateValueFrom100Pcs,
  formatMonthLabel,
  formatNumber,
  formatRupiah,
  getDateParts,
  getSnackPriceTier,
  normalizeSnackKey,
} from '../utils/jajan';
import { AnimatedNumber } from './AnimatedNumber';
import { ThemeAccentIcon, ThemeEmblem } from './ThemeIcons';

interface RecapCalculatorViewProps {
  records: JajanRecord[];
  priceMap: PriceMap;
  monthOptions: string[];
  activeTheme: ThemeId;
  onToggleSnackPrice: (nama: string, nextTier: SnackPriceTier) => void;
  onCopySuccess: (message: string) => void;
  onCopyError: (message: string) => void;
}

const FILTER_OPTIONS: Array<{
  mode: RecapFilterMode;
  label: string;
  icon: typeof Layers;
}> = [
  { mode: 'all', label: 'Semua Waktu', icon: Layers },
  { mode: 'month', label: 'Per Bulan', icon: CalendarRange },
  { mode: 'range', label: 'Rentang Tanggal', icon: CalendarSearch },
];

export function RecapCalculatorView({
  records,
  priceMap,
  monthOptions,
  activeTheme,
  onToggleSnackPrice,
  onCopySuccess,
  onCopyError,
}: RecapCalculatorViewProps) {
  const [filterMode, setFilterMode] = useState<RecapFilterMode>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>(monthOptions[0] ?? '');
  const [rangeStart, setRangeStart] = useState('');
  const [rangeEnd, setRangeEnd] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const themeDef = getThemeDefinition(activeTheme);

  const effectiveMonth = monthOptions.includes(selectedMonth)
    ? selectedMonth
    : (monthOptions[0] ?? '');

  const handleSelectFilterMode = (mode: RecapFilterMode) => {
    setFilterMode(mode);
    if (mode === 'range' && !rangeStart && records.length > 0) {
      const sorted = records.map((r) => r.date).sort();
      setRangeStart(sorted[0]);
      setRangeEnd(sorted[sorted.length - 1]);
    }
  };

  const filteredRecords = useMemo(() => {
    if (filterMode === 'all') return records;
    if (filterMode === 'month') {
      if (!effectiveMonth) return records;
      return records.filter((r) => r.date.startsWith(effectiveMonth));
    }
    return records.filter((r) => {
      if (rangeStart && r.date < rangeStart) return false;
      if (rangeEnd && r.date > rangeEnd) return false;
      return true;
    });
  }, [records, filterMode, effectiveMonth, rangeStart, rangeEnd]);

  const totals = useMemo(
    () => calculateTotalsByTier(filteredRecords, priceMap),
    [filteredRecords, priceMap],
  );

  const hasMixedRates = totals.tier15.cleanPcs > 0 && totals.tier18.cleanPcs > 0;
  const onlySpecial = totals.tier15.cleanPcs === 0 && totals.tier18.cleanPcs > 0;

  const { groupedList, maxGroupPcs } = useMemo(() => {
    const map = new Map<
      string,
      {
        displayName: string;
        totalPcs: number;
        entryCount: number;
        dates: Set<string>;
        hargaPer100: SnackPriceTier;
      }
    >();
    for (const item of filteredRecords) {
      const key = normalizeSnackKey(item.nama);
      const tier = getSnackPriceTier(item.nama, priceMap, item.hargaPer100);
      const existing = map.get(key);
      if (existing) {
        existing.totalPcs += Number(item.jumlah);
        existing.entryCount += 1;
        existing.dates.add(item.date);
        existing.hargaPer100 = tier;
      } else {
        map.set(key, {
          displayName: item.nama.trim(),
          totalPcs: Number(item.jumlah),
          entryCount: 1,
          dates: new Set([item.date]),
          hargaPer100: tier,
        });
      }
    }

    const q = searchQuery.trim().toLowerCase();
    const list: GroupedJajan[] = Array.from(map.entries())
      .map(([key, val]) => ({
        key,
        displayName: val.displayName,
        totalPcs: val.totalPcs,
        entryCount: val.entryCount,
        dates: Array.from(val.dates).sort((a, b) => b.localeCompare(a)),
        hargaPer100: val.hargaPer100,
      }))
      .sort((a, b) => b.totalPcs - a.totalPcs);

    const maxPcs = list[0]?.totalPcs ?? 1;
    const searched = q
      ? list.filter((g) => g.displayName.toLowerCase().includes(q))
      : list;

    return { groupedList: searched, maxGroupPcs: maxPcs };
  }, [filteredRecords, priceMap, searchQuery]);

  const handleCopyReport = async () => {
    if (filteredRecords.length === 0) {
      onCopyError('Belum ada data jajan untuk disalin');
      return;
    }

    const text = buildReportText(
      filteredRecords,
      priceMap,
      filterMode,
      effectiveMonth,
      rangeStart,
      rangeEnd,
    );

    let ok = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch {
        ok = false;
      }
    }

    if (!ok) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand('copy');
      } catch {
        ok = false;
      }
      document.body.removeChild(ta);
    }

    if (ok) {
      setCopied(true);
      onCopySuccess('Laporan stok jajan berhasil disalin!');
      setTimeout(() => setCopied(false), 1800);
    } else {
      onCopyError('Gagal menyalin laporan');
    }
  };

  return (
    <div className="space-y-6">
      {/* Main Automated Calculation Card */}
      <section className="bg-surface rounded-3xl p-5 sm:p-6 border border-line shadow-soft">
        {/* Header Row */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-line">
          <div className="flex items-start gap-3.5 min-w-0">
            <span className="w-11 h-11 rounded-2xl bg-accent text-accent-fg flex items-center justify-center shrink-0 shadow-sm">
              <Calculator className="w-5 h-5" strokeWidth={2.2} />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-accent-soft-fg mb-0.5">
                {themeDef.rateLabel} · Rp 15.000 & Rp 18.000 / 100 pcs
              </p>
              <h2 className="font-display font-bold text-lg sm:text-xl text-ink">
                Total Stok Jajan & Nilai Rupiah
              </h2>
              <p className="text-sm text-ink-muted mt-0.5">
                Dihitung otomatis sesuai tarif masing-masing nama jajan.
              </p>
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={handleCopyReport}
            className={`min-h-[42px] px-4 rounded-xl text-sm font-semibold flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              copied
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'bg-accent hover:bg-accent-hover text-accent-fg shadow-sm'
            }`}
          >
            <AnimatePresence mode="wait" initial={false}>
              {copied ? (
                <motion.span
                  key="check"
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  className="inline-flex items-center gap-2"
                >
                  <Check className="w-4 h-4" strokeWidth={2.5} />
                  <span>Tersalin</span>
                </motion.span>
              ) : (
                <motion.span
                  key="copy"
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.85, opacity: 0 }}
                  className="inline-flex items-center gap-2"
                >
                  <Copy className="w-4 h-4" strokeWidth={2.2} />
                  <span>Salin Laporan</span>
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        {/* Filter Mode Controls */}
        <div className="pt-5">
          <p className="text-xs font-semibold text-ink-secondary mb-2">
            Filter data penjumlahan
          </p>
          <div className="grid grid-cols-3 p-1 rounded-xl bg-surface-muted border border-line max-w-xl">
            {FILTER_OPTIONS.map(({ mode, label, icon: Icon }) => {
              const isActive = filterMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => handleSelectFilterMode(mode)}
                  className={`relative min-h-[38px] px-2 sm:px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                    isActive ? 'text-ink' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="recap-filter-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 bg-surface rounded-lg shadow-sm border border-line"
                    />
                  )}
                  <Icon className="relative z-10 w-3.5 h-3.5 shrink-0 hidden sm:block" strokeWidth={2.2} />
                  <span className="relative z-10 truncate">{label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence initial={false}>
            {filterMode === 'month' && (
              <motion.div
                key="sub-month"
                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                animate={{ opacity: 1, height: 'auto', marginTop: 14 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <select
                  value={effectiveMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="theme-input w-full sm:w-64 h-10 px-3.5 rounded-xl bg-input border border-line text-xs font-semibold text-ink focus:bg-surface focus:outline-none cursor-pointer"
                >
                  {monthOptions.map((ym) => (
                    <option key={ym} value={ym}>
                      {formatMonthLabel(ym)}
                    </option>
                  ))}
                </select>
              </motion.div>
            )}

            {filterMode === 'range' && (
              <motion.div
                key="sub-range"
                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                animate={{ opacity: 1, height: 'auto', marginTop: 14 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-2 sm:flex items-end gap-3">
                  <div>
                    <label className="text-xs font-medium text-ink-muted block mb-1">
                      Dari tanggal
                    </label>
                    <input
                      type="date"
                      value={rangeStart}
                      onChange={(e) => setRangeStart(e.target.value)}
                      className="theme-input w-full h-10 px-3 rounded-xl bg-input border border-line text-xs font-semibold text-ink focus:bg-surface focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-ink-muted block mb-1">
                      Sampai tanggal
                    </label>
                    <input
                      type="date"
                      value={rangeEnd}
                      onChange={(e) => setRangeEnd(e.target.value)}
                      className="theme-input w-full h-10 px-3 rounded-xl bg-input border border-line text-xs font-semibold text-ink focus:bg-surface focus:outline-none"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Hero Metrics Grid */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Total Pcs */}
          <div className="p-5 rounded-2xl bg-surface-hover border border-line flex items-center gap-4">
            <span className="w-12 h-12 rounded-2xl bg-surface text-accent-soft-fg border border-line flex items-center justify-center shrink-0">
              {activeTheme === 'default' ? (
                <Sigma className="w-6 h-6" strokeWidth={2.2} />
              ) : (
                <ThemeEmblem theme={activeTheme} className="w-8 h-8" />
              )}
            </span>
            <div className="min-w-0">
              <span className="text-xs font-medium text-ink-muted block">
                Total semua stok jajan
              </span>
              <div className="flex items-baseline gap-1.5 mt-0.5">
                <AnimatedNumber
                  value={totals.grandTotalPcs}
                  className="font-display font-bold text-3xl sm:text-4xl text-ink leading-tight"
                />
                <span className="text-sm font-semibold text-accent-soft-fg">pcs</span>
              </div>
              <span className="text-xs text-ink-muted mt-1 block tabular-nums">
                {hasMixedRates
                  ? `${formatNumber(totals.tier15.cleanPcs)} pcs (15rb) · ${formatNumber(totals.tier18.cleanPcs)} pcs (18rb)`
                  : onlySpecial
                    ? `${formatNumber(totals.tier18.jumlahPaket100)} paket (100 pcs) + sisa ${totals.tier18.sisaPcs} pcs`
                    : `${formatNumber(totals.tier15.jumlahPaket100)} paket (100 pcs) + sisa ${totals.tier15.sisaPcs} pcs`}
              </span>
            </div>
          </div>

          {/* Total Rupiah (Primary Focal Anchor) */}
          <div className="theme-hero-card p-5 rounded-2xl shadow-elevated flex items-center justify-between gap-4 relative overflow-hidden">
            <div className="flex items-center gap-4 min-w-0 relative z-10">
              <span
                className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border"
                style={{
                  backgroundColor: 'var(--hero-icon-bg)',
                  borderColor: 'var(--hero-icon-border)',
                }}
              >
                <Banknote className="w-6 h-6" strokeWidth={2.1} />
              </span>
              <div className="min-w-0">
                <span
                  className="text-xs font-medium block"
                  style={{ color: 'var(--hero-muted)' }}
                >
                  {hasMixedRates
                    ? 'Hasil total gabungan (15rb + 18rb)'
                    : onlySpecial
                      ? 'Hasil total (100 pcs = Rp 18.000)'
                      : 'Hasil total (100 pcs = Rp 15.000)'}
                </span>
                <div className="font-display font-bold text-2xl sm:text-4xl mt-0.5 leading-tight truncate">
                  <AnimatedNumber value={totals.grandTotalRupiah} formatter={formatRupiah} />
                </div>
                <span
                  className="text-xs mt-1 block tabular-nums"
                  style={{ color: 'var(--hero-muted)' }}
                >
                  {hasMixedRates
                    ? `${formatRupiah(totals.tier15.totalRupiah)} + ${formatRupiah(totals.tier18.totalRupiah)}`
                    : onlySpecial
                      ? `(${formatNumber(totals.tier18.cleanPcs)} ÷ 100) × Rp 18.000`
                      : `(${formatNumber(totals.tier15.cleanPcs)} ÷ 100) × Rp 15.000`}
                </span>
              </div>
            </div>

            {activeTheme !== 'default' && (
              <div className="relative z-10 shrink-0 hidden sm:flex items-center justify-center opacity-90">
                <ThemeAccentIcon theme={activeTheme} className="w-11 h-11" />
              </div>
            )}
          </div>
        </div>

        {/* Transparent Breakdown Section */}
        <div className="mt-4 pt-4 border-t border-line space-y-2 text-xs sm:text-sm">
          {totals.tier15.cleanPcs > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-ink-muted font-medium">Tarif Rp 15.000 / 100 pcs</span>
              <span className="text-ink font-semibold tabular-nums">
                {formatNumber(totals.tier15.jumlahPaket100)} paket + {totals.tier15.sisaPcs} pcs sisa ={' '}
                <span className="text-accent-soft-fg">{formatRupiah(totals.tier15.totalRupiah)}</span>
              </span>
            </div>
          )}

          {totals.tier18.cleanPcs > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-amber-600 font-semibold">Tarif Rp 18.000 / 100 pcs</span>
              <span className="text-ink font-semibold tabular-nums">
                {formatNumber(totals.tier18.jumlahPaket100)} paket + {totals.tier18.sisaPcs} pcs sisa ={' '}
                <span className="text-amber-600">{formatRupiah(totals.tier18.totalRupiah)}</span>
              </span>
            </div>
          )}

          {totals.grandTotalPcs === 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-ink-muted font-medium">Rincian perhitungan</span>
              <span className="text-ink-muted font-medium tabular-nums">
                0 pcs = Rp 0
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Per-Snack Breakdown List */}
      <section className="bg-surface rounded-3xl border border-line shadow-soft overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-line flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-accent-soft text-accent-soft-fg flex items-center justify-center shrink-0">
              <ListOrdered className="w-5 h-5" strokeWidth={2.2} />
            </span>
            <div className="min-w-0">
              <h3 className="font-display font-bold text-base sm:text-lg text-ink truncate">
                Rincian Per Nama Jajan
              </h3>
              <p className="text-xs text-ink-muted">
                Ketuk tombol tarif (15rb / 18rb) untuk mengubah harga jajan tertentu
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={2.2}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama jajan..."
              className="theme-input w-full h-10 pl-9 pr-8 rounded-xl bg-input border border-line text-xs sm:text-sm font-medium text-ink placeholder:text-ink-muted/75 focus:bg-surface focus:outline-none transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {groupedList.length === 0 ? (
          <div className="p-10 text-center">
            <div className="w-12 h-12 rounded-2xl bg-surface-muted text-ink-muted flex items-center justify-center mx-auto mb-3">
              <Inbox className="w-6 h-6" strokeWidth={1.8} />
            </div>
            <p className="font-display font-bold text-ink text-sm sm:text-base">
              {searchQuery ? 'Nama jajan tidak ditemukan' : 'Belum ada stok jajan untuk dihitung'}
            </p>
            <p className="text-xs sm:text-sm text-ink-muted mt-1">
              {searchQuery
                ? 'Coba kata kunci lain atau hapus pencarian.'
                : 'Tambahkan catatan jajan pada tab Jurnal Harian.'}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            <AnimatePresence initial={false}>
              {groupedList.map((g, idx) => {
                const itemCalc = calculateValueFrom100Pcs(g.totalPcs, g.hargaPer100);
                const isSpecial = g.hargaPer100 === HARGA_PER_100_SPESIAL;
                const datePreview = g.dates
                  .slice(0, 4)
                  .map((d) => {
                    const p = getDateParts(d);
                    return `${p.tanggal} ${p.bulanShort} ${p.tahun}`;
                  })
                  .join(', ');
                const extraDates = g.dates.length > 4 ? ` +${g.dates.length - 4}` : '';
                const pct = Math.max(4, Math.round((g.totalPcs / maxGroupPcs) * 100));

                return (
                  <motion.li
                    key={g.key}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="px-4 sm:px-6 py-4 hover:bg-surface-hover transition-colors"
                  >
                    <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h4 className="font-display font-bold text-sm sm:text-base text-ink truncate">
                          <span className="text-ink-muted font-medium tabular-nums mr-2 text-xs">
                            {idx + 1}.
                          </span>
                          {g.displayName}
                        </h4>
                        <p className="text-xs text-ink-muted mt-0.5 tabular-nums truncate">
                          <span className="font-semibold text-success-fg">
                            {g.dates.length} tanggal ({g.entryCount}x catat)
                          </span>
                          <span aria-hidden="true" className="mx-1.5 opacity-45">
                            ·
                          </span>
                          <span>
                            {datePreview}
                            {extraDates}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            onToggleSnackPrice(
                              g.displayName,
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
                        <span className="text-xs sm:text-sm font-semibold text-ink-secondary tabular-nums whitespace-nowrap">
                          {formatNumber(g.totalPcs)} pcs
                        </span>
                        <span
                          className={`font-display font-bold text-sm sm:text-base tabular-nums whitespace-nowrap min-w-[84px] ${
                            isSpecial ? 'text-amber-600' : 'text-accent-soft-fg'
                          }`}
                        >
                          {formatRupiah(itemCalc.totalRupiah)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-2.5 h-1.5 w-full rounded-full bg-bar-track overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: pct / 100 }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                        style={{ transformOrigin: 'left' }}
                        className={`h-full w-full rounded-full ${
                          isSpecial ? 'bg-amber-500' : 'bg-bar-primary'
                        }`}
                      />
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </section>
    </div>
  );
}
