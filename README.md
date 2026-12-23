# Jurnal Stok Jajan

Aplikasi pencatatan stok jajan harian dengan kalkulasi otomatis **100 pcs = Rp 15.000**, antarmuka modern beranimasi halus, backup/pulihkan JSON, serta 4 pilihan tema (**Modern Minimal**, **Transformers**, **SpongeBob**, dan **Doraemon**).

## Cara Download File APK dari GitHub

Proyek ini sudah dilengkapi **Capacitor** (`capacitor.config.json`) dan **GitHub Actions** (`.github/workflows/build-apk.yml`) yang otomatis membangun file **`.apk`** setiap kali kode dikirim ke GitHub.

1. Hubungkan & push proyek ini ke repositori GitHub Anda.
2. Buka repositori Anda di GitHub, lalu klik tab **Actions**.
3. Klik workflow **Build Android APK** (tunggu sekitar 2–4 menit sampai bertanda centang hijau).
   - Jika belum berjalan otomatis, klik **Run workflow** di sisi kanan.
4. Scroll ke bagian **Artifacts**, lalu klik **`Jurnal-Stok-Jajan-APK`** untuk mengunduh file zip berisi `Jurnal-Stok-Jajan.apk`.
5. Ekstrak file zip tersebut di HP Android, lalu install `Jurnal-Stok-Jajan.apk` (aktifkan izin *Install aplikasi dari sumber tidak dikenal* jika diminta).

## Membuat Link Download Permanen (GitHub Releases)

Untuk membuat APK muncul di halaman **Releases**:

1. Buka tab **Releases** di repositori GitHub Anda → klik **Draft a new release**.
2. Buat tag versi baru berawalan `v`, misalnya `v1.0.0`.
3. Publikasikan release → GitHub Actions otomatis membangun dan melampirkan file `Jurnal-Stok-Jajan.apk` di halaman release tersebut.

## Pengembangan Lokal

```bash
npm install
npm run dev
npm run build
```
