# HADIRIN — Sistem Absensi Sekolah

Aplikasi absensi guru dan murid berbasis web dengan kartu QR, pemindaian kamera, laporan, dan notifikasi WhatsApp siap-kirim. Antarmuka menggunakan Bahasa Indonesia dan responsif untuk laptop maupun ponsel.

## Menjalankan aplikasi

Aplikasi tidak memerlukan proses build atau instalasi paket. Buka `index.html` di browser untuk mencoba fitur data, kartu, laporan, dan input kode manual.

Untuk menggunakan kamera, jalankan melalui **HTTPS** atau `localhost` (izin kamera browser tidak tersedia pada koneksi HTTP biasa). Contoh server lokal:

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000`. Pemindaian kamera memerlukan browser modern yang mendukung `BarcodeDetector` untuk QR, misalnya Chrome atau Edge terbaru. Gunakan tombol input manual jika pemindai bawaan tidak tersedia. Pada HP, buka URL HTTPS aplikasi dan izinkan akses kamera.

## Fitur

- Ringkasan jumlah murid, guru, kehadiran, dan grafik scan harian.
- Pencatatan hadir guru/murid dengan kamera laptop/HP atau input kode manual.
- Kelola data warga sekolah, kelas/jabatan, ID unik, dan nomor WhatsApp orang tua/wali kelas.
- Kartu identitas QR dan cetak kartu yang dipilih atau semua kartu.
- Riwayat kehadiran, log aktivitas, filter tanggal/tipe, dan ekspor CSV.
- Pengaturan nama sekolah, tahun ajaran, warna, teks kartu, dan template notifikasi.
- Data contoh bisa direset melalui menu Pengaturan.

## QR dan notifikasi

QR berisi teks `ABSEN:student:ID` atau `ABSEN:teacher:ID`. Contoh: `ABSEN:student:S001`. Kartu yang dibuat di aplikasi mencetak QR dengan format tersebut.

Notifikasi WhatsApp dibuka sebagai pesan yang telah disiapkan untuk nomor orang tua/guru, lalu petugas menekan **Kirim** di WhatsApp. Browser tidak bisa mengirim pesan otomatis. Pengiriman otomatis memerlukan backend aman dan integrasi WhatsApp Business Platform/API, persetujuan penerima, serta konfigurasi kredensial di server.

## Penyimpanan dan penggunaan produksi

Versi awal ini berjalan sebagai prototipe sisi-klien: data disimpan di `localStorage` browser/perangkat yang digunakan dan tidak tersinkron otomatis ke perangkat lain. Hindari menyimpan data pribadi/sensitif siswa dalam penggunaan nyata sebelum menambahkan autentikasi, database/backend, pencadangan, kontrol akses, dan kebijakan privasi. Kartu QR yang dicetak memuat ID unik; perlakukan ID sebagai pengenal, bukan rahasia akses.

Dependensi QR Code dimuat dari CDNJS (QRCode.js); koneksi internet diperlukan untuk membuat QR di halaman kartu. Cetak kartu menggunakan QR image dari QRServer dan perlu koneksi internet saat mencetak.
