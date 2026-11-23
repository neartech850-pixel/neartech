-- Menambahkan kolom untuk pengurus kelas di tabel classes
ALTER TABLE public.classes
ADD COLUMN IF NOT EXISTS ketua_kelas TEXT,
ADD COLUMN IF NOT EXISTS wakil_ketua TEXT,
ADD COLUMN IF NOT EXISTS sekretaris TEXT,
ADD COLUMN IF NOT EXISTS bendahara TEXT;

-- Memindahkan data dari kolom 'name' (yang sebelumnya dipakai untuk ketua kelas) ke 'ketua_kelas'
UPDATE public.classes
SET ketua_kelas = name
WHERE name IS NOT NULL AND name != '';
