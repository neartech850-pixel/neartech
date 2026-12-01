# Penerapan NearChat

NearChat menyediakan bubble publik pada `/` dan inbox layanan pada `/admin/chat`. Halaman login berada di `/admin/chat/login`, arsip di `/admin/chat/history`, dan thread di `/admin/chat/conversations/:id`. Implementasi mengikuti [PRD NearChat](PRD_NEARCHAT.md).

## Database dan Edge Function

Terapkan migration chat sesuai urutan: `20261009020000_neartech_ai_customer_chat.sql`, `20261130010000_nearchat.sql`, `20261130020000_nearchat_visitor_profile.sql`, lalu `20261201010000_nearchat_optional_email.sql`. Migration terakhir mengubah awal chat menjadi cukup nama serta menambahkan verifikasi dan antrean email opsional. Penguncian satu admin dan riwayat tetap dipertahankan. Tinjau migration yang tertunda sebelum menggunakan `supabase db push` agar perubahan lain tidak ikut diterapkan tanpa sengaja.

Deploy fungsi yang sudah ada setelah migration berhasil:

```powershell
npx --yes supabase@2.122.1 functions deploy neartech-customer-chat --project-ref ranthrosluvnmgfdkdld --use-api --yes
```

`verify_jwt = false` pada `supabase/config.toml` diperlukan untuk tamu. Endpoint administratif tetap memverifikasi JWT melalui `auth.getUser()` dan keanggotaan admin aktif di dalam transaksi database. RPC `nearchat_dispatch` hanya dapat dieksekusi `service_role`; browser tidak boleh memanggil RPC ini langsung. Lihat [fungsi database Supabase](https://supabase.com/docs/guides/database/functions) dan [otorisasi Edge Functions](https://supabase.com/docs/guides/functions/auth).

Konfigurasi server:

| Variabel | Kegunaan |
| --- | --- |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Disediakan lingkungan Edge Function Supabase |
| `OPENROUTER_API_KEY` | Secret server, memakai key OpenRouter proyek yang sudah tersedia |
| `OPENROUTER_MODEL` | Model yang sudah digunakan; fallback `openrouter/free` |
| `NEARCHAT_FAQ_OWNER_ID` | Opsional, UUID pemilik FAQ publik layanan Neartech |
| `NEARCHAT_SITE_URL` | Opsional, alamat website untuk metadata OpenRouter |

Jangan memasukkan service role atau API key OpenRouter ke variabel `VITE_*`. Widget hanya memanggil Edge Function. FAQ tambahan dibaca hanya dari pemilik yang dikonfigurasi server, produk `customer-service`, tipe `faq`, dan `payload.published = true`. Tanpa konfigurasi FAQ, AI memakai konteks publik di `neartech-context.ts`.

## Penetapan admin

Tidak ada registrasi admin publik. Pengelola backend menetapkan akun Supabase yang telah disetujui. Ganti placeholder UUID dan nama dengan akun yang benar sebelum menjalankan SQL melalui akses pengelola:

```sql
insert into public.neartech_chat_admins(user_id, display_name, is_active)
values ('UUID_AKUN_YANG_DISETUJUI', 'Nama Admin', true)
on conflict (user_id) do update
set display_name = excluded.display_name, is_active = true;
```

Untuk mencabut akses, ubah `is_active = false`. Akun aplikasi yang tidak tercantum di tabel ini menerima HTTP 403. Perubahan akun, nama, atau izin tidak tersedia melalui API publik NearChat.

## Kendali dan penyimpanan

Percakapan website memakai `channel = 'website'` dengan `owner_id` kosong. Percakapan workspace lama tetap berada dalam scope pemilik sebelumnya. Riwayat tidak dimigrasikan menjadi lalu lintas website secara otomatis.

Claim, reply, heartbeat, release, return AI, dan close mengambil row lock yang sama. Kepemilikan berlaku 120 detik; dashboard memperbaruinya setiap 30 detik untuk semua thread yang telah dikonfirmasi sebagai milik akun tersebut. Thread yang tidak sedang dipilih tetap mendapat heartbeat selama workspace admin terbuka. Logout mencoba melepas semua thread milik akun. Heartbeat versi lama tidak dapat menghidupkan kembali claim yang sudah berakhir.

Lease kedaluwarsa atau admin yang dicabut dipulihkan oleh server pada pembacaan inbox dan operasi thread berikutnya. Pemulihan tidak memerlukan tab pemilik lama. Tidak ada paksa ambil alih. Setelah lease berakhir, percakapan menjadi `waiting_admin`, bukan AI.

AI memakai antrean job tersimpan dengan lease worker 40 detik. Setiap worker mempunyai anggaran provider bersama 30 detik, maksimal dua panggilan HTTP, dan timeout tiap panggilan maksimal 20 detik. Panggilan kedua hanya memakai sisa anggaran. Edge Runtime menjalankan worker melalui `waitUntil`. Poll pengunjung dapat memulihkan worker yang terputus; maksimal tiga akuisisi worker untuk satu pesan pemicu. Publikasi memeriksa status, `control_version`, token worker, dan duplikasi dalam transaksi. Hasil yang terlambat setelah perpindahan kendali dibuang.

Pembaruan menggunakan polling terotorisasi: thread sekitar 2,5 detik, daftar admin 3,5 detik, widget tertutup 5 detik. Tidak ada subscription realtime yang mengirim isi percakapan tanpa pemeriksaan izin baru. API memeriksa keanggotaan pada setiap panggilan. Penolakan 401/403 membersihkan tampilan dashboard. Read cursor admin terpisah per akun.

Pengunjung baru melihat form nama dan tombol Mulai Chat. Pengunjung yang sudah mempunyai sesi tersimpan langsung melewati layar pemulihan singkat: token sesi diperiksa ke server melalui `poll`, lalu riwayat, identitas, status admin/AI, dan koneksi email dipulihkan tanpa mengisi nama atau menekan Mulai Chat lagi. Penanda profil pada browser tidak dapat membuka percakapan sebelum validasi server. Jika koneksi gagal sementara, sesi tetap disimpan dan pengguna bisa mencoba lagi. Token yang ditolak atau thread yang sudah tidak tersedia kembali ke form dengan nama terisi.

Pengenalan pengunjung berlaku pada browser/profil dan origin website yang sama selama data browser tersimpan. IP tidak dipakai untuk memulihkan identitas atau riwayat karena beberapa orang dapat berbagi IP. Memulai thread baru dari percakapan yang selesai juga memakai nama yang sudah dikenal. Menghapus data browser atau memakai browser/perangkat lain memerlukan pengisian nama kembali.

Browser hanya menyimpan UUID, token sesi tamu, nama tampilan, penanda profil, dan draft. Email dan kode verifikasi tidak disimpan di localStorage dan tidak disertakan dalam prompt OpenRouter. Form nama tidak membuat akun. Email hanya diperlukan bila pengunjung memilih pembaruan email. Email lama yang sebelumnya dikumpulkan tetap tersedia sebagai kontak bagi admin, tetapi tidak otomatis mengaktifkan notifikasi.

## SMTP dan notifikasi email opsional

Tombol Email membuka pengaturan di area percakapan yang dapat digulir. Pengunjung memasukkan email, menerima kode enam angka yang berlaku 10 menit, lalu mengaktifkan pembaruan. Server menyimpan hash kode; maksimal lima percobaan kode dan pembatasan permintaan per percakapan, alamat, serta IP. Menutup lalu membuka pengaturan dapat memulihkan tahap kode yang masih berlaku. Putuskan email menghentikan notifikasi dan membatalkan antrean yang belum terkirim.

Isi konfigurasi server berikut di `.env.local`, tanpa awalan `VITE_`:

```dotenv
NEARCHAT_SMTP_HOST=
NEARCHAT_SMTP_PORT=465
NEARCHAT_SMTP_USER=
NEARCHAT_SMTP_PASSWORD=
NEARCHAT_EMAIL_FROM=
```

`NEARCHAT_EMAIL_FROM` berupa satu alamat email pengirim yang diizinkan penyedia SMTP. Gunakan TLS; untuk Gmail gunakan `smtp.gmail.com:465` dan password aplikasi. Port 25 dan 587 tidak dipakai oleh integrasi Edge ini, mengikuti [contoh SMTP Supabase](https://github.com/supabase/supabase/blob/master/examples/edge-functions/supabase/functions/send-email-smtp/README.md). SMTP memakai Nodemailer 10.6.2 di server, dengan pemeriksaan sertifikat dan timeout; kredensial tidak masuk bundle browser.

Jalankan `node scripts/configure-nearchat-email.mjs` untuk memeriksa kelengkapan tanpa mengunggah secret atau mengirim email. Untuk menerapkan, gunakan `node scripts/configure-nearchat-email.mjs --apply "PATH_KE_CLI_SUPABASE_3_SUPABASE.EXE"`. Helper mengirim secret melalui pipe dalam memori, memverifikasi TLS dan autentikasi SMTP dari Edge Function melalui aksi internal `email_check`, mengaktifkan `pg_cron`/`pg_net` bila diperlukan, menyimpan secret worker dalam Vault, lalu menjadwalkan pemrosesan setiap menit. `email_check` memakai secret worker yang sama, tidak tersedia bagi pengunjung/admin biasa, dan tidak mengirim email. Deploy fungsi memakai CLI seri 2 di atas; CLI seri 3 pada mesin ini gagal deploy dengan `TransportError`, tetapi perintah database/secret berhasil.

Balasan AI dan admin pada thread yang sudah diverifikasi masuk ke outbox privat. Worker memakai lease dan memeriksa kembali langganan sebelum mengirim; kegagalan dicoba ulang maksimal lima kali. Pengiriman SMTP bersifat setidaknya sekali: gangguan setelah SMTP menerima pesan tetapi sebelum konfirmasi database dapat menyebabkan duplikasi. Message-ID tetap dipakai untuk setiap job. Email menggunakan konten yang di-escape dan tautan publik tanpa token sesi. Notifikasi tidak menyediakan balasan melalui email; pengunjung melanjutkan chat di website.

Jika konfigurasi SMTP belum lengkap, chat tetap berjalan dan tombol Email menjelaskan bahwa notifikasi belum tersedia. Sistem tidak menampilkan konfirmasi terkirim atau aktif sebelum server menerimanya. Pengujian SMTP langsung memerlukan konfigurasi dan penerima yang ditentukan; pengujian otomatis memakai pengirim uji, tanpa mengirim email nyata.

Token tamu di server berupa SHA-256 dari UUID dan token acak 256-bit. Retry start dan pengiriman menggunakan ID yang sama; pesan gagal tidak dinyatakan terkirim sebelum ada konfirmasi database. Riwayat memakai pagination 30 thread dan 50 pesan per permintaan.

Prompt AI di `neartech-context.ts` memakai bahasa percakapan, menjawab kebutuhan lebih dulu, menghindari sapaan berulang, dan mengajukan satu pertanyaan lanjutan bila perlu. Pertanyaan lanjutan hanya membahas kebutuhan yang relevan dengan layanan Neartech, dengan mempertimbangkan jawaban singkat dan riwayat percakapan. Identitasnya tetap asisten AI.

Tombol Pertanyaan pada widget membuka empat pilihan: Layanan Neartech, Pilih aplikasi, Produk AI, dan Konsultasi & biaya. Memilih satu pilihan mengirim pertanyaan melalui alur pengiriman yang sama dengan pesan biasa. Pilihan berada dalam area percakapan yang dapat digulir dan baru tersedia setelah nama diterima; pilihan disembunyikan selama percakapan ditangani admin atau ketika pengguna sedang menyusun pesan.

Setelah jawaban AI di luar konteks, menu Rekomendasi layanan Neartech otomatis terbuka dengan pilihan Solusi AI, Otomatisasi bisnis, Website & aplikasi, Data & analitik, Aplikasi bisnis, dan Konsultasi layanan. Memilihnya mengirim pertanyaan terkait layanan melalui alur yang sama, tanpa mengubah teks penolakan. Menu mengikuti balasan terakhir, dapat ditutup melalui tombol Pertanyaan, dan tidak muncul ketika admin sedang menangani chat. Teks penolakan frontend diperiksa terhadap konstanta backend dalam tes agar pemicu rekomendasi tidak berbeda dari pesan server.

Provider diminta mengembalikan JSON dengan `scope` (`neartech` atau `out_of_scope`) dan `answer`, menggunakan `response_format: json_schema`, `strict: true`, dan `provider.require_parameters: true`. Router tetap memakai model yang dikonfigurasi, saat ini `openrouter/free`; tidak ada fallback berbayar. Upaya pertama menonaktifkan penalaran opsional dan memberi 1600 token keluaran. Retry terbatas memakai penalaran rendah serta 2800 token untuk model yang mewajibkan penalaran atau keluaran yang terpotong. Gangguan jaringan/provider, keluaran kosong/terpotong, dan JSON tidak valid dapat dicoba ulang sekali dalam anggaran worker yang sama. Kesalahan autentikasi dan kredit tidak dicoba ulang; `Retry-After` panjang dihormati.

Server memvalidasi hasil sebelum menyimpan pesan. Klasifikasi `out_of_scope` selalu diganti dengan kalimat: **Maaf, saya hanya menjawab pertanyaan sesuai yang ada di web dan layanannya.** Keluaran yang tidak valid tidak ditampilkan dan memakai jalur kegagalan/retry AI yang sudah ada. Klasifikasi topik tetap bergantung pada model, sehingga contoh kontekstual dan pertanyaan di luar layanan perlu diperiksa saat mengubah prompt atau model. Log kegagalan hanya mencatat kode, job ID, dan model; tidak memuat isi chat, penalaran, email, atau API key. Aksi internal `ai_check` memakai secret worker untuk memeriksa pertanyaan sintetis tetap tanpa membuat percakapan atau mengirim email.

Pesan error transport diterjemahkan ke bahasa Indonesia. HTTP 404 pada preflight atau POST berarti Edge Function belum terpasang; perubahan teks error saja tidak memperbaiki penyebab ini. Fungsi, migration, dan secret server harus diaktifkan untuk chat langsung.

## Verifikasi

Jalankan build dan pengujian integrasi dengan Node 22.13 atau lebih baru. Engine PostgreSQL untuk tes dipasang terpisah dan tidak masuk bundle produksi:

```powershell
npm install --no-save --package-lock=false --prefix .tmp-nearchat @electric-sql/pglite
npm run test:nearchat
npm run build
```

Tes menjalankan migration dan RPC sebenarnya di PostgreSQL lokal PGlite serta handler HTTP dengan adapter autentikasi dan provider uji. Cakupannya meliputi penolakan non-admin, pembatasan akses SQL, token tamu, klaim eksklusif, semua operasi non-pemilik, hasil AI terlambat, retry, expiry, pencabutan admin, read cursor, dan pagination. PGlite mengeksekusi koneksi secara serial; pengujian dua browser dan transaksi pada koneksi PostgreSQL terpisah tetap diperlukan pada lingkungan penerapan sesuai T01–T21 di PRD. Panggilan OpenRouter nyata tidak dijalankan oleh tes otomatis.

Jumlah saat ini 48 tes. Selain kendali chat dan otorisasi, tes mencakup nama wajib/email opsional, pemulihan sesi pengunjung tanpa pengisian ulang, validasi identitas server, kegagalan koneksi dan percakapan yang tidak cocok, verifikasi kode, opt-in, pembatasan percobaan, antrean balasan AI/admin, lease SMTP, retry, penghentian notifikasi, worker saat pengunjung offline, penolakan SMTP yang belum dikonfigurasi, serta sanitasi template email. Tes provider memeriksa reasoning yang menghabiskan keluaran, fallback penalaran rendah, error sementara, autentikasi/kredit, Retry-After, error dalam HTTP 200, dan pencegahan jawaban ganda setelah retry. Tes batas topik memeriksa normalisasi penolakan, validasi keluaran model, penyimpanan/polling penolakan, dan pemulihan retry tanpa memublikasikan keluaran mentah. Pratinjau visual dan pengujian keyboard ponsel tetap perlu dijalankan melalui browser yang dapat diakses.

## Aktivasi 30 November 2026

Tiga migration chat dan Edge Function `neartech-customer-chat` telah diterapkan pada proyek produksi Neartech `ranthrosluvnmgfdkdld`. Secret `OPENROUTER_API_KEY` dan `OPENROUTER_MODEL` telah dipasang dari konfigurasi proyek melalui pipe dalam memori.

Pemeriksaan langsung berhasil: preflight CORS HTTP 204, penolakan akses admin anonim HTTP 401, email tidak valid HTTP 400, pembuatan profil pengunjung HTTP 200, penyimpanan pesan HTTP 200, serta jawaban OpenRouter tersimpan dan diterima melalui polling. Satu thread uji yang disetujui bernama `Uji Aktivasi NearChat` tersimpan dengan ID `9269ffd9-0de1-48a4-979e-4a0ddbf94865`. Ini adalah pengujian endpoint; peninjauan visual browser penuh belum diselesaikan. Akun admin tidak dibuat atau diberi izin secara otomatis saat aktivasi ini.

## Pembaruan 1 Desember 2026

Migration email opsional telah diterapkan secara atomik pada produksi. Edge Function `neartech-customer-chat` berhasil dideploy memakai CLI resmi seri 2 dan terverifikasi ACTIVE versi 2; perubahan batas topik AI, nama saja, dan endpoint email sudah masuk pada versi ini. Pemeriksaan tanpa membuat chat baru berhasil: identify dengan nama saja pada ID yang tidak ada menghasilkan 404, email tanpa konfigurasi menghasilkan `EMAIL_UNAVAILABLE`, dan worker anonim ditolak 401. Build serta 36 tes lulus.

Setelah pengguna melengkapi `.env.local`, secret SMTP dan secret worker telah dipasang tanpa menampilkan atau menulis kredensial ke source. Pemeriksaan TLS dan autentikasi SMTP dari Edge Function berhasil. Worker `nearchat-email-every-minute` aktif dengan jadwal setiap menit; eksekusi cron pada 1 Desember 2026 pukul 10.31 WIB berstatus `succeeded`, dan endpoint worker menerima permintaan dengan HTTP 202. Pemeriksaan internal SMTP sudah masuk pada deployment fungsi terbaru dan 36 tes tetap lulus.

Notifikasi siap digunakan setelah pengunjung memilih Email dan menyelesaikan verifikasi alamat. Tidak ada email uji atau percakapan produksi tambahan yang dibuat dalam aktivasi SMTP ini; penerimaan email nyata di kotak masuk belum diuji. Pemeriksaan OpenRouter langsung dengan contoh sintetis sebelumnya terkendala timeout.

## Perbaikan jawaban AI kosong, 1 Desember 2026

Kegagalan berhasil direproduksi dengan parameter lama: model gratis tertentu menghabiskan seluruh 900 token sebagai penalaran, menghasilkan `finish_reason: length` dan konten jawaban kosong. Adapter OpenRouter diperbaiki seperti di atas, termasuk penanganan model yang menolak penonaktifan penalaran. Sebanyak 48 tes lulus dan tiga uji sintetis langsung berhasil untuk otomatisasi bisnis, perbandingan aplikasi, dan penolakan topik di luar layanan. Fungsi diperbarui di produksi; pemeriksaan internal melalui Vault/pg_net menghasilkan HTTP 200 dan `ai_ready: true`. Satu permintaan terakhir yang gagal dan masih berada pada kendali AI diantrikan ulang tanpa mereset batas percobaan atau membuat pesan pengguna baru. Pemeriksaan akhir menunjukkan job `completed`, akuisisi ke-3, dan tepat satu jawaban AI tersimpan untuk pesan pemicunya.
