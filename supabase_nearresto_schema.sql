-- ==========================================
-- SKEMA LENGKAP NEARRESTO (MIGRASI PENUH)
-- Eksekusi seluruh kode ini di SQL Editor Supabase Anda.
-- ==========================================

-- 1. BUAT TIPE ENUM
DO $$ BEGIN
    CREATE TYPE nr_role AS ENUM ('Admin', 'Kasir', 'Koki', 'Pelayan');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE nr_table_status AS ENUM ('Tersedia', 'Terisi', 'Dipesan');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE nr_menu_category AS ENUM ('Makanan', 'Minuman', 'Snack', 'Dessert');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE nr_order_status AS ENUM ('Menunggu', 'Diproses Dapur', 'Siap', 'Selesai', 'Lunas');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE nr_item_status AS ENUM ('Antre', 'Sedang Dimasak', 'Siap', 'Disajikan');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    CREATE TYPE nr_payment_method AS ENUM ('Tunai', 'Kartu Debit', 'QRIS');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. BUAT TABEL-TABEL UTAMA
CREATE TABLE IF NOT EXISTS nr_tables (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    table_number VARCHAR(50) NOT NULL UNIQUE,
    capacity INT DEFAULT 4,
    status nr_table_status DEFAULT 'Tersedia',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS nr_menus (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    category nr_menu_category DEFAULT 'Makanan',
    price DECIMAL(10, 2) NOT NULL,
    stock_quantity INT DEFAULT 100,
    is_available BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS nr_orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    queue_number VARCHAR(50),
    customer_name VARCHAR(255),
    order_type VARCHAR(50) DEFAULT 'Dine-in',
    table_id UUID REFERENCES nr_tables(id) ON DELETE SET NULL,
    table_number VARCHAR(50), -- Sebagai cadangan jika table dihapus/Takeaway
    status nr_order_status DEFAULT 'Menunggu',
    total_amount DECIMAL(10, 2) DEFAULT 0,
    paid_amount DECIMAL(10, 2) DEFAULT 0,
    order_time TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS nr_order_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES nr_orders(id) ON DELETE CASCADE,
    menu_id UUID REFERENCES nr_menus(id) ON DELETE SET NULL,
    menu_name VARCHAR(255),
    quantity INT NOT NULL,
    price_at_time DECIMAL(10, 2) NOT NULL,
    notes TEXT,
    status nr_item_status DEFAULT 'Antre',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS nr_payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    order_id UUID REFERENCES nr_orders(id) ON DELETE CASCADE,
    payment_method nr_payment_method,
    amount_paid DECIMAL(10, 2) NOT NULL,
    qris_reference VARCHAR(255),
    status VARCHAR(50) DEFAULT 'Lunas',
    payment_time TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. PERBAIKAN RLS (Row Level Security)
-- Agar aplikasi React bisa menambah, mengubah, dan membaca data, kita buat Policy yang mengizinkan semua operasi.
-- (Ini cocok untuk fase development. Untuk production, batasi policy sesuai kebutuhan auth).

-- Aktifkan RLS
ALTER TABLE nr_tables ENABLE ROW LEVEL SECURITY;
ALTER TABLE nr_menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE nr_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE nr_order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE nr_payments ENABLE ROW LEVEL SECURITY;

-- Hapus policy lama jika ada (mencegah error saat run ulang)
DROP POLICY IF EXISTS "Allow All" ON nr_tables;
DROP POLICY IF EXISTS "Allow All" ON nr_menus;
DROP POLICY IF EXISTS "Allow All" ON nr_orders;
DROP POLICY IF EXISTS "Allow All" ON nr_order_items;
DROP POLICY IF EXISTS "Allow All" ON nr_payments;

-- Buat policy baru yang mengizinkan semuanya
CREATE POLICY "Allow All" ON nr_tables FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All" ON nr_menus FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All" ON nr_orders FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All" ON nr_order_items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow All" ON nr_payments FOR ALL USING (true) WITH CHECK (true);

-- SELESAI.
