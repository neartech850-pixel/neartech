import React, { useEffect, useState } from 'react';
import NearClinicLayout from '../../components/layout/NearClinicLayout';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import { Search, Plus, Loader2, AlertCircle, Edit, Trash2, X } from 'lucide-react';

export default function DataDokter() {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [currentDoctor, setCurrentDoctor] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    full_name: '',
    specialization: '',
    email: '',
    phone: '',
    department_id: '',
    license_number: '',
    consultation_fee: 0,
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
      
      // Fetch departments for dropdown
      const { data: deptData, error: deptError } = await supabase
        .from('nc_departments')
        .select('id, name');
      if (!deptError && deptData) setDepartments(deptData);

      // Fetch doctors
      const { data, error } = await supabase
        .from('nc_staffs')
        .select('*, nc_departments(name)')
        .eq('role', 'Dokter')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDoctors(data || []);
    } catch (err) {
      setError(err.message || "Gagal mengambil data dokter.");
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setCurrentDoctor(null);
    setFormData({
      full_name: '',
      specialization: '',
      email: '',
      phone: '',
      department_id: '',
      license_number: '',
      consultation_fee: 0,
      is_active: true
    });
    setIsModalOpen(true);
  };

  const openEditModal = (doc) => {
    setCurrentDoctor(doc);
    setFormData({
      full_name: doc.full_name || '',
      specialization: doc.specialization || '',
      email: doc.email || '',
      phone: doc.phone || '',
      department_id: doc.department_id || '',
      license_number: doc.license_number || '',
      consultation_fee: doc.consultation_fee || 0,
      is_active: doc.is_active
    });
    setIsModalOpen(true);
  };

  const openDeleteModal = (doc) => {
    setCurrentDoctor(doc);
    setIsDeleteModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload = {
        role: 'Dokter',
        ...formData
      };

      if (currentDoctor) {
        // Update
        const { error } = await supabase
          .from('nc_staffs')
          .update(payload)
          .eq('id', currentDoctor.id);
        if (error) throw error;
      } else {
        // Create
        const { error } = await supabase
          .from('nc_staffs')
          .insert([payload]);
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
        .from('nc_staffs')
        .delete()
        .eq('id', currentDoctor.id);
      
      if (error) throw error;
      
      setIsDeleteModalOpen(false);
      fetchData();
    } catch (err) {
      alert("Error: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredDoctors = doctors.filter(d => 
    d.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.specialization?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <NearClinicLayout role="Admin" userName="Manajer Klinik">
      <div style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 style={{ margin: '0 0 8px', fontSize: '1.5rem', color: '#1e293b' }}>Data Dokter</h2>
            <p style={{ margin: 0, color: '#64748b' }}>Kelola daftar dokter dan spesialisasi</p>
          </div>
          <button onClick={openAddModal} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}>
            <Plus size={18} /> Tambah Dokter
          </button>
        </div>

        <div className="dashboard-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
            <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input 
                type="text" 
                placeholder="Cari nama atau spesialisasi..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '100%', padding: '10px 10px 10px 40px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px', color: '#64748b' }}>
              <Loader2 size={32} className="spin" style={{ animation: 'spin 1s linear infinite', marginBottom: '16px', color: '#10b981' }} />
              <p>Memuat data dokter...</p>
            </div>
          ) : error ? (
            <div style={{ display: 'flex', gap: '12px', padding: '16px', background: '#fef2f2', color: '#ef4444', borderRadius: '8px', alignItems: 'center' }}>
              <AlertCircle size={20} />
              <p style={{ margin: 0 }}>{error}</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
              <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Nama Dokter</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Spesialisasi</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Poliklinik</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>SIP</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Status</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDoctors.length > 0 ? (
                    filteredDoctors.map(doc => (
                      <tr key={doc.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '12px 16px', color: '#0f172a', fontWeight: '500' }}>{doc.full_name}</td>
                        <td style={{ padding: '12px 16px', color: '#64748b' }}>{doc.specialization || '-'}</td>
                        <td style={{ padding: '12px 16px', color: '#64748b' }}>{doc.nc_departments?.name || '-'}</td>
                        <td style={{ padding: '12px 16px', color: '#64748b' }}>{doc.license_number || '-'}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600', backgroundColor: doc.is_active ? '#dcfce7' : '#fee2e2', color: doc.is_active ? '#16a34a' : '#ef4444' }}>
                            {doc.is_active ? 'Aktif' : 'Non-aktif'}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button onClick={() => openEditModal(doc)} style={{ padding: '6px', background: '#f1f5f9', color: '#3b82f6', border: 'none', borderRadius: '6px', cursor: 'pointer' }} title="Edit">
                              <Edit size={16} />
                            </button>
                            <button onClick={() => openDeleteModal(doc)} style={{ padding: '6px', background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '6px', cursor: 'pointer' }} title="Hapus">
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                        Tidak ada data dokter ditemukan.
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
          <div className="suite-modal-panel" style={{ background: 'white', padding: '24px', borderRadius: '12px', width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{currentDoctor ? 'Edit Dokter' : 'Tambah Dokter'}</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Nama Lengkap</label>
                <input required type="text" value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Spesialisasi</label>
                <input required type="text" value={formData.specialization} onChange={(e) => setFormData({...formData, specialization: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
              </div>
              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Email</label>
                  <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Telepon</label>
                  <input type="text" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                </div>
              </div>
              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Poliklinik</label>
                  <select value={formData.department_id} onChange={(e) => setFormData({...formData, department_id: e.target.value || null})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}>
                    <option value="">Pilih Poli...</option>
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>No SIP/STR</label>
                  <input type="text" value={formData.license_number} onChange={(e) => setFormData({...formData, license_number: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                </div>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Tarif Konsultasi (Rp)</label>
                <input type="number" min="0" value={formData.consultation_fee} onChange={(e) => setFormData({...formData, consultation_fee: parseInt(e.target.value) || 0})} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input type="checkbox" id="isActive" checked={formData.is_active} onChange={(e) => setFormData({...formData, is_active: e.target.checked})} />
                <label htmlFor="isActive" style={{ fontWeight: '500', fontSize: '0.9rem' }}>Dokter Aktif</label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ padding: '10px 16px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}>Batal</button>
                <button type="submit" disabled={isSubmitting} style={{ padding: '10px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', opacity: isSubmitting ? 0.7 : 1 }}>
                  {isSubmitting ? <Loader2 size={16} className="spin" /> : null} Simpan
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
            <h3 style={{ margin: '0 0 16px', fontSize: '1.25rem' }}>Hapus Dokter</h3>
            <p style={{ margin: '0 0 24px', color: '#64748b' }}>Apakah Anda yakin ingin menghapus data dokter <strong>{currentDoctor?.full_name}</strong>? Tindakan ini tidak dapat dibatalkan.</p>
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
