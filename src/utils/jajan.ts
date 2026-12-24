import type {
  CalculationResult,
  JajanRecord,
  PriceMap,
  RecapFilterMode,
  SnackPriceTier,
  TierSummaryTotals,
} from '../types';

export const STORAGE_KEY = 'jurnal_stok_jajan_v1';
export const PRICE_MAP_KEY = 'jurnal_stok_jajan_prices_v1';
export const SEEDED_KEY = 'jurnal_jajan_seeded';
export const HARGA_PER_100_PCS: SnackPriceTier = 15000;
export const HARGA_PER_100_SPESIAL: SnackPriceTier = 18000;

export const HARI_ID = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
] as const;

export const BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

export function normalizeSnackKey(nama: string): string {
  return nama.trim().toLowerCase();
}

export function normalizePriceTier(val: unknown): SnackPriceTier {
  return Number(val) === HARGA_PER_100_SPESIAL ? HARGA_PER_100_SPESIAL : HARGA_PER_100_PCS;
}

export function getSnackPriceTier(
  nama: string,
  priceMap: PriceMap,
  fallback?: unknown,
): SnackPriceTier {
  const key = normalizeSnackKey(nama);
  if (key && priceMap[key]) return normalizePriceTier(priceMap[key]);
  return normalizePriceTier(fallback);
}

export function getTodayISO(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60 * 1000);
  return local.toISOString().split('T')[0];
}

export function getCurrentTimeHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function shiftISO(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + deltaDays);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
}

export function formatFullDateID(dateStr: string): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const [y, m, d] = parts;
  const dt = new Date(y, m - 1, d);
  return `${HARI_ID[dt.getDay()]}, ${d} ${BULAN_ID[m - 1]} ${y}`;
}

export function getDateParts(dateStr: string) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return {
    hari: HARI_ID[dt.getDay()],
    tanggal: d,
    bulan: BULAN_ID[m - 1],
    bulanShort: BULAN_ID[m - 1].slice(0, 3),
    tahun: y,
  };
}

export function formatMonthLabel(ymStr: string): string {
  if (!ymStr || !ymStr.includes('-')) return ymStr;
  const [y, m] = ymStr.split('-').map(Number);
  if (Number.isNaN(y) || Number.isNaN(m) || m < 1 || m > 12) return ymStr;
  return `${BULAN_ID[m - 1]} ${y}`;
}

export function calculateValueFrom100Pcs(
  totalPcs: number,
  hargaPer100: SnackPriceTier = HARGA_PER_100_PCS,
): CalculationResult {
  const cleanPcs = Math.max(0, Math.round(Number(totalPcs) || 0));
  const rate = normalizePriceTier(hargaPer100);
  const totalRupiah = Math.round((cleanPcs * rate) / 100);
  const jumlahPaket100 = Math.floor(cleanPcs / 100);
  const sisaPcs = cleanPcs % 100;
  const rupiahPaket = jumlahPaket100 * rate;
  const rupiahSisa = Math.round((sisaPcs * rate) / 100);

  return {
    cleanPcs,
    totalRupiah,
    jumlahPaket100,
    sisaPcs,
    rupiahPaket,
    rupiahSisa,
    hargaPer100: rate,
  };
}

export function calculateTotalsByTier(
  records: JajanRecord[],
  priceMap: PriceMap,
): TierSummaryTotals {
  let pcs15 = 0;
  let pcs18 = 0;

  for (const r of records) {
    const qty = Math.max(0, Number(r.jumlah) || 0);
    const tier = getSnackPriceTier(r.nama, priceMap, r.hargaPer100);
    if (tier === HARGA_PER_100_SPESIAL) {
      pcs18 += qty;
    } else {
      pcs15 += qty;
    }
  }

  const tier15 = calculateValueFrom100Pcs(pcs15, HARGA_PER_100_PCS);
  const tier18 = calculateValueFrom100Pcs(pcs18, HARGA_PER_100_SPESIAL);

  return {
    tier15,
    tier18,
    grandTotalPcs: tier15.cleanPcs + tier18.cleanPcs,
    grandTotalRupiah: tier15.totalRupiah + tier18.totalRupiah,
  };
}

export function formatRupiah(amount: number): string {
  return `Rp ${Math.round(Number(amount) || 0).toLocaleString('id-ID')}`;
}

export function formatNumber(value: number): string {
  return Math.round(Number(value) || 0).toLocaleString('id-ID');
}

export function buildExampleData(): { records: JajanRecord[]; priceMap: PriceMap } {
  const today = getTodayISO();
  const yesterday = shiftISO(today, -1);
  const twoDaysAgo = shiftISO(today, -2);

  const records: JajanRecord[] = [
    { id: 'j1', date: today, nama: 'Basreng Daun Jeruk', jumlah: 120, time: '08:15', hargaPer100: 15000 },
    { id: 'j2', date: today, nama: 'Makaroni Bantet Pedas', jumlah: 80, time: '09:30', hargaPer100: 15000 },
    { id: 'j3', date: yesterday, nama: 'Keripik Kaca Original', jumlah: 150, time: '10:00', hargaPer100: 18000 },
    { id: 'j4', date: yesterday, nama: 'Basreng Daun Jeruk', jumlah: 50, time: '13:45', hargaPer100: 15000 },
    { id: 'j5', date: twoDaysAgo, nama: 'Usus Crispy Balado', jumlah: 100, time: '11:20', hargaPer100: 18000 },
  ];

  const priceMap: PriceMap = {
    'keripik kaca original': 18000,
    'usus crispy balado': 18000,
  };

  return { records, priceMap };
}

export function loadRecordsFromStorage(): JajanRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return sanitizeRecords(parsed);
  } catch {
    return [];
  }
}

export function loadPriceMapFromStorage(): PriceMap {
  try {
    const raw = localStorage.getItem(PRICE_MAP_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return sanitizePriceMap(parsed as Record<string, unknown>);
  } catch {
    return {};
  }
}

export function sanitizePriceMap(raw: Record<string, unknown>): PriceMap {
  const result: PriceMap = {};
  for (const [k, v] of Object.entries(raw)) {
    const key = normalizeSnackKey(k);
    if (!key) continue;
    const tier = normalizePriceTier(v);
    if (tier === HARGA_PER_100_SPESIAL) {
      result[key] = HARGA_PER_100_SPESIAL;
    }
  }
  return result;
}

export function sanitizeRecords(rawList: unknown[]): JajanRecord[] {
  const valid: JajanRecord[] = [];
  for (const item of rawList) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const date = typeof obj.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(obj.date) ? obj.date : '';
    const nama = typeof obj.nama === 'string' ? obj.nama.trim() : '';
    const jumlah = Math.round(Number(obj.jumlah));
    if (!date || !nama || Number.isNaN(jumlah) || jumlah <= 0) continue;
    valid.push({
      id: typeof obj.id === 'string' && obj.id ? obj.id : generateId(),
      date,
      nama,
      jumlah,
      time: typeof obj.time === 'string' && obj.time ? obj.time : 'Tercatat',
      hargaPer100: obj.hargaPer100 ? normalizePriceTier(obj.hargaPer100) : undefined,
    });
  }
  return valid;
}

export function saveRecordsToStorage(records: JajanRecord[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    return true;
  } catch {
    return false;
  }
}

export function savePriceMapToStorage(priceMap: PriceMap): boolean {
  try {
    localStorage.setItem(PRICE_MAP_KEY, JSON.stringify(priceMap));
    return true;
  } catch {
    return false;
  }
}

export function buildReportText(
  records: JajanRecord[],
  priceMap: PriceMap,
  filterMode: RecapFilterMode,
  selectedMonth: string,
  rangeStart: string,
  rangeEnd: string,
): string {
  const totals = calculateTotalsByTier(records, priceMap);

  const mapByJajan = new Map<string, { name: string; pcs: number; tier: SnackPriceTier }>();
  for (const r of records) {
    const k = normalizeSnackKey(r.nama);
    const tier = getSnackPriceTier(r.nama, priceMap, r.hargaPer100);
    const existing = mapByJajan.get(k);
    if (existing) {
      existing.pcs += Number(r.jumlah);
      existing.tier = tier;
    } else {
      mapByJajan.set(k, { name: r.nama.trim(), pcs: Number(r.jumlah), tier });
    }
  }

  const sortedItems = Array.from(mapByJajan.values()).sort((a, b) => b.pcs - a.pcs);

  const lines: string[] = ['*LAPORAN JURNAL STOK JAJAN*'];
  if (filterMode === 'all') {
    lines.push('Periode: Semua Waktu');
  } else if (filterMode === 'month') {
    lines.push(`Periode: ${formatMonthLabel(selectedMonth)}`);
  } else {
    lines.push(`Periode: ${rangeStart || '-'} s/d ${rangeEnd || '-'}`);
  }
  lines.push('Patokan: Rp 15.000 & Rp 18.000 / 100 Pcs');
  lines.push('--------------------------------');

  sortedItems.forEach((it, idx) => {
    const c = calculateValueFrom100Pcs(it.pcs, it.tier);
    const rateTag = it.tier === HARGA_PER_100_SPESIAL ? ' [18rb/100]' : ' [15rb/100]';
    lines.push(`${idx + 1}. ${it.name}${rateTag} : *${formatNumber(it.pcs)} pcs* (${formatRupiah(c.totalRupiah)})`);
  });

  lines.push('--------------------------------');
  if (totals.tier15.cleanPcs > 0) {
    lines.push(
      `Subtotal Rp 15.000/100 : ${formatNumber(totals.tier15.cleanPcs)} pcs = ${formatRupiah(totals.tier15.totalRupiah)}`,
    );
  }
  if (totals.tier18.cleanPcs > 0) {
    lines.push(
      `Subtotal Rp 18.000/100 : ${formatNumber(totals.tier18.cleanPcs)} pcs = ${formatRupiah(totals.tier18.totalRupiah)}`,
    );
  }
  lines.push(`*TOTAL STOK JAJAN : ${formatNumber(totals.grandTotalPcs)} Pcs*`);
  lines.push(`*TOTAL NILAI RUPIAH : ${formatRupiah(totals.grandTotalRupiah)}*`);

  return lines.join('\n');
}
