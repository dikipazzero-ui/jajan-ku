/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, MotionConfig, useMotionValue, animate } from 'framer-motion';
import { Plus } from 'lucide-react';
import type {
  ConfirmDialogState,
  JajanRecord,
  PriceMap,
  SnackPriceTier,
  ToastState,
  ToastTone,
} from './types';
import {
  getThemeDefinition,
  loadSavedTheme,
  saveTheme,
  type ThemeId,
} from './themes';
import {
  HARGA_PER_100_SPESIAL,
  SEEDED_KEY,
  buildExampleData,
  generateId,
  getCurrentTimeHHMM,
  getTodayISO,
  loadPriceMapFromStorage,
  loadRecordsFromStorage,
  normalizeSnackKey,
  sanitizePriceMap,
  sanitizeRecords,
  savePriceMapToStorage,
  saveRecordsToStorage,
  shiftISO,
} from './utils/jajan';
import { Header } from './components/Header';
import { DailyJournalView } from './components/DailyJournalView';
import { RecapCalculatorView } from './components/RecapCalculatorView';
import {
  AddJajanModal,
  BackupModal,
  ConfirmModal,
  EditJajanModal,
} from './components/Modals';
import { Toast } from './components/Toast';
import { ThemeBackdrop } from './components/ThemeBackdrop';
import { ThemePickerModal } from './components/ThemePickerModal';

const THEME_BG_COLORS: Record<ThemeId, string> = {
  default: '#f4f6fb',
  transformers: '#090e1a',
  spongebob: '#e6f8ff',
  doraemon: '#ebf6ff',
};

function applyThemeToDocument(themeId: ThemeId) {
  const root = document.documentElement;
  root.setAttribute('data-theme', themeId);
  root.style.backgroundColor = THEME_BG_COLORS[themeId];
  const meta = document.getElementById('meta-theme-color');
  if (meta) {
    meta.setAttribute('content', THEME_BG_COLORS[themeId]);
  }
}

export default function App() {
  const [theme, setTheme] = useState<ThemeId>(() => {
    const initial = loadSavedTheme();
    applyThemeToDocument(initial);
    return initial;
  });

  const [priceMap, setPriceMap] = useState<PriceMap>(() => {
    const existing = loadPriceMapFromStorage();
    if (Object.keys(existing).length === 0 && !localStorage.getItem(SEEDED_KEY)) {
      return buildExampleData().priceMap;
    }
    return existing;
  });

  const [records, setRecords] = useState<JajanRecord[]>(() => {
    const existing = loadRecordsFromStorage();
    if (existing.length === 0 && !localStorage.getItem(SEEDED_KEY)) {
      const seeded = buildExampleData();
      saveRecordsToStorage(seeded.records);
      savePriceMapToStorage(seeded.priceMap);
      try {
        localStorage.setItem(SEEDED_KEY, 'true');
      } catch {
        // Ignore storage quota errors
      }
      return seeded.records;
    }
    return existing;
  });

  const [activeDate, setActiveDateState] = useState<string>(() => getTodayISO());
  const [monthFilter, setMonthFilter] = useState<string>('ALL');
  const [activeTab, setActiveTab] = useState<0 | 1>(0);

  // Modal states
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [addModalDate, setAddModalDate] = useState<string>(() => getTodayISO());
  const [editingRecord, setEditingRecord] = useState<JajanRecord | null>(null);
  const [backupOpen, setBackupOpen] = useState(false);
  const [themePickerOpen, setThemePickerOpen] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmDialogState | null>(null);

  // Toast notification state
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const themeAnimTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, tone: ToastTone = 'success') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2400);
  }, []);

  // Persist records and price map cleanly
  useEffect(() => {
    const ok = saveRecordsToStorage(records);
    if (!ok) {
      showToast('Gagal menyimpan ke memori perangkat', 'error');
    }
  }, [records, showToast]);

  useEffect(() => {
    savePriceMapToStorage(priceMap);
  }, [priceMap]);

  // Instant theme application when reopening; smooth crossfade only when user clicks a theme
  const handleSelectTheme = (nextTheme: ThemeId) => {
    if (nextTheme === theme) {
      setThemePickerOpen(false);
      return;
    }

    const root = document.documentElement;
    root.classList.add('theme-switching');
    if (themeAnimTimerRef.current) window.clearTimeout(themeAnimTimerRef.current);

    applyThemeToDocument(nextTheme);
    saveTheme(nextTheme);
    setTheme(nextTheme);
    setThemePickerOpen(false);

    themeAnimTimerRef.current = window.setTimeout(() => {
      root.classList.remove('theme-switching');
    }, 320);

    const info = getThemeDefinition(nextTheme);
    showToast(`Tema "${info.name}" diaktifkan`, 'info');
  };

  // Update a snack's price tier across the price map and matching records
  const applySnackPriceTier = useCallback((nama: string, tier: SnackPriceTier) => {
    const key = normalizeSnackKey(nama);
    if (!key) return;

    setPriceMap((prev) => {
      const next = { ...prev };
      if (tier === HARGA_PER_100_SPESIAL) {
        next[key] = HARGA_PER_100_SPESIAL;
      } else {
        delete next[key];
      }
      savePriceMapToStorage(next);
      return next;
    });

    setRecords((prev) =>
      prev.map((r) => (normalizeSnackKey(r.nama) === key ? { ...r, hargaPer100: tier } : r)),
    );
  }, []);

  const handleToggleSnackPrice = useCallback(
    (nama: string, nextTier: SnackPriceTier) => {
      applySnackPriceTier(nama, nextTier);
      showToast(
        `"${nama}" diubah ke Rp ${nextTier === HARGA_PER_100_SPESIAL ? '18.000' : '15.000'} / 100 pcs`,
        'info',
      );
    },
    [applySnackPriceTier, showToast],
  );

  // Derived collections
  const monthOptions = useMemo(() => {
    const set = new Set<string>();
    set.add(activeDate.slice(0, 7));
    for (const r of records) set.add(r.date.slice(0, 7));
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [records, activeDate]);

  const suggestions = useMemo(() => {
    const unique = new Set<string>();
    for (const r of records) unique.add(r.nama.trim());
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [records]);

  const totalPcsAllTime = useMemo(
    () => records.reduce((acc, r) => acc + Number(r.jumlah), 0),
    [records],
  );

  // Swipeable main viewport physics (smooth 60fps GPU drag + rubber band)
  const viewportRef = useRef<HTMLDivElement>(null);
  const sliderX = useMotionValue(0);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    deltaX: 0,
    lockedHorizontal: false,
    viewportWidth: 0,
  });

  const animateToTab = useCallback(
    (tab: 0 | 1) => {
      const width = viewportRef.current?.clientWidth || window.innerWidth;
      animate(sliderX, -tab * width, {
        type: 'spring',
        stiffness: 380,
        damping: 36,
        mass: 0.9,
      });
    },
    [sliderX],
  );

  const selectTab = useCallback(
    (tab: 0 | 1) => {
      setActiveTab(tab);
      animateToTab(tab);
    },
    [animateToTab],
  );

  // Keep slider aligned on resize
  useEffect(() => {
    const syncPosition = () => {
      const width = viewportRef.current?.clientWidth || window.innerWidth;
      sliderX.set(-activeTab * width);
    };
    syncPosition();
    window.addEventListener('resize', syncPosition);
    return () => window.removeEventListener('resize', syncPosition);
  }, [activeTab, sliderX]);

  // Touch swipe handlers (ignores horizontal scroll inside date columns track)
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-horizontal-scroll="true"]')) return;
    if (target?.closest('input, select, textarea')) return;

    dragStateRef.current = {
      active: true,
      startX: e.touches[0].clientX,
      startY: e.touches[0].clientY,
      deltaX: 0,
      lockedHorizontal: false,
      viewportWidth: viewportRef.current?.clientWidth || window.innerWidth,
    };
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const st = dragStateRef.current;
    if (!st.active || e.touches.length !== 1) return;

    const dx = e.touches[0].clientX - st.startX;
    const dy = e.touches[0].clientY - st.startY;
    st.deltaX = dx;

    if (!st.lockedHorizontal) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        st.lockedHorizontal = true;
      } else if (Math.abs(dy) > 12) {
        st.active = false;
        return;
      }
    }

    if (st.lockedHorizontal) {
      let resisted = dx;
      if ((activeTab === 0 && dx > 0) || (activeTab === 1 && dx < 0)) {
        resisted = dx * 0.24;
      }
      sliderX.set(-activeTab * st.viewportWidth + resisted);
    }
  };

  const handleTouchEnd = () => {
    const st = dragStateRef.current;
    if (!st.active) return;
    st.active = false;

    if (st.lockedHorizontal && Math.abs(st.deltaX) > 60) {
      if (st.deltaX < 0 && activeTab === 0) {
        selectTab(1);
        return;
      }
      if (st.deltaX > 0 && activeTab === 1) {
        selectTab(0);
        return;
      }
    }
    animateToTab(activeTab);
  };

  // CRUD actions
  const handleAddRecord = useCallback(
    (date: string, nama: string, jumlah: number, hargaPer100: SnackPriceTier) => {
      const cleanName = nama.trim();
      const next: JajanRecord = {
        id: generateId(),
        date,
        nama: cleanName,
        jumlah,
        time: getCurrentTimeHHMM(),
        hargaPer100,
      };
      setRecords((prev) => [...prev, next]);
      applySnackPriceTier(cleanName, hargaPer100);
      setActiveDateState(date);
      showToast(
        `"${cleanName}" (+${jumlah} pcs · ${hargaPer100 === HARGA_PER_100_SPESIAL ? '18rb' : '15rb'}/100) dicatat!`,
      );
    },
    [applySnackPriceTier, showToast],
  );

  const handleSaveEdit = useCallback(
    (updated: JajanRecord, hargaPer100: SnackPriceTier) => {
      setRecords((prev) =>
        prev.map((r) => (r.id === updated.id ? { ...updated, hargaPer100 } : r)),
      );
      applySnackPriceTier(updated.nama, hargaPer100);
      showToast('Catatan jajan diperbarui');
    },
    [applySnackPriceTier, showToast],
  );

  const handleRequestDelete = useCallback(
    (record: JajanRecord) => {
      setConfirmState({
        title: 'Hapus Catatan Jajan?',
        description: `Catatan "${record.nama}" (${record.jumlah} pcs) akan dihapus dari jurnal.`,
        confirmLabel: 'Ya, Hapus',
        onConfirm: () => {
          setRecords((prev) => prev.filter((r) => r.id !== record.id));
          showToast('Catatan jajan dihapus', 'info');
        },
      });
    },
    [showToast],
  );

  // Date navigation
  const handleSetActiveDate = (date: string) => {
    setActiveDateState(date);
  };

  const handleShiftActiveDate = (delta: number) => {
    setActiveDateState((prev) => shiftISO(prev, delta));
  };

  const handleGoToToday = () => {
    setActiveDateState(getTodayISO());
    showToast('Menampilkan tanggal hari ini', 'info');
  };

  // Backup / Restore handlers (supports both legacy array and { records, priceMap } format)
  const handleExportJSON = () => {
    const payload = {
      version: 2,
      records,
      priceMap,
    };
    const dataStr = JSON.stringify(payload, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-jurnal-stok-jajan-${getTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('File backup berhasil diunduh');
  };

  const handleImportJSON = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(String(e.target?.result ?? ''));
        if (Array.isArray(parsed)) {
          const clean = sanitizeRecords(parsed);
          setRecords(clean);
          setBackupOpen(false);
          showToast(`Berhasil memulihkan ${clean.length} catatan`);
        } else if (parsed && typeof parsed === 'object' && Array.isArray(parsed.records)) {
          const cleanRecords = sanitizeRecords(parsed.records);
          const cleanPrices =
            parsed.priceMap && typeof parsed.priceMap === 'object'
              ? sanitizePriceMap(parsed.priceMap as Record<string, unknown>)
              : {};
          setRecords(cleanRecords);
          setPriceMap(cleanPrices);
          setBackupOpen(false);
          showToast(`Berhasil memulihkan ${cleanRecords.length} catatan`);
        } else {
          showToast('Format file backup tidak valid', 'error');
        }
      } catch {
        showToast('Gagal membaca file backup', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleLoadSample = () => {
    const sample = buildExampleData();
    setRecords(sample.records);
    setPriceMap(sample.priceMap);
    setActiveDateState(getTodayISO());
    setMonthFilter('ALL');
    setBackupOpen(false);
    showToast('Contoh data jurnal jajan dimuat');
  };

  const handleRequestResetAll = () => {
    setBackupOpen(false);
    setConfirmState({
      title: 'Hapus Semua Data Jajan?',
      description: 'Semua catatan jajan dari seluruh tanggal akan dihapus permanen.',
      confirmLabel: 'Hapus Semua',
      onConfirm: () => {
        setRecords([]);
        setPriceMap({});
        showToast('Semua data jajan dikosongkan', 'info');
      },
    });
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh flex flex-col bg-canvas text-ink">
        {/* Ambient animated background per theme */}
        <ThemeBackdrop theme={theme} />

        <div className="relative z-10 min-h-dvh flex flex-col">
          <Header
            activeTab={activeTab}
            onSelectTab={selectTab}
            totalPcsAllTime={totalPcsAllTime}
            activeTheme={theme}
            onOpenThemePicker={() => setThemePickerOpen(true)}
            onOpenBackup={() => setBackupOpen(true)}
          />

          {/* Swipeable Main Viewport */}
          <main
            ref={viewportRef}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
            className="flex-1 w-full max-w-6xl mx-auto overflow-hidden touch-pan-y"
          >
            <motion.div
              style={{ x: sliderX }}
              className="flex w-[200%] will-change-transform items-start"
            >
              <div className="w-1/2 shrink-0 px-4 sm:px-6 pt-5 pb-28">
                <DailyJournalView
                  records={records}
                  priceMap={priceMap}
                  activeDate={activeDate}
                  monthFilter={monthFilter}
                  monthOptions={monthOptions}
                  suggestions={suggestions}
                  activeTheme={theme}
                  onSetActiveDate={handleSetActiveDate}
                  onShiftActiveDate={handleShiftActiveDate}
                  onGoToToday={handleGoToToday}
                  onMonthFilterChange={setMonthFilter}
                  onQuickAdd={(nama, jumlah, hargaPer100) =>
                    handleAddRecord(activeDate, nama, jumlah, hargaPer100)
                  }
                  onToggleSnackPrice={handleToggleSnackPrice}
                  onOpenAddModalForDate={(date) => {
                    setAddModalDate(date);
                    setAddModalOpen(true);
                  }}
                  onEditRecord={(rec) => setEditingRecord(rec)}
                  onRequestDeleteRecord={handleRequestDelete}
                  onJumpToCalculator={() => selectTab(1)}
                  onPrefillFeedback={(name) => showToast(`"${name}" siap diisi jumlah`, 'info')}
                />
              </div>

              <div className="w-1/2 shrink-0 px-4 sm:px-6 pt-5 pb-28">
                <RecapCalculatorView
                  records={records}
                  priceMap={priceMap}
                  monthOptions={monthOptions}
                  activeTheme={theme}
                  onToggleSnackPrice={handleToggleSnackPrice}
                  onCopySuccess={(msg) => showToast(msg, 'success')}
                  onCopyError={(msg) => showToast(msg, 'error')}
                />
              </div>
            </motion.div>
          </main>
        </div>

        {/* Floating Action Button */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.04, y: -2 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 460, damping: 28 }}
          onClick={() => {
            setAddModalDate(activeDate);
            setAddModalOpen(true);
          }}
          aria-label="Tambah catatan jajan"
          className="fixed bottom-6 right-5 sm:right-8 z-40 h-13 px-5 rounded-2xl bg-accent hover:bg-accent-hover text-accent-fg font-semibold text-sm shadow-fab flex items-center gap-2 transition-colors cursor-pointer"
        >
          <Plus className="w-5 h-5" strokeWidth={2.6} />
          <span className="whitespace-nowrap">Tambah Jajan</span>
        </motion.button>

        {/* Modals & Notifications */}
        <ThemePickerModal
          open={themePickerOpen}
          activeTheme={theme}
          onSelectTheme={handleSelectTheme}
          onClose={() => setThemePickerOpen(false)}
        />

        <AddJajanModal
          open={addModalOpen}
          defaultDate={addModalDate}
          suggestions={suggestions}
          priceMap={priceMap}
          onClose={() => setAddModalOpen(false)}
          onAdd={handleAddRecord}
        />

        <EditJajanModal
          record={editingRecord}
          suggestions={suggestions}
          priceMap={priceMap}
          onClose={() => setEditingRecord(null)}
          onSave={handleSaveEdit}
        />

        <BackupModal
          open={backupOpen}
          onClose={() => setBackupOpen(false)}
          onExportJSON={handleExportJSON}
          onImportJSON={handleImportJSON}
          onLoadSample={handleLoadSample}
          onRequestResetAll={handleRequestResetAll}
        />

        <ConfirmModal
          state={confirmState}
          onClose={() => setConfirmState(null)}
        />

        <Toast toast={toast} />
      </div>
    </MotionConfig>
  );
}
