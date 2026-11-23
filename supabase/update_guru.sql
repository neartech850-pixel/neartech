-- ==========================================
-- UPDATE TABEL GURU (TEACHERS)
-- Eksekusi kode ini di SQL Editor Supabase Anda
-- ==========================================

-- 1. Tambahkan kolom unique_code dan password ke tabel teachers yang sudah ada
ALTER TABLE teachers 
ADD COLUMN IF NOT EXISTS unique_code VARCHAR(50) UNIQUE,
ADD COLUMN IF NOT EXISTS password VARCHAR(255);

-- 2. (Opsional) Refresh schema cache agar Supabase API langsung mendeteksinya
NOTIFY pgrst, 'reload schema';
