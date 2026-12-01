import React, { useState, useEffect } from 'react';
import NearRetailLayout from '../../components/layout/NearRetailLayout';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import { Tags, Plus, Edit, Trash2, Loader2, Calendar, Power, PowerOff } from 'lucide-react';

export default function NearRetailPromo() {
  const [promos, setPromos] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    promo_code: '',
    description: '',
    discount_type: 'PERCENTAGE',
    discount_value: '',
    start_date: '',
    end_date: '',
    is_active: true
  });

  useEffect(() => {
    fetchPromos();
  }, []);

  const fetchPromos = async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    
    const { data, error } = await supabase
      .from('nret_promos')
      .select('*')
      .order('created_at', { ascending: false });
      
    if (!error && data) {
      setPromos(data);
    }
    setLoading(false);
  };

  const handleAddPromo = () => {
    setEditingId(null);
    setFormData({
      promo_code: '',
      description: '',
      discount_type: 'PERCENTAGE',
      discount_value: '',
      start_date: new Date().toISOString().split('T')[0],
      end_date: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
      is_active: true
    });
    setShowModal(true);
  };

  const handleEditPromo = (promo) => {
    setEditingId(promo.id);
    setFormData({
      promo_code: promo.promo_code,
      description: promo.description || '',
      discount_type: promo.discount_type,
      discount_value: promo.discount_value,
      start_date: promo.start_date ? promo.start_date.split('T')[0] : '',
      end_date: promo.end_date ? promo.end_date.split('T')[0] : '',
      is_active: promo.is_active
    });
    setShowModal(true);
  };

  const togglePromoStatus = async (promo) => {
    if (!isSupabaseConfigured) return;
    
    const { error } = await supabase
      .from('nret_promos')
      .update({ is_active: !promo.is_active })
      .eq('id', promo.id);
      
    if (!error) fetchPromos();
  };

  const handleDeletePromo = async (id) => {
    if (!isSupabaseConfigured) return;
    if (confirm("Yakin ingin menghapus promo ini?")) {
      await supabase.from('nret_promos').delete().eq('id', id);
      fetchPromos();
    }
  };

  const submitPromo = async (e) => {
    e.preventDefault();
    if (!isSupabaseConfigured) return;

    setActionLoading(true);
    try {
      const dataToSubmit = {
        promo_code: formData.promo_code.toUpperCase().replace(/\s+/g, ''),
        description: formData.description,
        discount_type: formData.discount_type,
        discount_value: Number(formData.discount_value) || 0,
        start_date: formData.start_date ? new Date(formData.start_date).toISOString() : null,
        end_date: formData.end_date ? new Date(formData.end_date).toISOString() : null,
        is_active: formData.is_active
      };

      if (editingId) {
        const { error } = await supabase.from('nret_promos').update(dataToSubmit).eq('id', editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('nret_promos').insert([dataToSubmit]);
        if (error) throw error;
      }
      
      setShowModal(false);
      fetchPromos();
    } catch (error) {
      alert("Error: " + error.message);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <NearRetailLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ margin: '0 0 8px', fontSize: '2rem', color: '#1e293b' }}>Promo & Diskon</h1>
          <p style={{ margin: 0, color: '#64748b' }}>Kelola kode promo dan diskon untuk pelanggan.</p>
        </div>
        <button 
          onClick={handleAddPromo}
          style={{ background: '#2563eb', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          <Plus size={18} /> Buat Promo Baru
        </button>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
        <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <th style={{ padding: '16px', color: '#475569' }}>Kode Promo</th>
              <th style={{ padding: '16px', color: '#475569' }}>Potongan</th>
              <th style={{ padding: '16px', color: '#475569' }}>Masa Berlaku</th>
              <th style={{ padding: '16px', color: '#475569' }}>Status</th>
              <th style={{ padding: '16px', color: '#475569', textAlign: 'right' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>Memuat promo...</td></tr>
            ) : promos.length === 0 ? (
              <tr><td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>Belum ada promo yang dibuat.</td></tr>
            ) : (
              promos.map(p => {
                const isActive = p.is_active;
                // Check if expired
                const isExpired = p.end_date && new Date(p.end_date) < new Date();
                const actualActive = isActive && !isExpired;

                return (
                  <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '16px' }}>
                      <div style={{ fontWeight: 'bold', color: '#0f172a', fontSize: '1.1rem', letterSpacing: '1px' }}>{p.promo_code}</div>
                      <div style={{ color: '#64748b', fontSize: '0.85rem' }}>{p.description}</div>
                    </td>
                    <td style={{ padding: '16px', fontWeight: 'bold', color: '#16a34a' }}>
                      {p.discount_type === 'PERCENTAGE' ? `${p.discount_value}%` : `Rp ${p.discount_value.toLocaleString('id-ID')}`}
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#475569', fontSize: '0.9rem' }}>
                        <Calendar size={14} /> 
                        {p.start_date ? new Date(p.start_date).toLocaleDateString('id-ID') : '-'} 
                        {' s/d '} 
                        {p.end_date ? new Date(p.end_date).toLocaleDateString('id-ID') : '-'}
                      </div>
                    </td>
                    <td style={{ padding: '16px' }}>
                      <span style={{ 
                        padding: '4px 8px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold',
                        background: actualActive ? '#dcfce7' : '#fee2e2',
                        color: actualActive ? '#16a34a' : '#ef4444'
                      }}>
                        {isExpired ? 'KEDALUWARSA' : (isActive ? 'AKTIF' : 'NON-AKTIF')}
                      </span>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button onClick={() => togglePromoStatus(p)} title={isActive ? "Non-aktifkan" : "Aktifkan"} style={{ padding: '6px', background: '#f1f5f9', border: 'none', borderRadius: '4px', cursor: 'pointer', color: isActive ? '#f59e0b' : '#10b981' }}>
                          {isActive ? <PowerOff size={16} /> : <Power size={16} />}
                        </button>
                        <button onClick={() => handleEditPromo(p)} style={{ padding: '6px', background: '#f1f5f9', border: 'none', borderRadius: '4px', cursor: 'pointer', color: '#0ea5e9' }}>
                          <Edit size={16} />
                        </button>
                        <button onClick={() => handleDeletePromo(p.id)} style={{ padding: '6px', background: '#f1f5f9', border: 'none', borderRadius: '4px', cursor: 'pointer', color: '#ef4444' }}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
        </div>
      </div>

      {showModal && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="suite-modal-panel" style={{ background: 'white', width: '500px', borderRadius: '16px', padding: '24px' }}>
            <h3 style={{ margin: '0 0 20px' }}>{editingId ? 'Edit Promo' : 'Buat Promo Baru'}</h3>
            <form onSubmit={submitPromo}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Kode Promo</label>
                <input 
                  type="text" 
                  value={formData.promo_code} 
                  onChange={e => setFormData({...formData, promo_code: e.target.value.toUpperCase().replace(/\s+/g, '')})} 
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box', letterSpacing: '1px', fontWeight: 'bold' }} 
                  placeholder="Misal: MERDEKA20"
                  required 
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Deskripsi Promo</label>
                <input 
                  type="text" 
                  value={formData.description} 
                  onChange={e => setFormData({...formData, description: e.target.value})} 
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} 
                  placeholder="Promo kemerdekaan bulan Agustus"
                />
              </div>
              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Tipe Diskon</label>
                  <select 
                    value={formData.discount_type} 
                    onChange={e => setFormData({...formData, discount_type: e.target.value})}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  >
                    <option value="PERCENTAGE">Persen (%)</option>
                    <option value="NOMINAL">Nominal (Rp)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Nilai Diskon</label>
                  <input 
                    type="number" 
                    value={formData.discount_value} 
                    onChange={e => setFormData({...formData, discount_value: e.target.value === '' ? '' : Number(e.target.value)})} 
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} 
                    placeholder={formData.discount_type === 'PERCENTAGE' ? "Contoh: 15" : "Contoh: 20000"}
                    required 
                  />
                </div>
              </div>
              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Mulai Berlaku</label>
                  <input 
                    type="date" 
                    value={formData.start_date} 
                    onChange={e => setFormData({...formData, start_date: e.target.value})} 
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} 
                    required 
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Berakhir Pada</label>
                  <input 
                    type="date" 
                    value={formData.end_date} 
                    onChange={e => setFormData({...formData, end_date: e.target.value})} 
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} 
                    required 
                  />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>Batal</button>
                <button type="submit" disabled={actionLoading} style={{ flex: 1, padding: '12px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', cursor: actionLoading ? 'not-allowed' : 'pointer', fontWeight: 'bold', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                  {actionLoading ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : 'Simpan Promo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </NearRetailLayout>
  );
}
