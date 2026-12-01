import React, { useState, useEffect } from 'react';
import NearRestoLayout from '../../components/layout/NearRestoLayout';
import { Users, Plus, Edit, Trash2, Phone, Star } from 'lucide-react';

const DEFAULT_CUSTOMERS = [
  { id: 1, name: 'Bapak Ahmad', phone: '081234567890', visits: 5, status: 'Member' },
  { id: 2, name: 'Ibu Rina', phone: '085678901234', visits: 12, status: 'VIP' },
  { id: 3, name: 'Sandi', phone: '081122334455', visits: 1, status: 'Baru' },
];

export default function NearRestoPelanggan() {
  const [role, setRole] = useState('Admin');
  const [userName, setUserName] = useState('');
  const [customers, setCustomers] = useState([]);
  
  // States for modal
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', phone: '', visits: 1, status: 'Baru' });

  useEffect(() => {
    const r = localStorage.getItem('nearresto_role') || 'Admin';
    const n = localStorage.getItem('nearresto_name') || r;
    setRole(r);
    setUserName(n);
    
    // Load mock customers
    const saved = localStorage.getItem('nr_mock_customers');
    if (saved) {
      setCustomers(JSON.parse(saved));
    } else {
      setCustomers(DEFAULT_CUSTOMERS);
      localStorage.setItem('nr_mock_customers', JSON.stringify(DEFAULT_CUSTOMERS));
    }
  }, []);

  const saveCustomers = (newCustomers) => {
    setCustomers(newCustomers);
    localStorage.setItem('nr_mock_customers', JSON.stringify(newCustomers));
  };

  const handleAdd = () => {
    setEditingId(null);
    setFormData({ name: '', phone: '', visits: 1, status: 'Baru' });
    setShowModal(true);
  };

  const handleEdit = (customer) => {
    setEditingId(customer.id);
    setFormData({ ...customer });
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Hapus data pelanggan ini?")) {
      const updated = customers.filter(c => c.id !== id);
      saveCustomers(updated);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name) return;

    if (editingId) {
      const updated = customers.map(c => c.id === editingId ? { ...formData, id: editingId, visits: Number(formData.visits) } : c);
      saveCustomers(updated);
    } else {
      const newCustomer = {
        ...formData,
        id: Date.now(),
        visits: Number(formData.visits)
      };
      saveCustomers([...customers, newCustomer]);
    }
    setShowModal(false);
  };

  const canEdit = role === 'Admin' || role === 'Kasir';

  return (
    <NearRestoLayout role={role} userName={userName}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Data Pelanggan (CRM)</h2>
          <p style={{ margin: 0, color: '#64748b' }}>Kelola daftar pelanggan setia untuk program loyalitas.</p>
        </div>
        {canEdit && (
          <button 
            onClick={handleAdd}
            style={{ padding: '12px 20px', background: '#db2777', color: 'white', border: 'none', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            <Plus size={20} /> Tambah Pelanggan
          </button>
        )}
      </div>

      <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
        <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <th style={{ padding: '16px', color: '#475569' }}>Nama Pelanggan</th>
              <th style={{ padding: '16px', color: '#475569' }}>No. HP</th>
              <th style={{ padding: '16px', color: '#475569' }}>Total Kunjungan</th>
              <th style={{ padding: '16px', color: '#475569' }}>Status Loyalti</th>
              {canEdit && <th style={{ padding: '16px', color: '#475569', textAlign: 'right' }}>Aksi</th>}
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>Belum ada data pelanggan.</td>
              </tr>
            ) : (
              customers.map(c => (
                <tr key={c.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '16px', fontWeight: 'bold', color: '#0f172a' }}>{c.name}</td>
                  <td style={{ padding: '16px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Phone size={14} /> {c.phone}
                  </td>
                  <td style={{ padding: '16px', fontSize: '1.1rem', fontWeight: 'bold' }}>{c.visits}x</td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ 
                      background: c.status === 'VIP' ? '#fef08a' : (c.status === 'Member' ? '#bfdbfe' : '#f1f5f9'),
                      color: c.status === 'VIP' ? '#854d0e' : (c.status === 'Member' ? '#1d4ed8' : '#475569'),
                      padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold',
                      display: 'inline-flex', alignItems: 'center', gap: '4px'
                    }}>
                      {c.status === 'VIP' && <Star size={12} />}
                      {c.status}
                    </span>
                  </td>
                  {canEdit && (
                    <td style={{ padding: '16px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button onClick={() => handleEdit(c)} style={{ padding: '6px', background: '#f1f5f9', border: 'none', borderRadius: '4px', cursor: 'pointer', color: '#0ea5e9' }}>
                          <Edit size={16} />
                        </button>
                        <button onClick={() => handleDelete(c.id)} style={{ padding: '6px', background: '#f1f5f9', border: 'none', borderRadius: '4px', cursor: 'pointer', color: '#ef4444' }}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
        </div>
      </div>

      {/* Modal CRUD */}
      {showModal && canEdit && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="suite-modal-panel" style={{ background: 'white', width: '400px', borderRadius: '16px', padding: '24px' }}>
            <h3 style={{ margin: '0 0 20px' }}>{editingId ? 'Edit Pelanggan' : 'Tambah Pelanggan Baru'}</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Nama Pelanggan</label>
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  required
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>No. HP / WhatsApp</label>
                <input 
                  type="text" 
                  value={formData.phone} 
                  onChange={e => setFormData({...formData, phone: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Total Kunjungan</label>
                  <input 
                    type="number" 
                    value={formData.visits} 
                    onChange={e => setFormData({...formData, visits: e.target.value})}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                    required
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Status Loyalti</label>
                  <select 
                    value={formData.status} 
                    onChange={e => setFormData({...formData, status: e.target.value})}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  >
                    <option value="Baru">Baru</option>
                    <option value="Member">Member</option>
                    <option value="VIP">VIP</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Batal
                </button>
                <button type="submit" style={{ flex: 1, padding: '12px', background: '#db2777', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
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
