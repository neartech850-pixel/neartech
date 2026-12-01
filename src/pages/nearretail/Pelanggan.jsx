import React, { useState, useEffect } from 'react';
import NearRetailLayout from '../../components/layout/NearRetailLayout';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import { Users, Plus, Edit, Trash2, Phone, Loader2 } from 'lucide-react';

export default function NearRetailPelanggan() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ member_code: '', full_name: '', phone_number: '', email: '', loyalty_points: 0 });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    
    try {
      const { data, error } = await supabase
        .from('nret_customers')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      setCustomers(data || []);
    } catch (err) {
      console.error('Error fetching customers:', err);
    } finally {
      setLoading(false);
    }
  };

  const generateMemberCode = () => {
    return 'MEM-' + Math.floor(1000 + Math.random() * 9000);
  };

  const handleAdd = () => {
    setEditingId(null);
    setFormData({ member_code: generateMemberCode(), full_name: '', phone_number: '', email: '', loyalty_points: 0 });
    setShowModal(true);
  };

  const handleEdit = (customer) => {
    setEditingId(customer.id);
    setFormData({ 
      member_code: customer.member_code,
      full_name: customer.full_name, 
      phone_number: customer.phone_number, 
      email: customer.email,
      loyalty_points: customer.loyalty_points
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Hapus pelanggan ini? Transaksi lamanya mungkin akan kehilangan referensi member.")) return;
    
    if (!isSupabaseConfigured) return;
    
    try {
      const { error } = await supabase
        .from('nret_customers')
        .delete()
        .eq('id', id);
        
      if (error) throw error;
      fetchCustomers();
    } catch (err) {
      alert("Gagal menghapus data: " + err.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured) return;

    setActionLoading(true);
    try {
      if (editingId) {
        const { error } = await supabase
          .from('nret_customers')
          .update(formData)
          .eq('id', editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('nret_customers')
          .insert([formData]);
        if (error) throw error;
      }
      
      setShowModal(false);
      fetchCustomers();
    } catch (err) {
      alert("Gagal menyimpan data: " + err.message);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <NearRetailLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Data Pelanggan (Member)</h2>
          <p style={{ margin: 0, color: '#64748b' }}>Kelola member toko Anda dan poin loyalitas mereka.</p>
        </div>
        <button 
          onClick={handleAdd}
          style={{ padding: '12px 20px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          <Plus size={20} /> Tambah Member
        </button>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
        <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <th style={{ padding: '16px', color: '#475569' }}>Kode Member</th>
              <th style={{ padding: '16px', color: '#475569' }}>Nama Pelanggan</th>
              <th style={{ padding: '16px', color: '#475569' }}>No. HP</th>
              <th style={{ padding: '16px', color: '#475569' }}>Poin</th>
              <th style={{ padding: '16px', color: '#475569', textAlign: 'right' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>Memuat data...</td>
              </tr>
            ) : customers.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>Belum ada data pelanggan.</td>
              </tr>
            ) : (
              customers.map(c => (
                <tr key={c.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '16px', fontFamily: 'monospace', color: '#2563eb', fontWeight: 'bold' }}>{c.member_code}</td>
                  <td style={{ padding: '16px', fontWeight: 'bold', color: '#0f172a' }}>{c.full_name}</td>
                  <td style={{ padding: '16px', color: '#64748b' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Phone size={14} /> {c.phone_number || '-'}
                    </div>
                  </td>
                  <td style={{ padding: '16px', fontWeight: 'bold', color: '#16a34a' }}>
                    {c.loyalty_points.toLocaleString('id-ID')}
                  </td>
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
                </tr>
              ))
            )}
          </tbody>
        </table>
        </div>
      </div>

      {showModal && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="suite-modal-panel" style={{ background: 'white', width: '400px', borderRadius: '16px', padding: '24px' }}>
            <h3 style={{ margin: '0 0 20px' }}>{editingId ? 'Edit Member' : 'Tambah Member'}</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Kode Member</label>
                <input 
                  type="text" 
                  value={formData.member_code} 
                  onChange={e => setFormData({...formData, member_code: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box', background: '#f8fafc' }}
                  required
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Nama Lengkap</label>
                <input 
                  type="text" 
                  value={formData.full_name} 
                  onChange={e => setFormData({...formData, full_name: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  required
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>No. Handphone</label>
                <input 
                  type="text" 
                  value={formData.phone_number} 
                  onChange={e => setFormData({...formData, phone_number: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Poin Loyalitas</label>
                <input 
                  type="number" 
                  value={formData.loyalty_points} 
                  onChange={e => setFormData({...formData, loyalty_points: Number(e.target.value)})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Batal
                </button>
                <button type="submit" disabled={actionLoading} style={{ flex: 1, padding: '12px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: actionLoading ? 'not-allowed' : 'pointer', fontWeight: 'bold', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', opacity: actionLoading ? 0.7 : 1 }}>
                  {actionLoading ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </NearRetailLayout>
  );
}
