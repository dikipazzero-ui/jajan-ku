import type { CalculationResult, JajanRecord, RecapFilterMode } from '../types';

export const STORAGE_KEY = 'jurnal_stok_jajan_v1';
export const SEEDED_KEY = 'jurnal_jajan_seeded';
export const HARGA_PER_100_PCS = 15000;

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

export function calculateValueFrom100Pcs(totalPcs: number): CalculationResult {
  const cleanPcs = Math.max(0, Math.round(Number(totalPcs) || 0));
  const totalRupiah = Math.round((cleanPcs * HARGA_PER_100_PCS) / 100);
  const jumlahPaket100 = Math.floor(cleanPcs / 100);
  const sisaPcs = cleanPcs % 100;
  const rupiahPaket = jumlahPaket100 * HARGA_PER_100_PCS;
  const rupiahSisa = Math.round((sisaPcs * HARGA_PER_100_PCS) / 100);

  return {
    cleanPcs,
    totalRupiah,
    jumlahPaket100,
    sisaPcs,
    rupiahPaket,
    rupiahSisa,
  };
}

export function formatRupiah(amount: number): string {
  return `Rp ${Math.round(Number(amount) || 0).toLocaleString('id-ID')}`;
}

export function formatNumber(value: number): string {
  return Math.round(Number(value) || 0).toLocaleString('id-ID');
}

export function buildExampleData(): JajanRecord[] {
  const today = getTodayISO();
  const yesterday = shiftISO(today, -1);
  const twoDaysAgo = shiftISO(today, -2);

  return [
    { id: 'j1', date: today, nama: 'Basreng Daun Jeruk', jumlah: 120, time: '08:15' },
    { id: 'j2', date: today, nama: 'Makaroni Bantet Pedas', jumlah: 80, time: '09:30' },
    { id: 'j3', date: yesterday, nama: 'Keripik Kaca Original', jumlah: 150, time: '10:00' },
    { id: 'j4', date: yesterday, nama: 'Basreng Daun Jeruk', jumlah: 50, time: '13:45' },
    { id: 'j5', date: twoDaysAgo, nama: 'Usus Crispy Balado', jumlah: 100, time: '11:20' },
  ];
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

export function buildReportText(
  records: JajanRecord[],
  filterMode: RecapFilterMode,
  selectedMonth: string,
  rangeStart: string,
  rangeEnd: string,
): string {
  const totalPcs = records.reduce((acc, r) => acc + Number(r.jumlah), 0);
  const calc = calculateValueFrom100Pcs(totalPcs);

  const mapByJajan = new Map<string, { name: string; pcs: number }>();
  for (const r of records) {
    const k = r.nama.trim().toLowerCase();
    const existing = mapByJajan.get(k);
    if (existing) {
      existing.pcs += Number(r.jumlah);
    } else {
      mapByJajan.set(k, { name: r.nama.trim(), pcs: Number(r.jumlah) });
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
  lines.push('Patokan: 100 Pcs = Rp 15.000');
  lines.push('--------------------------------');

  sortedItems.forEach((it, idx) => {
    const c = calculateValueFrom100Pcs(it.pcs);
    lines.push(`${idx + 1}. ${it.name} : *${formatNumber(it.pcs)} pcs* (${formatRupiah(c.totalRupiah)})`);
  });

  lines.push('--------------------------------');
  lines.push(`*TOTAL STOK JAJAN : ${formatNumber(calc.cleanPcs)} Pcs*`);
  lines.push(`Rincian : ${formatNumber(calc.jumlahPaket100)} paket (100 pcs) + sisa ${calc.sisaPcs} pcs`);
  lines.push(`*TOTAL NILAI RUPIAH : ${formatRupiah(calc.totalRupiah)}*`);

  return lines.join('\n');
}
