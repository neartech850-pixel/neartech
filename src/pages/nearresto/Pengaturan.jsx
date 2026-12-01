import React, { useState, useEffect } from 'react';
import NearRestoLayout from '../../components/layout/NearRestoLayout';
import { Settings, Save, Info, Store, MapPin, ReceiptText, List, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

const DEFAULT_SETTINGS = {
  restoName: 'NearResto Pusat',
  phone: '021-8888-9999',
  address: 'Jl. Jenderal Sudirman No. 1, Jakarta',
  taxRate: 11, // PB1 11%
  serviceCharge: 5,
  openTime: '08:00',
  closeTime: '22:00'
};

export default function NearRestoPengaturan() {
  const [role, setRole] = useState('Admin');
  const [userName, setUserName] = useState('');
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [tables, setTables] = useState([]);
  const [newTable, setNewTable] = useState('');

  useEffect(() => {
    const r = localStorage.getItem('nearresto_role') || 'Admin';
    const n = localStorage.getItem('nearresto_name') || r;
    setRole(r);
    setUserName(n);
    
    // Load mock settings (settings belum ada di Supabase, tetap di localStorage)
    const saved = localStorage.getItem('nr_mock_settings');
    if (saved) {
      setSettings(JSON.parse(saved));
    }
    
    // Load tables dari Supabase
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      const { data, error } = await supabase
        .from('nr_tables')
        .select('table_number')
        .order('table_number', { ascending: true });
        
      if (error) throw error;
      
      if (data && data.length > 0) {
        setTables(data.map(t => t.table_number));
      } else {
        // Jika kosong, inisialisasi dengan data default
        const defaultTables = ["Meja 1", "Meja 2", "Meja 3", "Meja 4", "Meja 5"];
        setTables(defaultTables);
        for (const t of defaultTables) {
          await supabase.from('nr_tables').insert({ table_number: t });
        }
      }
    } catch (err) {
      console.error("Gagal mengambil data meja dari Supabase:", err);
      alert("Koneksi Supabase gagal. Menampilkan data lokal sementara.");
      const savedTables = localStorage.getItem('nr_mock_tables');
      if (savedTables) setTables(JSON.parse(savedTables));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: name === 'taxRate' || name === 'serviceCharge' ? Number(value) : value
    }));
  };

  const handleAddTable = async (e) => {
    e.preventDefault();
    const t = newTable.trim();
    if (!t) return;
    if (tables.includes(t)) {
      alert("Meja tersebut sudah ada!");
      return;
    }

    try {
      // Simpan ke Supabase
      const { error } = await supabase.from('nr_tables').insert({ table_number: t });
      if (error) throw error;

      setTables([...tables, t]);
      setNewTable('');
    } catch (err) {
      console.error(err);
      alert("Gagal menambahkan meja ke database: " + (err.message || err.details || JSON.stringify(err)));
    }
  };

  const handleRemoveTable = async (tableToRemove) => {
    if (window.confirm(`Hapus ${tableToRemove} dari daftar?`)) {
      try {
        const { error } = await supabase.from('nr_tables').delete().eq('table_number', tableToRemove);
        if (error) throw error;

        setTables(tables.filter(t => t !== tableToRemove));
      } catch (err) {
        console.error(err);
        alert("Gagal menghapus meja dari database.");
      }
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem('nr_mock_settings', JSON.stringify(settings));
    alert("Pengaturan profil restoran berhasil disimpan!");
  };

  if (role !== 'Admin') {
    return (
      <NearRestoLayout role={role} userName={userName}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', color: '#64748b' }}>
          <Settings size={64} style={{ marginBottom: '24px', opacity: 0.3 }} />
          <h2 style={{ color: '#1e293b' }}>Akses Ditolak</h2>
          <p>Hanya Admin / Manajer Utama yang dapat mengubah pengaturan sistem restoran.</p>
        </div>
      </NearRestoLayout>
    );
  }

  return (
    <NearRestoLayout role={role} userName={userName}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Pengaturan Sistem</h2>
          <p style={{ margin: 0, color: '#64748b' }}>Konfigurasi profil restoran, struk, dan pajak.</p>
        </div>
        <button 
          onClick={handleSave}
          style={{ padding: '12px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          <Save size={20} /> Simpan Perubahan
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 350px), 1fr))', gap: '24px' }}>
        
        {/* Profil Restoran */}
        <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Store size={20} color="#475569" />
            <h3 style={{ margin: 0, color: '#1e293b' }}>Profil Restoran</h3>
          </div>
          <div style={{ padding: '24px' }}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Nama Restoran / Cabang</label>
              <input 
                type="text" name="restoName" value={settings.restoName} onChange={handleChange}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Nomor Telepon</label>
              <input 
                type="text" name="phone" value={settings.phone} onChange={handleChange}
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '16px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Jam Buka</label>
                <input 
                  type="time" name="openTime" value={settings.openTime} onChange={handleChange}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Jam Tutup</label>
                <input 
                  type="time" name="closeTime" value={settings.closeTime} onChange={handleChange}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Lokasi & Struk */}
        <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <MapPin size={20} color="#475569" />
            <h3 style={{ margin: 0, color: '#1e293b' }}>Lokasi</h3>
          </div>
          <div style={{ padding: '24px' }}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Alamat Lengkap (Ditampilkan di Struk)</label>
              <textarea 
                name="address" value={settings.address} onChange={handleChange} rows="4"
                style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box', resize: 'vertical' }}
              ></textarea>
            </div>
          </div>
        </div>

        {/* Pajak & Biaya Layanan */}
        <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <ReceiptText size={20} color="#475569" />
            <h3 style={{ margin: 0, color: '#1e293b' }}>Pajak & Biaya (Billing)</h3>
          </div>
          <div style={{ padding: '24px' }}>
            <div style={{ background: '#e0f2fe', padding: '12px', borderRadius: '8px', marginBottom: '20px', display: 'flex', gap: '12px' }}>
              <Info size={20} color="#0369a1" style={{ flexShrink: 0 }} />
              <p style={{ margin: 0, fontSize: '0.85rem', color: '#0369a1' }}>Pengaturan ini akan otomatis ditambahkan ke total tagihan pelanggan pada layar Kasir.</p>
            </div>
            <div style={{ display: 'flex', gap: '16px' }}>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Pajak PB1 (%)</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="number" name="taxRate" value={settings.taxRate} onChange={handleChange}
                    style={{ width: '100%', padding: '10px 30px 10px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  />
                  <span style={{ position: 'absolute', right: '12px', top: '10px', color: '#94a3b8', fontWeight: 'bold' }}>%</span>
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Service Charge (%)</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="number" name="serviceCharge" value={settings.serviceCharge} onChange={handleChange}
                    style={{ width: '100%', padding: '10px 30px 10px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  />
                  <span style={{ position: 'absolute', right: '12px', top: '10px', color: '#94a3b8', fontWeight: 'bold' }}>%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Manajemen Meja */}
        <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <List size={20} color="#475569" />
            <h3 style={{ margin: 0, color: '#1e293b' }}>Manajemen Meja</h3>
          </div>
          <div style={{ padding: '24px' }}>
            <div style={{ background: '#fef2f2', padding: '12px', borderRadius: '8px', marginBottom: '20px', display: 'flex', gap: '12px' }}>
              <Info size={20} color="#dc2626" style={{ flexShrink: 0 }} />
              <p style={{ margin: 0, fontSize: '0.85rem', color: '#dc2626' }}>Daftar meja di sini akan langsung terhubung dengan E-Menu pelanggan secara otomatis.</p>
            </div>
            
            <form onSubmit={handleAddTable} style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
              <input 
                type="text" value={newTable} onChange={e => setNewTable(e.target.value)} placeholder="Contoh: VIP 1"
                style={{ flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
              <button type="submit" style={{ background: '#db2777', color: 'white', border: 'none', borderRadius: '8px', padding: '0 16px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Plus size={18} /> Tambah
              </button>
            </form>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
              {tables.map(table => (
                <div key={table} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#f8fafc', padding: '10px 12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <span style={{ fontWeight: 'bold', color: '#1e293b' }}>{table}</span>
                  <button onClick={() => handleRemoveTable(table)} style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', display: 'flex' }}>
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
              {tables.length === 0 && (
                <div style={{ textAlign: 'center', color: '#94a3b8', padding: '20px' }}>Belum ada meja.</div>
              )}
            </div>
          </div>
        </div>

      </div>
    </NearRestoLayout>
  );
}
