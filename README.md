# NearTech Company Profile & Interactive Landing Page (React.js + Supabase + Vercel)

Aplikasi Web Landing Page & Company Profile resmi **NearTech (PT Solusi Dekat Teknologi)** yang dibangun 100% persis sesuai desain brosur/company profile asli dengan dua mode tampilan:
1. **Mode Landing Page**: Tampilan web modern, dinamis, responsif, dan interaktif untuk calon klien & konversi lead.
2. **Mode Booklet (100% Sama Persis)**: Grid 2 kolom x 4 baris yang menyusun ke-8 kartu persis sesuai dokumen referensi aslinya lengkap dengan tombol ekspor / cetak PDF.

---

## 🚀 Fitur Utama

- **100% Exact Reference Reproduction**:
  - **Cover**: Background gedung kantor modern, branding neon bercahaya, judul *"COMPANY PROFILE - Solusi Digital Terpadu untuk Masa Depan Institusi Anda"*, alamat web `www.neartech.id`.
  - **01 TENTANG KAMI**: Narasi visi perusahaan, 3 pilar (*Inovasi Berkelanjutan*, *Fokus Pengguna*, *Kualitas Teruji*), foto tim kolaborasi, dan quote khas.
  - **02 SOLUSI KAMI**: 4 kartu suite (*NearSchool*, *NearClinic*, *NearResto*, *NearRetail*) + 6 layanan digital (*Web Development*, *Mobile Apps*, *SaaS Solutions*, *UI/UX Design*, *Cloud Infrastructure*, *Maintenance & Support*).
  - **03 NEARSCHOOL SUITE**: 5 keunggulan dengan ikon centang, mockup laptop + smartphone interaktif, dan 8 badge modul (*Sistem Akademik*, *Manajemen Guru*, *Portal Siswa*, *Presensi Digital*, *Pembayaran SPP*, *E-Learning*, *CBT Online*, *Laporan Otomatis*).
  - **04 TAMPILAN DASHBOARD NEARSCHOOL SUITE**: Mockup antarmuka dashboard admin lengkap dengan sidebar navigasi, 4 kartu KPI (*Total Siswa 1.240*, *Guru & Staf 86*, *Tingkat Kehadiran 98.4%*, *SPP Terbayar 94%*), grafik performa dinamis, progres pembayaran, dan 4 pilar solusi.
  - **05 PROSES KERJA KAMI**: 5 tahapan berurutan terhubung garis continuous (*01 Konsultasi & Analisis*, *02 Perencanaan & Desain*, *03 Pengembangan Sistem*, *04 Uji Coba & Pelatihan*, *05 Peluncuran & Pendampingan*).
  - **06 KLIEN KAMI**: 6 emblem/stempel instansi resmi (*SMA Negeri 1*, *SMK Unggulan*, *Klinik Sehat Utama*, *Resto Rasa Nusantara*, *Retail Mart Sukses*, *+15 Klien Lainnya*) + Testimoni terpercaya dari **Drs. Budi Santoso** (Kepala Sekolah SMA).
  - **07 MENGAPA MEMILIH NEARTECH? & HUBUNGI KAMI**: 5 kartu keunggulan (*Teknologi Terkini*, *Dukungan 24/7*, *Keamanan Data*, *Kustomisasi Fleksibel*, *Harga Kompetitif*) + Banner gelap premium kontak langsung (*WhatsApp*, *Telepon*, *Email*, *Alamat*, *Website*).

- **Modal & Formulir Konsultasi Interaktif**:
  - Formulir pendaftaran calon klien/sekolah terintegrasi ke Supabase Database.
  - Fallback otomatis ke penyimpanan lokal jika Supabase belum dikonfigurasi.
  - Efek animasi konfeti dan tombol langsung Chat WhatsApp.

---

## 🛠️ Stack Teknologi

- **Frontend**: React 19, Vite, Vanilla CSS Design System (Plus Jakarta Sans & Outfit)
- **Icons**: Lucide React
- **Database**: Supabase (`@supabase/supabase-js`)
- **Hosting & Deployment**: Vercel Ready (`vercel.json` included)

---

## ⚡ Panduan Menjalankan Secara Lokal

1. **Buka terminal di direktori proyek**:
   ```bash
   cd c:\neartech
   ```

2. **Jalankan Development Server**:
   ```bash
   npm run dev
   ```
   Buka browser di: [http://localhost:5173](http://localhost:5173)

3. **Build untuk Produksi**:
   ```bash
   npm run build
   ```

---

## 🗄️ Integrasi Supabase (Opsional)

Jika ingin data formulir konsultasi otomatis masuk ke database Supabase:

1. Buat project baru di [Supabase](https://supabase.com/).
2. Buat tabel `leads` dengan mengeksekusi SQL berikut di Supabase SQL Editor:
   ```sql
   create table public.leads (
     id uuid default gen_random_uuid() primary key,
     name text not null,
     institution text not null,
     phone text not null,
     email text,
     solution text default 'NearSchool Suite',
     message text,
     created_at timestamp with time zone default timezone('utc'::text, now()) not null
   );

   -- Aktifkan Row Level Security (RLS) & Beri Akses Insert Publik
   alter table public.leads enable row level security;
   create policy "Allow public insert" on public.leads for insert with check (true);
   create policy "Allow auth read" on public.leads for select using (true);
   ```
3. Salin file `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
4. Isi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` sesuai project Supabase Anda.

---

## ☁️ Panduan Deploy ke Vercel

### Opsi 1: Menggunakan Vercel CLI (Cepat)
1. Install Vercel CLI jika belum ada:
   ```bash
   npm install -g vercel
   ```
2. Jalankan perintah deploy:
   ```bash
   vercel
   ```
3. Untuk deployment produksi:
   ```bash
   vercel --prod
   ```

### Opsi 2: Menggunakan Git / GitHub ke Vercel Dashboard
1. Buat repository di GitHub dan push folder `c:\neartech`.
2. Buka dashboard [Vercel](https://vercel.com/) -> **Add New Project** -> Pilih repo Anda.
3. Vercel akan otomatis mendeteksi konfigurasi Vite (`vercel.json`).
4. (Opsional) Tambahkan Environment Variables `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` pada menu *Settings > Environment Variables* di Vercel.
5. Klik **Deploy**!
