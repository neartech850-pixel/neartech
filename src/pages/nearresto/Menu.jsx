import React, { useState, useEffect } from 'react';
import NearRestoLayout from '../../components/layout/NearRestoLayout';
import { Utensils, Plus, Edit, Trash2, Search, Info } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';

const DEFAULT_MENUS = [
  { id: 1, name: 'Nasi Goreng Spesial', price: 25000, category: 'Makanan', isAvailable: true },
  { id: 2, name: 'Mie Goreng Seafood', price: 30000, category: 'Makanan', isAvailable: true },
  { id: 3, name: 'Es Teh Manis', price: 5000, category: 'Minuman', isAvailable: true },
  { id: 4, name: 'Es Jeruk', price: 8000, category: 'Minuman', isAvailable: true },
];

export default function NearRestoMenu() {
  const [role, setRole] = useState('Admin');
  const [userName, setUserName] = useState('');
  const [menus, setMenus] = useState([]);
  
  // States for modal
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', price: '', category: 'Makanan', isAvailable: true });

  useEffect(() => {
    const r = localStorage.getItem('nearresto_role') || 'Admin';
    const n = localStorage.getItem('nearresto_name') || r;
    setRole(r);
    setUserName(n);
    
    fetchMenus();
  }, []);

  const fetchMenus = async () => {
    try {
      const { data, error } = await supabase
        .from('nr_menus')
        .select('*')
        .order('name', { ascending: true });
        
      if (error) throw error;
      
      if (data && data.length > 0) {
        setMenus(data);
      } else {
        // Jika kosong, insert default menus
        for (const m of DEFAULT_MENUS) {
          await supabase.from('nr_menus').insert({
            name: m.name,
            price: m.price,
            category: m.category,
            is_available: m.isAvailable
          });
        }
        fetchMenus(); // panggil ulang setelah insert
      }
    } catch (err) {
      console.error("Gagal mengambil data menu dari Supabase:", err);
      // Fallback ke local
      const saved = localStorage.getItem('nr_mock_menus');
      if (saved) setMenus(JSON.parse(saved));
      else setMenus(DEFAULT_MENUS);
    }
  };

  const handleAdd = () => {
    setEditingId(null);
    setFormData({ name: '', price: '', category: 'Makanan', isAvailable: true });
    setShowModal(true);
  };

  const handleEdit = (menu) => {
    setEditingId(menu.id);
    setFormData({ ...menu });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus menu ini?")) {
      try {
        const { error } = await supabase.from('nr_menus').delete().eq('id', id);
        if (error) throw error;
        setMenus(menus.filter(m => m.id !== id));
      } catch (err) {
        console.error(err);
        alert("Gagal menghapus menu dari database.");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.price) return;

    try {
      if (editingId) {
        const { error } = await supabase.from('nr_menus').update({
          name: formData.name,
          price: Number(formData.price),
          category: formData.category,
          is_available: formData.isAvailable || formData.is_available
        }).eq('id', editingId);
        
        if (error) throw error;
      } else {
        const { error } = await supabase.from('nr_menus').insert({
          name: formData.name,
          price: Number(formData.price),
          category: formData.category,
          is_available: formData.isAvailable || formData.is_available || true
        });
        
        if (error) throw error;
      }
      
      setShowModal(false);
      fetchMenus(); // refresh list
    } catch (err) {
      console.error(err);
      alert("Gagal menyimpan menu ke database.");
    }
  };

  const toggleAvailability = async (menu) => {
    try {
      const newValue = menu.is_available !== undefined ? !menu.is_available : !menu.isAvailable;
      const { error } = await supabase.from('nr_menus').update({
        is_available: newValue
      }).eq('id', menu.id);
      
      if (error) throw error;
      
      // Update local state without refetching for speed
      setMenus(menus.map(m => m.id === menu.id ? { ...m, is_available: newValue, isAvailable: newValue } : m));
    } catch (err) {
      console.error(err);
      alert("Gagal memperbarui status ketersediaan.");
    }
  };

  return (
    <NearRestoLayout role={role} userName={userName}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Menu Makanan & Minuman</h2>
          <p style={{ margin: 0, color: '#64748b' }}>Kelola daftar menu yang akan tampil di aplikasi kasir dan pelayan.</p>
        </div>
        {role === 'Admin' && (
          <button 
            onClick={handleAdd}
            style={{ padding: '12px 20px', background: '#d97706', color: 'white', border: 'none', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            <Plus size={20} /> Tambah Menu
          </button>
        )}
      </div>

      {role !== 'Admin' && (
        <div style={{ background: '#e0f2fe', color: '#0369a1', padding: '16px', borderRadius: '8px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Info size={24} />
          <div>
            <h4 style={{ margin: '0 0 4px' }}>Mode Hanya Baca</h4>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>Anda login sebagai <b>{role}</b>. Hanya Manajer/Admin yang bisa menambah atau menghapus menu.</p>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: '20px' }}>
        {menus.map(menu => (
          <div key={menu.id} style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
            <div style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.2rem' }}>{menu.name}</h3>
                <span style={{ background: menu.category === 'Makanan' ? '#fef3c7' : '#e0f2fe', color: menu.category === 'Makanan' ? '#b45309' : '#0369a1', padding: '4px 8px', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold' }}>
                  {menu.category}
                </span>
              </div>
              <div style={{ fontSize: '1.4rem', fontWeight: 'bold', color: '#059669', marginBottom: '16px' }}>
                Rp {menu.price.toLocaleString()}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: (menu.is_available || menu.isAvailable) ? '#16a34a' : '#ef4444', fontSize: '0.9rem', fontWeight: '600' }}>
                <span style={{ 
                  padding: '6px 12px', 
                  borderRadius: '999px', 
                  fontSize: '0.85rem', 
                  fontWeight: 'bold',
                  background: (menu.is_available || menu.isAvailable) ? '#dcfce7' : '#fee2e2',
                  color: (menu.is_available || menu.isAvailable) ? '#166534' : '#991b1b'
                }}>
                  {(menu.is_available || menu.isAvailable) ? 'Tersedia' : 'Habis'}
                </span>
              </div>
            </div>
            
            {role === 'Admin' && (
              <div style={{ background: '#f8fafc', padding: '12px', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '12px' }}>
                  <button 
                    onClick={() => toggleAvailability(menu)}
                    style={{ flex: 1, padding: '8px', background: 'white', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' }}
                  >
                    {(menu.is_available || menu.isAvailable) ? 'Tandai Habis' : 'Tandai Tersedia'}
                  </button>
                <button 
                  onClick={() => handleEdit(menu)}
                  style={{ padding: '8px', background: 'white', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', color: '#0ea5e9' }}
                >
                  <Edit size={16} />
                </button>
                <button 
                  onClick={() => handleDelete(menu.id)}
                  style={{ padding: '8px', background: 'white', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer', color: '#ef4444' }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal CRUD Admin */}
      {showModal && role === 'Admin' && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="suite-modal-panel" style={{ background: 'white', width: '400px', borderRadius: '16px', padding: '24px' }}>
            <h3 style={{ margin: '0 0 20px' }}>{editingId ? 'Edit Menu' : 'Tambah Menu Baru'}</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Nama Menu</label>
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  required
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Harga (Rp)</label>
                <input 
                  type="number" 
                  value={formData.price} 
                  onChange={e => setFormData({...formData, price: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  required
                />
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Kategori</label>
                <select 
                  value={formData.category} 
                  onChange={e => setFormData({...formData, category: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                >
                  <option value="Makanan">Makanan</option>
                  <option value="Minuman">Minuman</option>
                  <option value="Cemilan">Cemilan</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Batal
                </button>
                <button type="submit" style={{ flex: 1, padding: '12px', background: '#d97706', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </NearRestoLayout>
  );
}
