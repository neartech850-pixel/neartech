import React, { useEffect, useState } from 'react';
import NearClinicLayout from '../../components/layout/NearClinicLayout';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import { Search, Plus, Loader2, AlertCircle, X, Save, ChevronRight, User } from 'lucide-react';

export default function DataPasien() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);
  
  const [selectedPatient, setSelectedPatient] = useState(null);
  
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    medical_record_number: '',
    nik: '',
    full_name: '',
    date_of_birth: '',
    gender: 'Laki-laki',
    phone: '',
    blood_type: '',
    allergies: '',
    address: ''
  });

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    if (!isSupabaseConfigured) {
      setError("Supabase belum dikonfigurasi. Silakan periksa file .env Anda.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase
        .from('nc_patients')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPatients(data || []);
    } catch (err) {
      console.error(err);
      setError(err.message || "Gagal mengambil data pasien.");
    } finally {
      setLoading(false);
    }
  };

  const openDetail = (patient) => {
    setSelectedPatient(patient);
  };

  const openEdit = (patient) => {
    setEditingId(patient.id);
    setFormData({
      medical_record_number: patient.medical_record_number || '',
      nik: patient.nik || '',
      full_name: patient.full_name || '',
      date_of_birth: patient.date_of_birth || '',
      gender: patient.gender || 'Laki-laki',
      phone: patient.phone || '',
      blood_type: patient.blood_type || '',
      allergies: patient.allergies || '',
      address: patient.address || ''
    });
    setSelectedPatient(null);
    setShowForm(true);
  };

  const openAdd = () => {
    setEditingId(null);
    setFormData({
      medical_record_number: '',
      nik: '',
      full_name: '',
      date_of_birth: '',
      gender: 'Laki-laki',
      phone: '',
      blood_type: '',
      allergies: '',
      address: ''
    });
    setShowForm(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    
    if (!isSupabaseConfigured) {
      setFormError("Supabase belum dikonfigurasi.");
      return;
    }

    try {
      setFormLoading(true);
      
      let data, error;

      if (editingId) {
        // Update existing patient
        const response = await supabase
          .from('nc_patients')
          .update(formData)
          .eq('id', editingId)
          .select();
        data = response.data;
        error = response.error;
      } else {
        // Insert new patient
        const response = await supabase
          .from('nc_patients')
          .insert([formData])
          .select();
        data = response.data;
        error = response.error;
      }

      if (error) {
        if (error.code === '23505') {
          throw new Error("Nomor Rekam Medis (RM) atau NIK tersebut sudah terdaftar di sistem. Silakan gunakan yang lain.");
        }
        throw error;
      }

      if (data) {
        if (editingId) {
          setPatients(patients.map(p => p.id === editingId ? data[0] : p));
        } else {
          setPatients([data[0], ...patients]);
        }
        setShowForm(false);
      }
    } catch (err) {
      console.error(err);
      setFormError(err.message || "Gagal menyimpan data pasien.");
    } finally {
      setFormLoading(false);
    }
  };

  const filteredPatients = patients.filter(p => 
    p.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.medical_record_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.nik?.includes(searchTerm)
  );

  return (
    <NearClinicLayout role="Admin" userName="Manajer Klinik">
      <div style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 style={{ margin: '0 0 8px', fontSize: '1.5rem', color: '#1e293b' }}>Data Pasien</h2>
            <p style={{ margin: 0, color: '#64748b' }}>Kelola daftar pasien dan rekam medis dasar</p>
          </div>
          <button 
            onClick={openAdd}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}
          >
            <Plus size={18} /> Pasien Baru
          </button>
        </div>

        <div className="dashboard-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', gap: '16px', marginBottom: '20px' }}>
            <div style={{ position: 'relative', flex: 1, maxWidth: '400px' }}>
              <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input 
                type="text" 
                placeholder="Cari nama, No. RM, atau NIK..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '100%', padding: '10px 10px 10px 40px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px', color: '#64748b' }}>
              <Loader2 size={32} className="spin" style={{ animation: 'spin 1s linear infinite', marginBottom: '16px', color: '#10b981' }} />
              <p>Memuat data pasien...</p>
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
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>No. RM</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>NIK</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Nama Pasien</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>L/P</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Telepon</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPatients.length > 0 ? (
                    filteredPatients.map(patient => (
                      <tr key={patient.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '12px 16px', color: '#0f172a', fontWeight: '500' }}>{patient.medical_record_number}</td>
                        <td style={{ padding: '12px 16px', color: '#64748b' }}>{patient.nik}</td>
                        <td style={{ padding: '12px 16px', color: '#0f172a' }}>{patient.full_name}</td>
                        <td style={{ padding: '12px 16px', color: '#64748b' }}>{patient.gender === 'Laki-laki' ? 'L' : 'P'}</td>
                        <td style={{ padding: '12px 16px', color: '#64748b' }}>{patient.phone || '-'}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <button 
                            onClick={() => openDetail(patient)}
                            style={{ padding: '6px 12px', background: '#f1f5f9', color: '#3b82f6', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '4px' }}
                          >
                            Detail <ChevronRight size={14} />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                        Tidak ada data pasien ditemukan.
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

      {/* Modal Form Tambah / Edit Pasien */}
      {showForm && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div className="suite-modal-panel" style={{ background: 'white', borderRadius: '12px', width: '100%', maxWidth: '600px', padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>{editingId ? 'Edit Data Pasien' : 'Tambah Pasien Baru'}</h3>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {formError && (
                <div style={{ padding: '12px', background: '#fef2f2', border: '1px solid #fecaca', color: '#ef4444', borderRadius: '8px', fontSize: '0.9rem' }}>
                  <strong>Gagal Menyimpan: </strong> {formError}
                </div>
              )}
              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: '500' }}>No. Rekam Medis *</label>
                  <input type="text" name="medical_record_number" value={formData.medical_record_number} onChange={handleInputChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', background: editingId ? '#f8fafc' : 'white' }} placeholder="RM-00123" readOnly={!!editingId} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: '500' }}>NIK (KTP) *</label>
                  <input type="text" name="nik" value={formData.nik} onChange={handleInputChange} required maxLength={16} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} placeholder="16 digit NIK" />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: '500' }}>Nama Lengkap Pasien *</label>
                <input type="text" name="full_name" value={formData.full_name} onChange={handleInputChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} placeholder="Nama Sesuai KTP" />
              </div>

              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: '500' }}>Tanggal Lahir *</label>
                  <input type="date" name="date_of_birth" value={formData.date_of_birth} onChange={handleInputChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: '500' }}>Jenis Kelamin *</label>
                  <select name="gender" value={formData.gender} onChange={handleInputChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', background: 'white' }}>
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
              </div>

              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: '500' }}>Nomor Telepon / WhatsApp</label>
                  <input type="text" name="phone" value={formData.phone} onChange={handleInputChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} placeholder="08123456789" />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: '500' }}>Golongan Darah</label>
                  <select name="blood_type" value={formData.blood_type} onChange={handleInputChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', background: 'white' }}>
                    <option value="">Belum Diketahui</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="AB">AB</option>
                    <option value="O">O</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: '500' }}>Alergi (Opsional)</label>
                <input type="text" name="allergies" value={formData.allergies} onChange={handleInputChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} placeholder="Misal: Amoxicillin, Seafood" />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: '500' }}>Alamat</label>
                <textarea name="address" value={formData.address} onChange={handleInputChange} rows="2" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', resize: 'vertical' }} placeholder="Alamat lengkap..."></textarea>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                <button type="button" onClick={() => setShowForm(false)} style={{ padding: '10px 16px', background: 'white', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' }}>
                  Batal
                </button>
                <button type="submit" disabled={formLoading} style={{ padding: '10px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', cursor: formLoading ? 'not-allowed' : 'pointer', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  {formLoading ? <Loader2 size={18} className="spin" /> : <Save size={18} />}
                  {editingId ? 'Simpan Perubahan' : 'Simpan Pasien'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Detail Pasien */}
      {selectedPatient && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div className="suite-modal-panel" style={{ background: 'white', borderRadius: '12px', width: '100%', maxWidth: '500px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <User size={20} color="#10b981" /> Detail Pasien
              </h3>
              <button onClick={() => setSelectedPatient(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={24} />
              </button>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
              <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px' }}>
                <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Nama Pasien</div>
                    <div style={{ fontWeight: '600', fontSize: '1.1rem', color: '#0f172a' }}>{selectedPatient.full_name}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Jenis Kelamin</div>
                    <div style={{ fontWeight: '600', color: '#0f172a' }}>{selectedPatient.gender}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>No. Rekam Medis (RM)</div>
                    <div style={{ fontWeight: '600', color: '#3b82f6' }}>{selectedPatient.medical_record_number}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>NIK</div>
                    <div style={{ fontWeight: '600', color: '#0f172a' }}>{selectedPatient.nik}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Tanggal Lahir</div>
                    <div style={{ fontWeight: '600', color: '#0f172a' }}>{new Date(selectedPatient.date_of_birth).toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric'})}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>No. HP / WhatsApp</div>
                    <div style={{ fontWeight: '600', color: '#0f172a' }}>{selectedPatient.phone || '-'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Golongan Darah</div>
                    <div style={{ fontWeight: '600', color: '#ef4444' }}>{selectedPatient.blood_type || 'Belum diketahui'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Alergi</div>
                    <div style={{ fontWeight: '600', color: selectedPatient.allergies ? '#ef4444' : '#0f172a' }}>{selectedPatient.allergies || 'Tidak ada'}</div>
                  </div>
                </div>
                
                <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Alamat</div>
                  <div style={{ fontWeight: '500', color: '#0f172a', marginTop: '4px' }}>{selectedPatient.address || 'Alamat belum diinput'}</div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
              <button onClick={() => openEdit(selectedPatient)} style={{ padding: '8px 16px', background: 'white', color: '#3b82f6', border: '1px solid #3b82f6', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' }}>
                Edit Data
              </button>
              <button onClick={() => setSelectedPatient(null)} style={{ padding: '8px 16px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' }}>
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </NearClinicLayout>
  );
}
