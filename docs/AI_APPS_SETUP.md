# NearTech AI Apps — setup

Empat aplikasi AI memakai Supabase Auth yang sudah dipakai proyek ini. Satu akun dapat masuk ke keempat aplikasi; data kerja dipisahkan berdasarkan `owner_id` dan `product_slug`.

## 1. Database

Jalankan kedua migrasi secara berurutan:

1. `supabase/migrations/20261004010000_neartech_ai_workspace.sql`
2. `supabase/migrations/20261009010000_neartech_ai_workflows.sql`

Tabel `neartech_ai_workspace_items` memiliki Row Level Security: pengguna hanya bisa membaca dan mengubah baris miliknya sendiri. Migrasi kedua menambah tipe tiket layanan dan tugas internal. Jika migrasi ini belum dijalankan, aplikasi versi baru menyimpan tiket dan tugas secara lokal di browser agar formulir tetap berfungsi. Data lokal tersebut tidak tersinkron antarperangkat. Setelah migrasi diterapkan, entri baru akan tersimpan di cloud; gunakan tombol **Sinkronkan data lokal** di ruang kerja untuk memindahkan entri lama ke cloud.

Jika migrasi belum dijalankan, aplikasi tetap bisa dipakai dengan penyimpanan lokal pada browser, tetapi data tidak tersinkron ke perangkat lain.

## 2. Email login

Di Supabase Auth URL Configuration, izinkan URL aplikasi untuk callback email, termasuk `http://localhost:5173/ai/*/app` saat pengembangan dan URL produksi yang setara. Pendaftaran bisa langsung masuk bila konfirmasi email dimatikan, atau menunggu tautan konfirmasi bila diaktifkan.

## 3. Jawaban model AI

Dalam Vite dev lokal, aplikasi dapat memakai `VITE_OPENROUTER_API_KEY` yang sudah tersedia di proyek. Saat pengguna menekan tombol analisis, data ruang kerja yang relevan dikirim ke penyedia model. Jalur ini hanya aktif pada mode pengembangan.

Untuk produksi, set secret `OPENROUTER_API_KEY` di Supabase Edge Functions dan, jika perlu, `OPENROUTER_MODEL`. Deploy fungsi `supabase/functions/neartech-ai-assist`. Kunci produksi dibaca di server, bukan dari variabel `VITE_` aplikasi AI.

Ketika fungsi belum dideploy atau penyedia model tidak tersedia, aplikasi menampilkan analisis dasar dari data pengguna dan menandainya secara jelas sebagai analisis dasar.

## Fitur ruang kerja

- **Customer Service:** FAQ aktif/draf, uji jawaban, inbox tiket, prioritas, dan status eskalasi staf.
- **Sales Assistant:** CRM prospek, enam tahap pipeline, skor prioritas berdasarkan data yang diisi, dan draf tindak lanjut.
- **Internal Assistant:** pustaka SOP, pencarian, versi/status publikasi, tanya dokumen dengan sumber, dan tugas. Impor dokumen saat ini mendukung teks (.txt, .md, .csv); PDF/DOCX belum diproses.
- **Data Analyst:** entri dan impor CSV, grafik penjualan, ringkasan kategori, penanda hari di luar pola dasar, tanya data, serta ekspor CSV dan laporan teks.

Semua data ruang kerja dipisahkan menurut akun dan produk. Dokumen/FAQ draf, tiket, dan tugas tidak dikirim sebagai konteks jawaban model. Label bidang pada dokumen membantu pengelompokan, tetapi bukan pembatasan akses antarstaf. Integrasi WhatsApp, database NearRetail/NearSchool/NearResto, dan otorisasi per peran memerlukan konektor serta aturan akses tambahan sebelum diaktifkan.

## Rute

Setiap slug berikut memiliki `/ai/{slug}/register`, `/ai/{slug}/login`, dan `/ai/{slug}/app`:

- `customer-service`
- `sales-assistant`
- `internal-assistant`
- `data-analyst`
