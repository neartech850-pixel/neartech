-- Additive catalog for the four AI products shown on the NearTech landing page.
-- This migration creates and seeds only public.neartech_ai_products.
begin;

create table if not exists public.neartech_ai_products (
  slug text primary key,
  name text not null,
  tagline text not null,
  card_description text not null,
  description text not null,
  target text not null,
  example text not null,
  route_path text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.neartech_ai_products enable row level security;
grant select on public.neartech_ai_products to anon, authenticated;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'neartech_ai_products'
      and policyname = 'Public can read active NearTech AI products'
  ) then
    create policy "Public can read active NearTech AI products"
      on public.neartech_ai_products
      for select
      to anon, authenticated
      using (is_active = true);
  end if;
end
$$;

insert into public.neartech_ai_products
  (slug, name, tagline, card_description, description, target, example, route_path, sort_order, is_active, updated_at)
values
  ('customer-service', 'AI Customer Service', 'Asisten AI untuk Layanan Pelanggan',
   'Jawab pertanyaan pelanggan secara otomatis 24/7.',
   'Menjawab pertanyaan pelanggan berdasarkan informasi bisnis seperti jam operasional, produk, harga, lokasi, kebijakan, dan reservasi. Pertanyaan yang perlu penanganan manusia dapat diteruskan kepada staf.',
   'F&B, sekolah, klinik, properti, travel, e-commerce, dan tim layanan pelanggan.',
   'Pelanggan menanyakan jam buka restoran dan meminta reservasi untuk enam orang. AI menjawab jam operasional lalu membantu mengumpulkan detail reservasi untuk staf.',
   '/ai/customer-service', 1, true, now()),
  ('sales-assistant', 'AI Sales Assistant', 'Asisten AI untuk Mendukung Penjualan',
   'Kualifikasi lead, follow-up, dan kelola CRM.',
   'Membantu tim sales membaca informasi calon pelanggan, mengelompokkan tingkat ketertarikan, merangkum kebutuhan, menyiapkan pesan tindak lanjut, dan mencatat aktivitas ke CRM.',
   'Tim sales, pemasaran, dan pemilik bisnis.',
   'AI merangkum kebutuhan restoran yang mencari website dan POS, menandai prospek berdasarkan kesiapan, lalu menyusun draf follow-up untuk ditinjau tim sales.',
   '/ai/sales-assistant', 2, true, now()),
  ('internal-assistant', 'AI Internal Assistant', 'Asisten AI untuk Produktivitas Tim',
   'Akses informasi perusahaan dengan mudah.',
   'Menjadikan SOP, katalog, daftar harga, panduan kerja, kebijakan HR, dan dokumen perusahaan sebagai sumber pengetahuan yang dapat ditanyakan karyawan.',
   'Karyawan, HR, dan tim operasional perusahaan.',
   'Karyawan bertanya tentang prosedur refund. AI mencari jawaban dari SOP internal yang diizinkan dan menunjukkan informasi rujukannya.',
   '/ai/internal-assistant', 3, true, now()),
  ('data-analyst', 'AI Data Analyst', 'Analitik Bisnis dengan Bantuan AI',
   'Dapatkan insight dan rekomendasi dari data bisnis Anda.',
   'Membantu pemilik dan tim memahami perubahan kinerja, membandingkan periode, menemukan pola, dan merangkum hal yang perlu ditinjau. Keputusan tetap berada di tangan manusia.',
   'Pemilik bisnis, manajemen, dan tim operasional.',
   'Saat penjualan turun, AI membandingkan periode dan menunjukkan waktu atau produk yang paling berpengaruh, lalu memberi beberapa hal yang dapat dipertimbangkan.',
   '/ai/data-analyst', 4, true, now())
on conflict (slug) do update set
  name = excluded.name,
  tagline = excluded.tagline,
  card_description = excluded.card_description,
  description = excluded.description,
  target = excluded.target,
  example = excluded.example,
  route_path = excluded.route_path,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active,
  updated_at = now();

commit;
