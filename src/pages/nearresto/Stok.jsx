import React, { useState, useEffect } from 'react';
import NearRestoLayout from '../../components/layout/NearRestoLayout';
import { ClipboardList, Plus, Edit, Trash2, AlertTriangle, Info } from 'lucide-react';

const DEFAULT_STOCKS = [
  { id: 1, name: 'Beras Pandan Wangi', qty: 50, unit: 'Kg', threshold: 10 },
  { id: 2, name: 'Minyak Goreng', qty: 15, unit: 'Liter', threshold: 5 },
  { id: 3, name: 'Daging Ayam', qty: 3, unit: 'Kg', threshold: 5 }, // Kritis
  { id: 4, name: 'Telur Ayam', qty: 120, unit: 'Butir', threshold: 30 },
];

export default function NearRestoStok() {
  const [role, setRole] = useState('Admin');
  const [userName, setUserName] = useState('');
  const [stocks, setStocks] = useState([]);
  
  // States for modal
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', qty: '', unit: 'Kg', threshold: '' });

  useEffect(() => {
    const r = localStorage.getItem('nearresto_role') || 'Admin';
    const n = localStorage.getItem('nearresto_name') || r;
    setRole(r);
    setUserName(n);
    
    // Load mock stocks
    const saved = localStorage.getItem('nr_mock_stocks');
    if (saved) {
      setStocks(JSON.parse(saved));
    } else {
      setStocks(DEFAULT_STOCKS);
      localStorage.setItem('nr_mock_stocks', JSON.stringify(DEFAULT_STOCKS));
    }
  }, []);

  const saveStocks = (newStocks) => {
    setStocks(newStocks);
    localStorage.setItem('nr_mock_stocks', JSON.stringify(newStocks));
  };

  const handleAdd = () => {
    setEditingId(null);
    setFormData({ name: '', qty: '', unit: 'Kg', threshold: '' });
    setShowModal(true);
  };

  const handleEdit = (stock) => {
    setEditingId(stock.id);
    setFormData({ ...stock });
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Hapus item bahan ini dari daftar inventaris?")) {
      const updated = stocks.filter(s => s.id !== id);
      saveStocks(updated);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || formData.qty === '' || formData.threshold === '') return;

    if (editingId) {
      const updated = stocks.map(s => s.id === editingId ? { 
        ...formData, 
        id: editingId, 
        qty: Number(formData.qty), 
        threshold: Number(formData.threshold) 
      } : s);
      saveStocks(updated);
    } else {
      const newStock = {
        ...formData,
        id: Date.now(),
        qty: Number(formData.qty),
        threshold: Number(formData.threshold)
      };
      saveStocks([...stocks, newStock]);
    }
    setShowModal(false);
  };

  const canEdit = role === 'Admin' || role === 'Koki';

  return (
    <NearRestoLayout role={role} userName={userName}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Inventaris & Stok Bahan</h2>
          <p style={{ margin: 0, color: '#64748b' }}>Pantau ketersediaan bahan baku dapur secara real-time.</p>
        </div>
        {canEdit && (
          <button 
            onClick={handleAdd}
            style={{ padding: '12px 20px', background: '#059669', color: 'white', border: 'none', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            <Plus size={20} /> Tambah Bahan
          </button>
        )}
      </div>

      {!canEdit && (
        <div style={{ background: '#e0f2fe', color: '#0369a1', padding: '16px', borderRadius: '8px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Info size={24} />
          <div>
            <h4 style={{ margin: '0 0 4px' }}>Mode Hanya Baca</h4>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>Anda login sebagai <b>{role}</b>. Hanya Admin dan Koki yang bisa mengubah stok bahan dapur.</p>
          </div>
        </div>
      )}

      <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
        <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <th style={{ padding: '16px', color: '#475569' }}>Nama Bahan Baku</th>
              <th style={{ padding: '16px', color: '#475569' }}>Stok Saat Ini</th>
              <th style={{ padding: '16px', color: '#475569' }}>Batas Kritis</th>
              <th style={{ padding: '16px', color: '#475569' }}>Status</th>
              {canEdit && <th style={{ padding: '16px', color: '#475569', textAlign: 'right' }}>Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {stocks.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>
                  Belum ada data stok bahan.
                </td>
              </tr>
            ) : (
              stocks.map(stock => {
                const isCritical = stock.qty <= stock.threshold;
                return (
                  <tr key={stock.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '16px', fontWeight: 'bold', color: '#0f172a' }}>{stock.name}</td>
                    <td style={{ padding: '16px', fontSize: '1.1rem' }}>
                      <span style={{ color: isCritical ? '#dc2626' : '#0f172a', fontWeight: 'bold' }}>{stock.qty}</span> {stock.unit}
                    </td>
                    <td style={{ padding: '16px', color: '#64748b' }}>{stock.threshold} {stock.unit}</td>
                    <td style={{ padding: '16px' }}>
                      {isCritical ? (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: '#fee2e2', color: '#b91c1c', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold' }}>
                          <AlertTriangle size={14} /> Stok Kritis
                        </span>
                      ) : (
                        <span style={{ background: '#dcfce7', color: '#15803d', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold' }}>
                          Aman
                        </span>
                      )}
                    </td>
                    {canEdit && (
                      <td style={{ padding: '16px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          <button onClick={() => handleEdit(stock)} style={{ padding: '6px', background: '#f1f5f9', border: 'none', borderRadius: '4px', cursor: 'pointer', color: '#0ea5e9' }}>
                            <Edit size={16} />
                          </button>
                          <button onClick={() => handleDelete(stock.id)} style={{ padding: '6px', background: '#f1f5f9', border: 'none', borderRadius: '4px', cursor: 'pointer', color: '#ef4444' }}>
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        </div>
      </div>

      {/* Modal CRUD */}
      {showModal && canEdit && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="suite-modal-panel" style={{ background: 'white', width: '400px', borderRadius: '16px', padding: '24px' }}>
            <h3 style={{ margin: '0 0 20px' }}>{editingId ? 'Edit Stok Bahan' : 'Tambah Bahan Baru'}</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Nama Bahan</label>
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Jumlah</label>
                  <input 
                    type="number" 
                    value={formData.qty} 
                    onChange={e => setFormData({...formData, qty: e.target.value})}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                    required
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Satuan</label>
                  <select 
                    value={formData.unit} 
                    onChange={e => setFormData({...formData, unit: e.target.value})}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  >
                    <option value="Kg">Kg</option>
                    <option value="Gram">Gram</option>
                    <option value="Liter">Liter</option>
                    <option value="Pcs">Pcs</option>
                    <option value="Butir">Butir</option>
                  </select>
                </div>
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Batas Peringatan (Kritis)</label>
                <input 
                  type="number" 
                  value={formData.threshold} 
                  onChange={e => setFormData({...formData, threshold: e.target.value})}
                  placeholder="Misal: 5"
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Batal
                </button>
                <button type="submit" style={{ flex: 1, padding: '12px', background: '#059669', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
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
