# PRD NearChat Chatbot Website dan Dashboard Admin

**Versi:** 1.3  
**Tanggal:** 1 Desember 2026  
**Status:** Spesifikasi pengembangan  
**Produk:** chatbot pengunjung website Neartech  
**Penyedia AI:** OpenRouter yang sudah terintegrasi pada proyek  
**Perubahan utama:** cakupan dipersempit menjadi bubble chat pada halaman awal, dashboard admin wajib login, riwayat chat tersimpan, dan pengambilalihan eksklusif oleh satu admin.

## 1 Tujuan dan keputusan produk

NearChat membantu pengunjung website Neartech melalui bubble chat di halaman awal. AI menjawab memakai integrasi OpenRouter yang sudah ada. Seluruh percakapan tersimpan di database sehingga admin yang berwenang dapat melihat lalu lintas chat dan riwayatnya setelah login.

Admin dapat mengambil alih percakapan dari AI. Setelah diambil alih, **hanya admin tersebut yang boleh bergabung sebagai penjawab dan mengirim balasan**. Admin lain yang sudah login boleh memantau percakapan secara read-only, tetapi tidak dapat ikut membalas, mengambil alih paksa, menutup, atau mengembalikannya ke AI selama masih dikunci.

Aturan utama:

1. Bubble chat tersedia untuk pengunjung pada rute halaman awal /.
2. Pengunjung tidak perlu login untuk berbicara dengan chatbot.
3. Jawaban AI menggunakan konfigurasi OpenRouter yang sudah terpasang.
4. Riwayat pesan AI, pengunjung, dan admin disimpan di server.
5. Halaman, API, dan pembaruan realtime admin hanya dapat diakses setelah login dan pemeriksaan izin admin.
6. Satu percakapan hanya mempunyai satu admin penanggung jawab aktif.
7. AI berhenti membalas sejak admin berhasil mengambil alih.
8. Pesan pelanggan berikutnya tetap menuju admin penanggung jawab yang sama.

Dokumen ini memperbarui PRD sebelumnya. Workspace SaaS, billing, kanal WhatsApp, percakapan dua arah melalui email, editor workflow, dan dashboard CRM tidak menjadi bagian pengembangan ini. Email hanya menjadi saluran pembaruan percakapan setelah pengunjung memilih dan memverifikasi alamatnya.

## 2 Cakupan sistem

| Bagian | Wajib tersedia |
| --- | --- |
| Bubble halaman awal | Launcher chat, panel percakapan, sapaan, input pesan, unread, loading, dan retry |
| Chatbot AI | OpenRouter, konteks layanan Neartech, riwayat percakapan, dan pilihan menghubungi admin |
| Penyimpanan | Percakapan dan pesan tersimpan di database; browser hanya menyimpan identitas sesi dan draft |
| Login admin | Autentikasi yang sudah dipakai proyek serta daftar akun yang diizinkan menjadi admin chat |
| Dashboard admin | Daftar chat masuk, status AI atau admin, penanggung jawab, riwayat, dan thread |
| Pengambilalihan | Claim atomik, penguncian satu admin, penghentian balasan AI, dan penolakan admin lain |
| Penyelesaian | Admin pemilik dapat melepas ke antrean, mengembalikan ke AI, atau menutup percakapan |
| Pembaruan | Pesan, unread, status, dan penanggung jawab diperbarui tanpa refresh penuh |
| Tampilan | Biru putih, logo N terbaru, dan teks percakapan minimal 16 px |

Di luar cakupan versi ini: widget untuk website pihak ketiga, pemasangan script lintas domain, multi-workspace, multichannel, lampiran file, kampanye, pembayaran, dan otomatisasi tindakan bisnis. Tidak diperlukan pendaftaran admin secara publik.

## 3 Pengguna dan izin

### Pengunjung website

Pengunjung baru membuka bubble, mengisi nama, lalu memulai percakapan tanpa membuat akun baru. Kunjungan berikutnya dari browser yang sama otomatis memulihkan sesi menggunakan token tersimpan yang diverifikasi server, tanpa pengisian nama ulang. IP bersama tidak dipakai sebagai identitas pengunjung. Email bersifat opsional melalui tombol Email di chat. Pengunjung yang ingin mendapat pembaruan memasukkan email dan memverifikasi kode yang dikirim melalui SMTP. Validasi dilakukan di browser dan server. Pengunjung hanya dapat membaca dan mengirim pesan pada sesi chat miliknya sendiri. Email tersedia bagi admin layanan dan tidak disertakan ke konteks AI atau localStorage.

### Admin chat

Admin chat adalah akun autentikasi yang secara eksplisit diaktifkan pada daftar admin layanan. Akun pengguna NearSchool, NearRetail, atau aplikasi AI lain **tidak otomatis menjadi admin chat** meskipun berhasil login.

### Admin penanggung jawab

Admin penanggung jawab adalah admin yang memenangkan pengambilalihan untuk suatu conversation_id. Kepemilikan ini berlaku per percakapan, bukan mengunci seluruh dashboard.

| Tindakan | Pengunjung | Akun tanpa hak admin | Admin belum login | Admin login bukan pemilik chat | Admin login pemilik chat |
| --- | --- | --- | --- | --- | --- |
| Menggunakan bubble chat sendiri | Ya | Ya | Ya | Ya | Ya |
| Melihat lalu lintas seluruh chat | Tidak | Tidak | Tidak | Ya | Ya |
| Melihat riwayat chat layanan | Tidak | Tidak | Tidak | Ya, read-only | Ya |
| Mengambil chat AI atau antrean yang belum dimiliki | Tidak | Tidak | Tidak | Ya | Ya |
| Bergabung pada chat yang sedang dimiliki admin lain | Tidak | Tidak | Tidak | Tidak | Tidak |
| Membalas pelanggan pada chat yang dimiliki | Pesan sebagai pengunjung sendiri | Tidak | Tidak | Tidak | Ya |
| Melepas, mengembalikan ke AI, atau menutup chat yang dimiliki | Tidak | Tidak | Tidak | Tidak | Ya |

Tidak ada tombol Paksa Ambil Alih pada versi ini. Admin B baru dapat mengambil chat setelah Admin A melepaskannya atau sistem menyatakan kepemilikan A berakhir sesuai aturan pemulihan.

## 4 Bubble chat pada halaman awal

### Penempatan dan tampilan

- Bubble berada di kanan bawah halaman awal dan memakai identitas Neartech.
- Bubble tidak menutup tombol Kembali ke Atas yang sudah ada; posisi kedua kontrol diatur bertingkat.
- Panel desktop memiliki lebar sekitar 360–400 px dengan tinggi yang dibatasi viewport.
- Pada ponsel, panel menyesuaikan layar, safe area, dan keyboard virtual.
- Ukuran teks pesan dan deskripsi minimal 16 px; area sentuh kontrol minimal 44 px.
- Header membedakan Asisten AI, Menunggu Admin, Terhubung dengan nama admin, dan Percakapan Selesai.
- Tutup panel hanya menyembunyikan widget. Menutup panel tidak menghapus percakapan.

### Persyaratan fungsional

| ID | Persyaratan |
| --- | --- |
| W01 | Bubble tampil di halaman awal tanpa mengharuskan pengunjung login. |
| W02 | Pengunjung baru hanya diminta nama. Sesi tersimpan yang telah diverifikasi server otomatis melanjutkan chat tanpa meminta nama ulang. Input pesan, pilihan admin, dan tombol Email hanya tersedia setelah validasi server; form ini tidak membuat akun. |
| W03 | Pesan kosong ditolak. Batas awal teks 1.000 karakter, mengikuti endpoint chat yang sudah ada sampai diubah secara konsisten. |
| W04 | Pesan memiliki keadaan Mengirim, Terkirim, dan Gagal. Pesan gagal dapat dicoba ulang tanpa duplikasi. |
| W05 | Riwayat sesi yang masih berlaku dipulihkan ketika panel dibuka kembali atau halaman di-refresh. |
| W06 | Tombol Bicara dengan Admin tersedia saat AI menangani chat. Permintaan teks seperti tanya admin juga dikenali. |
| W07 | Unread hanya menghitung pesan baru dari AI atau admin untuk pengunjung tersebut. |
| W08 | Ketika admin mengambil alih, label dan balasan berubah dalam thread yang sama; pengguna tidak diminta mengulang pertanyaan. |
| W09 | Saat koneksi putus, draft tidak hilang. UI tidak menyatakan pesan terkirim sebelum server menyimpannya. |
| W10 | Setelah percakapan ditutup, riwayat tetap dapat dibaca dan tombol Mulai Chat Baru membuat thread baru. |
| W11 | Widget dapat dipakai dengan keyboard, mempunyai label kontrol, dan tidak mengambil fokus halaman ketika masih tertutup. |
| W12 | Setelah AI menolak topik di luar konteks, tampilkan menu rekomendasi layanan Neartech yang dapat dipilih untuk mengirim pertanyaan terkait. |

Bubble di halaman awal merupakan antarmuka pengunjung. Asisten internal pada dashboard NearRetail atau produk lain tidak digunakan sebagai chatbot publik ini.

## 5 Integrasi OpenRouter

Integrasi yang tersedia pada proyek digunakan kembali. Pengembangan tidak memerlukan perpindahan penyedia model atau penambahan API AI baru.

### Jalur jawaban

~~~mermaid
flowchart LR
    U[Bubble pengunjung] --> S[Server chat]
    S --> D[(Database pesan)]
    S --> O[OpenRouter yang sudah terpasang]
    O --> C[Pemeriksaan status dan versi kendali]
    C --> D
    D --> U
    A[Admin login dan berizin] --> S
~~~

| ID | Ketentuan OpenRouter |
| --- | --- |
| AI01 | Panggilan OpenRouter untuk widget publik berjalan melalui server atau Edge Function. |
| AI02 | Gunakan konfigurasi OPENROUTER_API_KEY dan model yang sudah digunakan layanan chat. Model mengikuti OPENROUTER_MODEL bila tersedia. |
| AI03 | Key tidak dikirim ke bundle frontend, localStorage, respons widget, atau log percakapan. Pola pemanggilan langsung dari helper development tidak digunakan pada bubble publik. |
| AI04 | Konteks AI memuat informasi publik Neartech, FAQ yang diterbitkan, dan riwayat thread yang relevan. Data internal produk atau toko tidak otomatis ikut dikirim. |
| AI05 | AI menjawab dalam bahasa Indonesia dan tidak membuat informasi harga, layanan, transaksi, atau janji tindak lanjut yang tidak tersedia pada konteks. |
| AI06 | Jika informasi tidak cukup, AI menjelaskan keterbatasannya dan menyediakan pilihan menghubungi admin. |
| AI07 | Kegagalan atau timeout OpenRouter tidak menghapus pesan pengguna; widget menampilkan keadaan gagal yang jelas dan menyediakan permintaan admin. |
| AI08 | Setelah takeover berhasil, tidak ada permintaan AI baru untuk thread tersebut dan hasil AI lama tidak boleh dipublikasikan. |
| AI09 | Panggilan yang diulang untuk pesan pemicu yang sama tidak boleh menghasilkan dua jawaban yang tersimpan. |
| AI10 | Selama menunggu model, widget menampilkan AI sedang menyiapkan jawaban. Pengunjung tetap dapat meminta admin untuk membatalkan jalur AI. |

Sumber integrasi yang sudah ada:

- supabase/functions/neartech-customer-chat/index.ts menggunakan OpenRouter untuk percakapan pelanggan.
- src/lib/customerChat.js menjadi penghubung frontend ke fungsi chat.
- src/lib/devAiProvider.js dan docs/AI_APPS_SETUP.md menunjukkan konfigurasi OpenRouter pada pengembangan lokal.

Key dan model yang sudah tersedia digunakan melalui konfigurasi server yang sesuai lingkungan. Nilai credential tidak dicantumkan dalam PRD atau disalin ke kode publik.

## 6 Login dan perlindungan dashboard admin

### Rute yang diusulkan

| Rute | Akses |
| --- | --- |
| / | Publik, memuat bubble chat |
| /admin/chat/login | Form login admin |
| /admin/chat | Dashboard lalu lintas dan inbox, wajib login admin |
| /admin/chat/history | Riwayat percakapan, wajib login admin |
| /admin/chat/conversations/:id | Detail thread, wajib login admin dan mengikuti izin kepemilikan |

Rute ini adalah rancangan yang perlu ditambahkan, bukan pernyataan bahwa halaman sudah tersedia.

### Alur login

1. Admin membuka /admin/chat.
2. Bila belum memiliki sesi valid, arahkan ke /admin/chat/login.
3. Admin masuk dengan autentikasi Supabase yang sudah ada.
4. Backend memeriksa apakah akun terdaftar sebagai admin chat aktif.
5. Akun berizin masuk ke dashboard. Akun non-admin menerima penolakan akses.
6. Ketika logout atau sesi berakhir, data dashboard dibersihkan dan subscription realtime admin dihentikan.

### Persyaratan akses

| ID | Persyaratan |
| --- | --- |
| L01 | Sebelum autentikasi dan izin selesai diperiksa, halaman tidak memuat daftar chat, isi pesan, jumlah antrean, atau data cache admin. |
| L02 | API list, thread, history, claim, reply, release, return_ai, close, dan heartbeat memeriksa sesi serta izin admin di server. |
| L03 | Pengunjung tidak dapat memperoleh lalu lintas chat dengan membuka URL admin atau memanggil API secara langsung. |
| L04 | Token tamu hanya berlaku untuk thread pengunjung sendiri dan tidak dapat digunakan sebagai token admin. |
| L05 | Login akun umum tanpa hak admin menghasilkan 403 untuk API administratif; tidak login atau sesi tidak valid menghasilkan 401. |
| L06 | Pendaftaran akun umum tidak memberikan hak admin. Penetapan admin dilakukan melalui proses pengelolaan akun yang berwenang. |
| L07 | Pencabutan hak admin menghentikan akses baca dan tulis serta pengiriman event realtime kepada akun tersebut. |
| L08 | Menyembunyikan menu atau menonaktifkan tombol bukan pengganti pemeriksaan akses di backend. |

Subscription realtime harus bersifat privat. Pencabutan akses mencakup API dan distribusi event; jangan menganggap perubahan izin database otomatis memutus seluruh koneksi lama tanpa mekanisme yang diuji.

## 7 Dashboard lalu lintas dan riwayat

Dashboard memakai tema biru putih, logo N terbaru, serta tipografi yang sama dengan website.

### Isi dashboard

| Area | Isi |
| --- | --- |
| Ringkasan | Chat Ditangani AI, Menunggu Admin, Ditangani Admin, dan Selesai |
| Filter | Status, admin penanggung jawab, tanggal, dan pencarian nama, email, atau isi pesan yang diizinkan |
| Daftar percakapan | Nama atau alias pengunjung, pesan terakhir, waktu, unread admin, status, dan nama admin pemilik |
| Thread | Seluruh pesan pengunjung, AI, admin, dan informasi perpindahan kendali |
| Kontrol tindakan | Ambil Alih, Balas, dan satu tombol Keluar untuk pemilik; Keluar mengembalikan percakapan ke AI |
| Riwayat | Arsip percakapan selesai, admin yang menangani, waktu mulai atau selesai, dan pencarian |

### Perilaku wajib

| ID | Persyaratan |
| --- | --- |
| D01 | Admin login melihat percakapan chatbot halaman awal dalam inbox yang sama, bukan hanya thread yang dibuat akun admin tersebut. |
| D02 | Riwayat disimpan di database dan tidak hilang ketika browser ditutup, aplikasi dibangun ulang, atau admin logout. |
| D03 | Pagination mendukung percakapan dan pesan lama; batas awal query tidak menjadi batas permanen riwayat. |
| D04 | Daftar dan thread diperbarui tanpa refresh penuh melalui realtime privat atau polling terotorisasi sebagai fallback. |
| D05 | Chat milik admin lain menampilkan Ditangani oleh nama admin, mode read-only, dan composer nonaktif. |
| D06 | Membuka thread dalam mode pemantauan tidak berarti bergabung, mengambil alih, atau mengubah penanggung jawab. |
| D07 | Admin hanya dapat mengirim setelah kepemilikan dikonfirmasi server. Balasan tanpa claim tidak otomatis mengambil alih chat. |
| D08 | Admin dapat menangani beberapa percakapan berbeda. Setiap percakapan tetap hanya mempunyai satu admin pemilik. |
| D09 | Angka ringkasan berasal dari data nyata dan tidak menampilkan statistik demo sebagai lalu lintas produksi. |
| D10 | Unread admin menggunakan read cursor per akun; admin lain membaca thread tidak menghapus unread akun yang berbeda. |

## 8 Pengambilalihan eksklusif

### Ketentuan inti

Satu conversation_id memiliki maksimal satu assigned_admin_id aktif. Claim dan pemeriksaan izin balasan dilakukan di database atau transaksi server yang setara.

Skenario Admin A dan Admin B:

1. Keduanya sudah login dan melihat chat yang sedang ditangani AI atau menunggu admin.
2. Admin A menekan Ambil Alih.
3. Server memeriksa sesi, hak admin, status thread, dan kondisi kepemilikan.
4. Jika berhasil, assigned_admin_id menjadi A dan status menjadi admin_active dalam satu transaksi.
5. AI berhenti dan widget menampilkan nama A.
6. Pada layar B, thread berubah menjadi read-only.
7. Jika B tetap mengirim claim atau reply melalui API, server menolak tanpa menyimpan balasan.
8. A tetap menjadi pemilik ketika pengunjung mengirim pesan berikutnya.

### Aturan penguncian

| ID | Aturan |
| --- | --- |
| X01 | Claim hanya berhasil untuk thread yang belum dimiliki admin aktif dan belum closed. |
| X02 | Dua claim bersamaan menghasilkan satu pemenang; pihak lain mendapat 409 beserta status terbaru. |
| X03 | Claim ulang oleh akun pemilik yang sama bersifat idempotent dan tidak membuat penjawab kedua. |
| X04 | Identitas admin berasal dari sesi terverifikasi; client tidak dapat mengaku sebagai assigned_admin_id lain. |
| X05 | Reply, release, return_ai, dan close memeriksa assigned_admin_id, claim_version, serta masa berlaku kepemilikan dalam transaksi yang sama dengan tindakan. |
| X06 | Admin yang bukan pemilik tidak dapat join, membalas, melepas, menutup, atau mengambil paksa chat yang masih dikunci. |
| X07 | Kontrol meninggalkan percakapan di UI cukup satu tombol Keluar. |
| X08 | Saat pemilik menekan Keluar, kepemilikan admin dikosongkan dan AI kembali aktif setelah perubahan tersimpan. |
| X09 | Pemilik dapat memilih Selesaikan; thread menjadi arsip read-only dan tidak menerima balasan baru. |
| X10 | Membuka beberapa tab dengan akun pemilik yang sama tidak membuat kepemilikan ganda; retry pengiriman tetap menggunakan ID pesan yang sama. |

### Putus koneksi dan logout

Putus koneksi singkat tidak langsung membuka chat kepada admin lain. Rancangan awal memakai lease kepemilikan selama 120 detik, diperbarui heartbeat setiap 30 detik selama sesi admin valid. Nilai ini dapat dikonfigurasi setelah uji browser.

- Ketika lease habis, server memindahkan thread ke waiting_admin, mengosongkan assigned_admin_id, dan menaikkan claim_version.
- AI tidak otomatis aktif pada pemulihan ini.
- Admin A yang kembali dengan versi lama tidak dapat membalas. A harus claim ulang.
- Jika B sudah lebih dahulu mengambil chat, A tetap ditolak.
- Logout pemilik mencoba melepas chat ke antrean sebelum mengakhiri sesi; lease menjadi mekanisme pemulihan bila proses tersebut terputus.
- Semua waktu kedaluwarsa ditentukan server, bukan jam browser.
- Heartbeat terlambat dari versi lama tidak boleh menghidupkan kembali kepemilikan yang sudah diberikan kepada admin lain.

Pembersihan lease kedaluwarsa dijalankan di server dan diperiksa kembali pada claim, reply, serta heartbeat. Pemulihan tidak bergantung pada tab admin lama yang masih terbuka.

Dengan aturan ini tidak ada dua admin yang sah untuk membalas pada saat yang sama, termasuk ketika jaringan putus atau tab lama aktif kembali.

## 9 Status dan pencegahan balasan AI terlambat

Gunakan status yang selaras dengan fondasi chat yang sudah ada.

| Status | Penjawab yang diperbolehkan | Kepemilikan |
| --- | --- | --- |
| ai | AI OpenRouter | assigned_admin_id kosong |
| waiting_admin | Belum ada penjawab manusia; menunggu claim | assigned_admin_id kosong |
| admin_active | Hanya admin pemilik dengan sesi dan lease valid | assigned_admin_id wajib terisi |
| closed | Tidak ada pengiriman baru | Kepemilikan aktif dikosongkan; histori admin tetap tercatat |

| Kejadian | Perubahan |
| --- | --- |
| Pengunjung mengirim pesan baru pada mode ai | Simpan pesan dan minta jawaban OpenRouter |
| Pengunjung meminta admin ketika status ai | waiting_admin dan batalkan publikasi jawaban AI lama |
| Pengunjung meminta admin lagi ketika waiting_admin atau admin_active | Kembalikan status saat ini; jangan menghapus atau mengganti admin pemilik |
| Admin claim dari ai atau waiting_admin | admin_active dan tulis pemilik secara atomik |
| Pengunjung membalas ketika admin_active | Status dan pemilik tetap, tidak kembali ke waiting_admin |
| Pemilik melepas atau lease kedaluwarsa | waiting_admin, hapus pemilik, naikkan versi |
| Pemilik mengembalikan ke AI | ai, hapus pemilik, naikkan versi |
| Pemilik menyelesaikan percakapan | closed, hapus pemilik aktif, simpan pelaku penyelesaian |
| Pengunjung memilih Mulai Chat Baru setelah closed | Buat conversation_id baru, arsip sebelumnya tetap tersedia sesuai sesi |

Setiap perubahan kendali menaikkan control_version. Permintaan OpenRouter menyimpan versi ketika dimulai. Jawaban hanya boleh ditulis jika status masih ai, versi masih sama, dan hasil untuk pesan pemicu belum pernah ditulis.

Pemeriksaan dan penulisan jawaban harus atomik. Jika admin sudah claim, hasil yang datang dari OpenRouter dibuang dari jalur publik meskipun permintaannya belum sempat dibatalkan pada penyedia.

## 10 Data dan kontrak backend

### Data minimal

| Data | Field penting |
| --- | --- |
| Admin chat | user_id yang merujuk akun autentikasi, nama tampilan, is_active |
| Sesi admin | session_id autentikasi, admin_id, waktu mulai, revoked_at; sesi yang sudah dinyatakan logout oleh server ditolak pada operasi admin |
| Percakapan | id, scope layanan Neartech, guest_token_hash, guest_name, guest_email, guest_identified_at, status, assigned_admin_id, claim_version, control_version, lease_expires_at, last_message_at, created_at, closed_at, closed_by |
| Pesan | id, conversation_id, sender_type, sender_admin_id bila admin, content, client_message_id, urutan server, created_at |
| Read cursor | conversation_id, admin_id atau visitor_session_id, urutan terakhir yang dibaca |
| Event | conversation_id, actor, action, versi, dan waktu server untuk claim, release, return_ai, expiry, serta close |

Pemilik data layanan Neartech dipisahkan dari assigned_admin_id. Mengambil alih percakapan tidak mengubah scope FAQ atau menjadikan chat tersebut data pribadi akun admin yang mengklaim.

Identitas sesi tamu disimpan sebagai hash di server. Browser tidak diberi akses ke daftar percakapan pengguna lain. Salinan percakapan di browser bukan sumber utama riwayat layanan.

### Operasi yang diperlukan

| Operasi | Pemanggil | Validasi penting |
| --- | --- | --- |
| start | Pengunjung | Nama wajib valid, email tidak wajib; scope layanan ditentukan server; buat sesi tamu terbatas |
| identify | Pengunjung | Token thread sendiri dan identitas valid; lengkapi sesi lama tanpa menghapus riwayat atau mengubah pemilik |
| email_connect | Pengunjung | Token thread sendiri, email valid, pembatasan permintaan; kirim kode verifikasi melalui SMTP |
| email_verify | Pengunjung | Kode enam angka berlaku 10 menit, maksimal lima percobaan; aktifkan pembaruan setelah verifikasi |
| email_disconnect | Pengunjung | Hentikan pembaruan dan batalkan email yang belum terkirim |
| email_tick | Worker internal | Secret server tersendiri; proses antrean notifikasi, tanpa membuka isi chat ke pemanggil |
| email_check | Pemeriksaan internal | Secret worker; verifikasi TLS dan autentikasi SMTP tanpa mengirim email |
| ai_check | Pemeriksaan internal | Secret worker; pertanyaan sintetis tetap untuk memeriksa jalur OpenRouter, tanpa membuat thread |
| send | Pengunjung | Token tamu, thread sendiri, panjang pesan, dan deduplikasi |
| poll atau subscribe | Pengunjung | Hanya pesan dan status thread sesi tersebut |
| request_admin | Pengunjung | Thread sendiri; pindahkan ai ke antrean, tetapi pertahankan status dan pemilik ketika sudah menunggu atau ditangani admin |
| list dan history | Admin login | Sesi dan keanggotaan admin aktif |
| thread | Admin login | Izin baca layanan chat |
| claim | Admin login | Transaksi kepemilikan eksklusif |
| heartbeat | Admin pemilik | Sesi valid, claim_version sama, dan belum kedaluwarsa |
| reply | Admin pemilik | Izin aktif, claim_version sama, dan lease valid saat commit |
| release dan return_ai | Admin pemilik | Kepemilikan dan perubahan kendali atomik |
| close | Admin pemilik | Kepemilikan, arsip, dan pencatatan penyelesaian |

HTTP 401 menandakan sesi admin tidak valid; 403 menandakan akun tidak berhak menjadi admin; 409 menandakan konflik kepemilikan atau versi; 429 menandakan pembatasan pengiriman.

Aturan kepemilikan berlaku pada API langsung, query database yang diizinkan, dan perubahan status. Endpoint reply lama tidak boleh tetap mengizinkan admin non-pemilik mengirim pesan.

## 11 Pemanfaatan kode yang sudah ada

| Sumber | Penggunaan |
| --- | --- |
| src/pages/Landing/BlueLanding.jsx | Menempatkan bubble pada halaman awal dan mengatur posisi dengan tombol Kembali ke Atas |
| src/lib/customerChat.js | Memakai kembali pemanggilan fungsi chat, ditambah operasi admin eksklusif |
| src/pages/ai/CustomerChatPage.jsx | Referensi sesi dan rendering pesan; bagian chat dipisah menjadi panel bubble |
| supabase/functions/neartech-customer-chat/index.ts | Memakai OpenRouter dan penyimpanan pesan yang sudah tersedia; menambah otorisasi admin dan claim atomik |
| supabase/migrations/20261009020000_neartech_ai_customer_chat.sql | Dasar tabel pesan dan percakapan; menambah penanggung jawab, versi, lease, read cursor, dan daftar admin |
| src/lib/supabaseClient.js | Menggunakan autentikasi serta koneksi backend yang sudah terpasang |
| src/components/LandingLogo.jsx | Menggunakan logo Neartech yang terbaru |
| src/App.jsx | Menambah rute login dan dashboard admin yang diproteksi |

Perubahan perilaku yang diperlukan pada backend lama:

1. Pisahkan pemilik data layanan dari akun admin yang sedang login agar semua admin berizin dapat memantau lalu lintas Neartech.
2. Tambahkan claim eksplisit; mengirim reply tidak otomatis mengambil kepemilikan.
3. Jangan mengubah admin_active menjadi waiting_admin hanya karena pelanggan mengirim pesan.
4. Tambahkan validasi penanggung jawab pada reply, set_ai, dan close.
5. Periksa versi kendali ketika memublikasikan hasil OpenRouter.
6. Terapkan hak admin selain sekadar keberhasilan login Supabase.
7. Jadikan query riwayat mendukung pagination dan pemulihan pesan lama.

## 12 Skenario penerimaan

| ID | Skenario | Hasil wajib |
| --- | --- | --- |
| T01 | Pengunjung membuka halaman awal | Bubble tersedia tanpa login pengunjung |
| T02 | Pengunjung mengirim pertanyaan | Jawaban memakai OpenRouter yang sudah dikonfigurasi dan pesan tersimpan |
| T03 | Pengunjung refresh halaman | Riwayat sesi yang valid tetap tersedia |
| T04 | Pengunjung membuka URL dashboard atau API list | Tidak mendapat lalu lintas chat dan diarahkan login pada UI |
| T05 | Akun umum berhasil login tanpa hak admin chat | API dan dashboard menolak akses admin |
| T06 | Admin berizin login | Dapat melihat daftar chat aktif dan riwayat layanan |
| T07 | Admin A dan B claim bersamaan | Hanya satu yang berhasil; lainnya mendapat konflik |
| T08 | Admin A sudah mengambil alih | B hanya dapat memantau dan tidak dapat join atau membalas |
| T09 | B memanggil API reply, release, return_ai, atau close untuk chat A | Seluruh operasi ditolak tanpa perubahan data |
| T10 | OpenRouter selesai setelah A mengambil alih | Jawaban AI tidak muncul pada percakapan |
| T11 | Pengunjung membalas A | Pemilik tetap A dan status tetap admin_active |
| T12 | A melepas chat ke antrean | B dapat mengambil setelah pelepasan tersimpan; AI belum aktif |
| T13 | A mengembalikan ke AI | Kepemilikan kosong dan AI boleh menjawab pesan berikutnya |
| T14 | A menutup percakapan | Thread menjadi riwayat read-only; pengunjung dapat memulai chat baru |
| T15 | A logout atau sesi berakhir | A tidak lagi membaca lalu lintas atau membalas; kepemilikan dipulihkan sesuai aturan pelepasan dan lease |
| T16 | Lease A habis, B claim, lalu tab lama A mengirim pesan atau heartbeat | Permintaan A ditolak dan pemilik tetap B |
| T17 | Pengiriman dicoba ulang setelah gangguan jaringan | Pesan dan jawaban tidak tersimpan ganda |
| T18 | Admin membuka thread yang sudah dimiliki admin lain | Pemantauan tidak mengubah pemilik atau mengaktifkan composer |
| T19 | Widget digunakan pada ponsel dengan keyboard aktif | Input dan tombol kirim tetap dapat dipakai; pesan minimal 16 px |
| T20 | Hak admin dicabut saat dashboard terbuka | Data baru tidak lagi dikirim dan tindakan baca atau tulis ditolak |
| T21 | Pengunjung kembali mengetik tanya admin ketika A sedang menangani | Penanggung jawab tetap A dan B tetap tidak dapat join atau membalas |

Kegagalan T04, T05, T07, T08, T09, T10, T16, atau T20 menghalangi rilis karena melanggar akses admin atau eksklusivitas percakapan.

## 13 Urutan pengembangan

1. **Fondasi admin dan data:** daftar admin, pemeriksaan izin, migration field kepemilikan, serta operasi claim atomik.
2. **Bubble pengunjung:** panel pada halaman awal, sesi tamu, penyimpanan pesan, dan integrasi OpenRouter yang sudah ada.
3. **Dashboard admin:** login, lalu lintas chat, thread, arsip, dan mode read-only untuk chat milik admin lain.
4. **Kendali percakapan:** takeover, penghentian AI, balasan pemilik, release, return_ai, close, heartbeat, dan pemulihan koneksi.
5. **Verifikasi:** jalankan T01–T21 dengan dua akun admin terpisah dan satu sesi pengunjung, termasuk percobaan API langsung dan permintaan AI yang terlambat.

Hasil akhir yang dituju adalah satu bubble chatbot di homepage Neartech dan satu dashboard admin yang terlindungi login. Pengunjung dilayani AI melalui OpenRouter, sementara percakapan yang diambil alih selalu mempunyai satu admin penjawab yang sah.
