# Menjadikan HADIRIN Siap Dipakai

Versi ini siap dipasang sebagai aplikasi absensi berbasis Google Spreadsheet. Data disimpan pada sheet milik sekolah.

## 1. Buat spreadsheet produksi

1. Buat Google Spreadsheet baru khusus sekolah.
2. Beri nama jelas, contoh: `ABSEN — SMA Nusantara 2026/2027`.
3. Bagikan hanya kepada petugas absensi dan admin terotorisasi.
4. Jangan gunakan tautan “siapa pun yang memiliki tautan” jika sheet berisi data murid.

## 2. Pasang Apps Script

1. Pada spreadsheet, buka **Ekstensi → Apps Script**.
2. Tempel isi `google-apps-script/Code.gs` ke `Code.gs`.
3. Buat file HTML bernama persis `Index`, lalu tempel isi `google-apps-script/Index.html`.
4. Simpan semua file.
5. Jalankan fungsi `onInstall` sekali dari editor menggunakan akun admin spreadsheet.
6. Setujui izin Apps Script.

## 3. Siapkan sheet

Gunakan menu **HADIRIN**:

- **Siapkan / perbaiki sheet**
- **Cek kesiapan aplikasi**
- **Buka aplikasi absensi**

Sheet yang dibuat otomatis:

- `Murid`
- `Guru`
- `Absensi`
- `LogAktivitas`
- `Pengaturan`

## 4. Masukkan data

Tambahkan melalui aplikasi:

- Nama lengkap
- ID unik, contoh `S001` atau `G001`
- Kelas atau jabatan/mapel
- WhatsApp format internasional

Contoh WhatsApp: `6281234567890`. Jangan pakai `+`, spasi, tanda minus, atau awalan `0`.

## 5. Deploy web app

1. Di Apps Script pilih **Deploy → New deployment**.
2. Pilih **Web app**.
3. **Execute as:** `Me` atau sesuai kebijakan sekolah.
4. **Who has access:** gunakan akun/domain sekolah jika tersedia.
5. Buka URL HTTPS hasil deploy dari laptop/HP.

Untuk kamera, browser harus mendapat izin kamera. Uji langsung melalui URL web app HTTPS.

## 6. Penggunaan

1. Cetak kartu QR pada menu **Kartu QR**.
2. Buka **Scan QR** dan aktifkan kamera.
3. Arahkan kamera ke kartu murid/guru.
4. Jika kamera tidak tersedia, masukkan kode `ABSEN:student:S001` atau ID langsung.
5. Setiap warga hanya dicatat sekali per hari.

## WhatsApp

Versi ini membuka WhatsApp dengan pesan siap-kirim. Petugas menekan **Kirim** secara manual. Pengiriman otomatis memerlukan WhatsApp Business Platform/API resmi dan backend aman.

## Keamanan

- Batasi editor spreadsheet.
- Buat backup mingguan atau gunakan Google Drive backup.
- Aktifkan riwayat versi.
- QR membawa ID identitas, bukan rahasia.
- Hapus data uji sebelum memulai semester.
