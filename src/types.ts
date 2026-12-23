export interface JajanRecord {
  id: string;
  date: string; // YYYY-MM-DD
  nama: string;
  jumlah: number;
  time?: string;
}

export type RecapFilterMode = 'all' | 'month' | 'range';

export interface CalculationResult {
  cleanPcs: number;
  totalRupiah: number;
  jumlahPaket100: number;
  sisaPcs: number;
  rupiahPaket: number;
  rupiahSisa: number;
}

export interface GroupedJajan {
  key: string;
  displayName: string;
  totalPcs: number;
  entryCount: number;
  dates: string[];
}

export type ToastTone = 'success' | 'info' | 'error';

export interface ToastState {
  id: number;
  message: string;
  tone: ToastTone;
}

export interface ConfirmDialogState {
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: () => void;
}
