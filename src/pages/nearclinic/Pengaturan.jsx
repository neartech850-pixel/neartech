import React, { useEffect, useState } from 'react';
import NearClinicLayout from '../../components/layout/NearClinicLayout';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import { Settings, Plus, Loader2, AlertCircle, Edit, Trash2, X } from 'lucide-react';

export default function Pengaturan() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentDept, setCurrentDept] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    is_active: true
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    if (!isSupabaseConfigured) {
      setError("Supabase belum dikonfigurasi.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('nc_departments')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      setDepartments(data || []);
    } catch (err) {
      setError(err.message || "Gagal mengambil data poliklinik.");
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setCurrentDept(null);
    setFormData({
      name: '',
      description: '',
      is_active: true
    });
    setIsModalOpen(true);
  };

  const openEditModal = (dept) => {
    setCurrentDept(dept);
    setFormData({
      name: dept.name,
      description: dept.description || '',
      is_active: dept.is_active
    });
    setIsModalOpen(true);
  };

  const openDeleteModal = (dept) => {
    setCurrentDept(dept);
    setIsDeleteModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (currentDept) {
        const { error } = await supabase
          .from('nc_departments')
          .update(formData)
          .eq('id', currentDept.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('nc_departments')
          .insert([formData]);
        if (error) throw error;
      }

      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('nc_departments')
        .delete()
        .eq('id', currentDept.id);
      
      if (error) throw error;
      
      setIsDeleteModalOpen(false);
      fetchData();
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <NearClinicLayout role="Admin" userName="Manajer Klinik">
      <div style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 style={{ margin: '0 0 8px', fontSize: '1.5rem', color: '#1e293b' }}>Pengaturan Poliklinik</h2>
            <p style={{ margin: 0, color: '#64748b' }}>Kelola data master poliklinik dan departemen</p>
          </div>
          <button onClick={openAddModal} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}>
            <Plus size={18} /> Tambah Poliklinik
          </button>
        </div>

        <div className="dashboard-card" style={{ padding: '20px', maxWidth: '800px' }}>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px', color: '#64748b' }}>
              <Loader2 size={32} className="spin" style={{ animation: 'spin 1s linear infinite', marginBottom: '16px', color: '#10b981' }} />
              <p>Memuat pengaturan...</p>
            </div>
          ) : error ? (
            <div style={{ display: 'flex', gap: '12px', padding: '16px', background: '#fef2f2', color: '#ef4444', borderRadius: '8px', alignItems: 'center' }}>
              <AlertCircle size={20} />
              <p style={{ margin: 0 }}>{error}</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Nama Poliklinik</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Deskripsi</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Status</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {departments.length > 0 ? (
                    departments.map(dept => (
                      <tr key={dept.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '12px 16px', color: '#0f172a', fontWeight: '500' }}>{dept.name}</td>
                        <td style={{ padding: '12px 16px', color: '#64748b' }}>{dept.description || '-'}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ 
                            padding: '4px 10px', 
                            borderRadius: '20px', 
                            fontSize: '0.8rem', 
                            fontWeight: '600', 
                            backgroundColor: dept.is_active ? '#dcfce7' : '#fee2e2', 
                            color: dept.is_active ? '#16a34a' : '#ef4444' 
                          }}>
                            {dept.is_active ? 'Aktif' : 'Non-aktif'}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button onClick={() => openEditModal(dept)} style={{ padding: '6px', background: '#f1f5f9', color: '#3b82f6', border: 'none', borderRadius: '6px', cursor: 'pointer' }} title="Edit">
                              <Edit size={16} />
                            </button>
                            <button onClick={() => openDeleteModal(dept)} style={{ padding: '6px', background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '6px', cursor: 'pointer' }} title="Hapus">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                        Belum ada data poliklinik.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {isModalOpen && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div className="suite-modal-panel" style={{ background: 'white', padding: '24px', borderRadius: '12px', width: '100%', maxWidth: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Settings size={20} color="#10b981"/> {currentDept ? 'Edit Poliklinik' : 'Tambah Poliklinik'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Nama Poliklinik</label>
                <input required type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
              </div>
              
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Deskripsi</label>
                <textarea rows="3" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', resize: 'vertical' }} />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input type="checkbox" id="isActive" checked={formData.is_active} onChange={(e) => setFormData({...formData, is_active: e.target.checked})} />
                <label htmlFor="isActive" style={{ fontWeight: '500', fontSize: '0.9rem' }}>Poli Aktif (Terbuka untuk pendaftaran)</label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px', borderTop: '1px solid #e2e8f0', paddingTop: '16px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '10px 16px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}>Batal</button>
                <button type="submit" disabled={isSubmitting} style={{ padding: '10px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', opacity: isSubmitting ? 0.7 : 1 }}>
                  {isSubmitting ? <Loader2 size={16} className="spin" /> : null} Simpan Data
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE MODAL */}
      {isDeleteModalOpen && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div className="suite-modal-panel" style={{ background: 'white', padding: '24px', borderRadius: '12px', width: '100%', maxWidth: '400px' }}>
            <h3 style={{ margin: '0 0 16px', fontSize: '1.25rem' }}>Hapus Poliklinik</h3>
            <p style={{ margin: '0 0 24px', color: '#64748b' }}>Apakah Anda yakin ingin menghapus <strong>{currentDept?.name}</strong>? Tindakan ini tidak dapat dibatalkan.</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button onClick={() => setIsDeleteModalOpen(false)} style={{ padding: '10px 16px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}>Batal</button>
              <button onClick={handleDelete} disabled={isSubmitting} style={{ padding: '10px 16px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                {isSubmitting ? <Loader2 size={16} className="spin" /> : null} Hapus
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </NearClinicLayout>
  );
}
