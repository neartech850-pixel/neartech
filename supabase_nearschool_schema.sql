-- ==========================================
-- SKEMA LENGKAP NEARSCHOOL & CBT (MIGRASI PENUH)
-- Eksekusi seluruh kode ini di SQL Editor Supabase Anda.
-- ==========================================

-- 1. BUAT TIPE ENUM
DO $$ BEGIN
    CREATE TYPE cbt_exam_status AS ENUM ('Aktif', 'Draft', 'Selesai');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE cbt_session_status AS ENUM ('Menunggu', 'Sedang Berlangsung', 'Selesai');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE cbt_participant_status AS ENUM ('Menunggu', 'Mengerjakan', 'Selesai');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. BUAT TABEL-TABEL UTAMA NEARSCHOOL

-- Tabel Data Siswa (untuk Login Siswa)
CREATE TABLE IF NOT EXISTS students (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nis VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    grade VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabel Bank Soal / Paket Ujian (CBT)
CREATE TABLE IF NOT EXISTS cbt_exams (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    code VARCHAR(50) NOT NULL UNIQUE,
    subject VARCHAR(255) NOT NULL,
    grade VARCHAR(50),
    type VARCHAR(50) DEFAULT 'Pilihan Ganda',
    question_count INT DEFAULT 0,
    status cbt_exam_status DEFAULT 'Aktif',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabel Detail Soal Ujian (CBT)
CREATE TABLE IF NOT EXISTS cbt_questions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_id UUID REFERENCES cbt_exams(id) ON DELETE CASCADE,
    question_number INT NOT NULL,
    question_text TEXT NOT NULL,
    options JSONB, -- Simpan array of object [{key: 'A', text: '...'}, ...]
    correct_answer VARCHAR(10) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabel Sesi Ujian Berlangsung
CREATE TABLE IF NOT EXISTS cbt_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    exam_id UUID REFERENCES cbt_exams(id) ON DELETE CASCADE,
    token VARCHAR(10) NOT NULL UNIQUE,
    status cbt_session_status DEFAULT 'Sedang Berlangsung',
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ended_at TIMESTAMP WITH TIME ZONE
);

-- Tabel Peserta Ujian / Siswa yang Mengerjakan
CREATE TABLE IF NOT EXISTS cbt_participants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    session_id UUID REFERENCES cbt_sessions(id) ON DELETE CASCADE,
    student_name VARCHAR(255) NOT NULL,
    status cbt_participant_status DEFAULT 'Mengerjakan',
    progress_percentage INT DEFAULT 0,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    finished_at TIMESTAMP WITH TIME ZONE
);

-- Tabel Jawaban Siswa per Soal (Auto Save)
CREATE TABLE IF NOT EXISTS cbt_answers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    participant_id UUID REFERENCES cbt_participants(id) ON DELETE CASCADE,
    question_id UUID REFERENCES cbt_questions(id) ON DELETE CASCADE,
    selected_answer VARCHAR(10),
    is_correct BOOLEAN DEFAULT false,
    answered_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(participant_id, question_id) -- Supaya upsert berfungsi dengan baik
);

-- 3. PERBAIKAN RLS (Row Level Security)
-- Agar aplikasi React bisa menambah, mengubah, dan membaca data secara langsung di fase development.
-- (Untuk production, batasi policy sesuai kebutuhan autentikasi).

-- Aktifkan RLS
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE cbt_exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE cbt_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE cbt_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE cbt_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE cbt_answers ENABLE ROW LEVEL SECURITY;

-- Hapus policy lama jika ada (mencegah error saat run ulang)
DROP POLICY IF EXISTS "Allow All" ON students;
DROP POLICY IF EXISTS "Allow All" ON cbt_exams;
DROP POLICY IF EXISTS "Allow All" ON cbt_questions;
DROP POLICY IF EXISTS "Allow All" ON cbt_sessions;
DROP POLICY IF EXISTS "Allow All" ON cbt_participants;
DROP POLICY IF EXISTS "Allow All" ON cbt_answers;

-- Buat policy baru yang mengizinkan semuanya (Public Access untuk Development)
CREATE POLICY "Allow All" ON students FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All" ON cbt_exams FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All" ON cbt_questions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All" ON cbt_sessions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All" ON cbt_participants FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All" ON cbt_answers FOR ALL USING (true) WITH CHECK (true);

-- SELESAI.
