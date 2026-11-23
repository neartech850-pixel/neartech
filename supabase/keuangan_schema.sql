-- ==========================================
-- SKEMA KEUANGAN NEARSCHOOL
-- Eksekusi di SQL Editor Supabase Anda.
-- ==========================================

-- 1. Buat Tabel Transaksi Keuangan
CREATE TABLE IF NOT EXISTS school_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trx_code VARCHAR(50) NOT NULL UNIQUE,
    student_name VARCHAR(150), -- Bisa di-link ke students(id) nanti jika dibutuhkan
    type VARCHAR(20) CHECK (type IN ('Pemasukan', 'Pengeluaran')),
    category VARCHAR(100) NOT NULL, -- e.g. 'SPP Bulan Agustus', 'Uang Gedung', 'Beli Kertas HVS'
    amount NUMERIC NOT NULL DEFAULT 0,
    status VARCHAR(50) DEFAULT 'Lunas',
    transaction_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Aktifkan Row Level Security (RLS)
ALTER TABLE school_transactions ENABLE ROW LEVEL SECURITY;

-- 3. Hapus policy lama jika ada (mencegah bentrok)
DROP POLICY IF EXISTS "Allow All on Transactions" ON school_transactions;

-- 4. Buat policy akses terbuka (Khusus Development)
CREATE POLICY "Allow All on Transactions" ON school_transactions 
FOR ALL USING (true) WITH CHECK (true);

-- ==========================================
-- DATA DUMMY AWAL AGAR DASHBOARD LANGSUNG BERISI
-- ==========================================
INSERT INTO school_transactions (trx_code, student_name, type, category, amount, status, transaction_date) VALUES
('TRX-001', 'Andi Saputra', 'Pemasukan', 'SPP Bulan Agustus', 500000, 'Lunas', CURRENT_DATE - INTERVAL '1 day'),
('TRX-002', 'Siti Sarah', 'Pemasukan', 'Uang Gedung', 2000000, 'Cicilan 1', CURRENT_DATE - INTERVAL '2 days'),
('TRX-003', 'Budi Doremi', 'Pemasukan', 'SPP Bulan Agustus', 500000, 'Lunas', CURRENT_DATE - INTERVAL '3 days'),
('TRX-004', NULL, 'Pengeluaran', 'Beli Kertas HVS & Tinta', 250000, 'Lunas', CURRENT_DATE - INTERVAL '1 day'),
('TRX-005', NULL, 'Pengeluaran', 'Bayar Listrik Sekolah', 1500000, 'Lunas', CURRENT_DATE - INTERVAL '4 days');
