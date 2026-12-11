# Import data murid dan guru dari Excel

Data dapat dimasukkan langsung dari file Excel `.xlsx`, `.xls`, atau `.xlsm`—tidak perlu dikonversi ke CSV.

## Cara import

1. Buka spreadsheet sekolah dan muat ulang halaman.
2. Klik menu **HADIRIN → Import data dari Excel**.
3. Pilih **Murid** atau **Guru / staf**.
4. Pilih file Excel dari komputer/HP dan klik **Pilih & pratinjau Excel**.
5. Periksa contoh baris. Jika benar, klik **Import ke Google Sheets**.
6. Lihat ringkasan jumlah data ditambahkan, diperbarui, atau dilewati. Baris bermasalah disertakan agar mudah diperbaiki.

## Format file

Aplikasi membaca **sheet pertama** dalam workbook. Header harus berada di baris pertama; data dimulai di baris kedua. Kolom wajib: ID dan Nama. Kolom kelas/jabatan dan WhatsApp dapat diisi bila tersedia.

| Data murid | Data guru/staf |
| --- | --- |
| ID (atau NIS/NISN) | ID (atau NIP) |
| Nama | Nama |
| Kelas | Jabatan / Mapel |
| WhatsApp Orang Tua | WhatsApp |

Header yang dikenal juga mencakup `Nama Lengkap`, `No WA`, `No HP`, `Nomor WhatsApp`, dan `Telepon`. Contoh isi nomor: `6281234567890`. Pastikan kolom nomor telepon di Excel menggunakan format **Text/Teks** agar angka nol awal tidak hilang. Aplikasi membersihkan tanda `+`, spasi, dan tanda baca saat menyimpan.

## Perilaku import

- File Excel dapat berisi hingga **3.000 baris** per proses dan berukuran maksimal **10 MB**.
- ID baru ditambahkan ke sheet `Murid` atau `Guru` yang dipilih.
- ID yang sudah ada pada tipe yang sama akan **diperbarui**, bukan ditambahkan sebagai baris duplikat.
- ID yang dipakai oleh tipe warga lain, duplikat dalam file, atau baris dengan ID/nama/nomor tidak valid akan dilewati dan dilaporkan.
- Tidak ada penghapusan data otomatis.
- Pembacaan workbook dilakukan di browser menggunakan SheetJS dari CDN, sehingga koneksi internet diperlukan saat membuka dialog import.

## Jika menu import belum muncul

Pastikan `google-apps-script/Code.gs` dan file HTML bernama persis `ExcelImport` telah ditambahkan ke project Apps Script, simpan project, lalu muat ulang spreadsheet. Jika aplikasi sudah pernah di-deploy sebagai Web App, buat **New version** pada deployment setelah perubahan Apps Script.
