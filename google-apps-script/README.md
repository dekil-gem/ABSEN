# Versi Google Sheets — HADIRIN

Versi sebelumnya adalah prototipe web browser. Untuk permintaan aplikasi yang bekerja dengan **Google Spreadsheet**, gunakan folder `google-apps-script/`. Aplikasi ini memakai Google Apps Script sebagai antarmuka dan Google Sheets sebagai penyimpanan bersama.

## Instalasi

1. Buat/buka Google Spreadsheet yang akan dipakai untuk absensi.
2. Buka **Ekstensi → Apps Script**.
3. Ganti isi file `Code.gs` dengan `google-apps-script/Code.gs` dari repository.
4. Di Apps Script, tekan **+ → HTML**, beri nama persis `Index`, lalu salin isi `google-apps-script/Index.html`.
5. Simpan, lalu jalankan `setupSheets` sekali dari editor. Tinjau izin yang diminta agar script dapat membuat dan mengubah sheet pada spreadsheet ini.
6. Muat ulang Spreadsheet. Menu **HADIRIN** akan muncul. Pilih **Buka aplikasi absensi** untuk membuka aplikasi di sidebar.
7. Agar antarmuka penuh dapat dipakai dari HP dan laptop, pilih **Deploy → New deployment → Web app**, pilih eksekusi sebagai akun Anda, dan atur akses sesuai kebijakan sekolah. Salin URL hasil deployment. Jangan bagikan akses publik jika spreadsheet berisi data pribadi siswa.

Apps Script akan membuat sheet `Murid`, `Guru`, `Absensi`, `LogAktivitas`, dan `Pengaturan`. Isi data awal dengan menambahkan warga melalui aplikasi atau langsung pada baris setelah header di sheet Murid/Guru. Nomor WhatsApp masukkan dengan kode negara, misalnya `6281234567890`.

## QR dan pemindaian

QR untuk murid berisi `ABSEN:student:ID`, sedangkan QR guru berisi `ABSEN:teacher:ID` (contoh `ABSEN:student:S001`). Halaman Kartu QR membuat QR per warga dan menyediakan cetak. Pemindai memakai kamera melalui browser; izinkan akses kamera dan gunakan URL web app HTTPS. Google Apps Script/iframe browser dapat membatasi akses kamera pada konfigurasi tertentu; jika kamera gagal, masukkan kode QR/ID manual. Uji dulu di perangkat dan akun sekolah sebelum pemakaian.

## WhatsApp

Aplikasi membuka WhatsApp dengan pesan dan nomor yang sudah disiapkan; petugas harus menekan tombol kirim. Pengiriman otomatis tidak dapat dilakukan hanya dengan spreadsheet/browser. Otomatisasi memerlukan WhatsApp Business Platform/API, backend aman, persetujuan penerima, dan konfigurasi resmi.

## Privasi dan operasional

Data kehadiran disimpan pada spreadsheet terikat dan dibagikan sesuai izin Google Sheets. Atur izin spreadsheet/web app hanya untuk petugas berwenang, hindari akses publik, dan siapkan kebijakan retensi serta pencadangan data. QR membawa ID warga sekolah, bukan kredensial rahasia. Untuk absensi resmi, pastikan identitas pemindai, koreksi data, dan kebijakan keterlambatan sesuai aturan sekolah.
