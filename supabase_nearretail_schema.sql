-- ==========================================
-- SKEMA DATABASE NEARRETAIL SUITE (SUPABASE)
-- Eksekusi seluruh kode ini di SQL Editor Supabase Anda.
-- ==========================================

-- 1. BUAT TIPE ENUM
DO $$ BEGIN
    CREATE TYPE nret_payment_method AS ENUM ('Tunai', 'Kartu Debit', 'QRIS');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE nret_inventory_change_type AS ENUM ('Inbound (Masuk)', 'Outbound (Keluar/Terjual)', 'Opname (Penyesuaian)');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE nret_transaction_status AS ENUM ('Menunggu Pembayaran', 'Lunas', 'Dibatalkan');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE nret_user_role AS ENUM ('Admin', 'Kasir', 'Gudang');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. BUAT TABEL-TABEL UTAMA

-- Tabel Pengguna / Pegawai (Users)
CREATE TABLE IF NOT EXISTS nret_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role nret_user_role DEFAULT 'Kasir',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabel Master Produk
CREATE TABLE IF NOT EXISTS nret_products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sku VARCHAR(100) UNIQUE NOT NULL, -- Barcode produk
    name VARCHAR(255) NOT NULL,
    category VARCHAR(100) DEFAULT 'Umum',
    purchase_price DECIMAL(12, 2) DEFAULT 0, -- Harga beli dari supplier
    selling_price DECIMAL(12, 2) NOT NULL, -- Harga jual ke pelanggan
    current_stock INT DEFAULT 0,
    min_stock_alert INT DEFAULT 5, -- Batas stok untuk peringatan stok tipis
    unit VARCHAR(50) DEFAULT 'pcs',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabel Pelanggan (Members)
CREATE TABLE IF NOT EXISTS nret_customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    member_code VARCHAR(100) UNIQUE NOT NULL, -- Contoh: MEM-001
    full_name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(50),
    email VARCHAR(255),
    loyalty_points INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabel Promo & Diskon
CREATE TABLE IF NOT EXISTS nret_promos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    promo_code VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    discount_type VARCHAR(20) DEFAULT 'PERCENTAGE', -- 'PERCENTAGE' atau 'NOMINAL'
    discount_value DECIMAL(12, 2) DEFAULT 0,
    start_date TIMESTAMP WITH TIME ZONE,
    end_date TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabel Transaksi Penjualan (Header)
CREATE TABLE IF NOT EXISTS nret_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    receipt_number VARCHAR(100) UNIQUE NOT NULL, -- Contoh: TRX-20260818-001
    cashier_id UUID REFERENCES nret_users(id) ON DELETE SET NULL, -- Relasi ke pegawai (kasir)
    cashier_name VARCHAR(255) NOT NULL,
    customer_id UUID REFERENCES nret_customers(id) ON DELETE SET NULL, -- Relasi ke pelanggan
    payment_method nret_payment_method,
    total_amount DECIMAL(12, 2) DEFAULT 0,
    amount_paid DECIMAL(12, 2) DEFAULT 0,
    change_amount DECIMAL(12, 2) DEFAULT 0,
    discount_amount DECIMAL(12, 2) DEFAULT 0, -- Total potongan diskon
    promo_id UUID REFERENCES nret_promos(id) ON DELETE SET NULL, -- Relasi ke tabel promo
    promo_code VARCHAR(100), -- Kode promo yang digunakan (jika ada)
    status nret_transaction_status DEFAULT 'Lunas',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabel Detail Barang di setiap Transaksi
CREATE TABLE IF NOT EXISTS nret_transaction_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id UUID REFERENCES nret_transactions(id) ON DELETE CASCADE,
    product_id UUID REFERENCES nret_products(id) ON DELETE SET NULL,
    product_sku VARCHAR(100),
    product_name VARCHAR(255),
    quantity INT NOT NULL,
    price_at_time DECIMAL(12, 2) NOT NULL, -- Harga saat barang dijual (mencegah error jika harga berubah di masa depan)
    subtotal DECIMAL(12, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabel Riwayat Keluar-Masuk Barang (Inventory Logs)
CREATE TABLE IF NOT EXISTS nret_inventory_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID REFERENCES nret_products(id) ON DELETE CASCADE,
    change_type nret_inventory_change_type NOT NULL,
    quantity_changed INT NOT NULL, -- Positif jika masuk, negatif jika keluar
    previous_stock INT NOT NULL,
    new_stock INT NOT NULL,
    notes TEXT,
    staff_id UUID REFERENCES nret_users(id) ON DELETE SET NULL, -- Relasi ke pegawai (gudang)
    staff_name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. PERBAIKAN RLS (Row Level Security)
-- Agar aplikasi React bisa menambah, mengubah, dan membaca data secara langsung
-- kita berikan Policy yang mengizinkan semua operasi.

-- Aktifkan RLS
ALTER TABLE nret_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE nret_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE nret_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE nret_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE nret_transaction_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE nret_inventory_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE nret_promos ENABLE ROW LEVEL SECURITY;

-- Hapus policy lama jika ada (mencegah error saat run ulang)
DROP POLICY IF EXISTS "Allow All" ON nret_users;
DROP POLICY IF EXISTS "Allow All" ON nret_products;
DROP POLICY IF EXISTS "Allow All" ON nret_customers;
DROP POLICY IF EXISTS "Allow All" ON nret_transactions;
DROP POLICY IF EXISTS "Allow All" ON nret_transaction_items;
DROP POLICY IF EXISTS "Allow All" ON nret_inventory_logs;
DROP POLICY IF EXISTS "Allow All" ON nret_promos;

-- Buat policy baru yang mengizinkan semuanya (Insert/Update/Delete/Select)
CREATE POLICY "Allow All" ON nret_users FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All" ON nret_products FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All" ON nret_customers FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All" ON nret_transactions FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All" ON nret_transaction_items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All" ON nret_inventory_logs FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All" ON nret_promos FOR ALL USING (true) WITH CHECK (true);

-- SELESAI.
