import React, { useEffect, useState } from 'react';
import NearClinicLayout from '../../components/layout/NearClinicLayout';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import { Calendar as CalendarIcon, Loader2, AlertCircle, Clock, Plus, X, Save, Edit, ChevronRight } from 'lucide-react';

export default function JadwalTemu() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form State
  const [showForm, setShowForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);
  
  // Detail Modal State
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [updateLoading, setUpdateLoading] = useState(false);
  
  // Data for Dropdowns
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  
  const [formData, setFormData] = useState({
    patient_id: '',
    doctor_id: '',
    appointment_date: new Date().toISOString().split('T')[0],
    appointment_time: '08:00',
    patient_type: 'Umum',
    chief_complaint: ''
  });

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    if (!isSupabaseConfigured) {
      setError("Supabase belum dikonfigurasi.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const today = new Date().toISOString().split('T')[0];

      // Ambil data janji temu hari ini beserta data relasinya (pasien dan dokter)
      const { data, error } = await supabase
        .from('nc_appointments')
        .select(`
          id,
          appointment_date,
          appointment_time,
          queue_number,
          status,
          chief_complaint,
          patient_type,
          nc_patients ( full_name, medical_record_number, phone, blood_type ),
          nc_staffs ( full_name, specialization )
        `)
        .eq('appointment_date', today)
        .order('queue_number', { ascending: true });

      if (error) throw error;
      setAppointments(data || []);
    } catch (err) {
      console.error(err);
      setError(err.message || "Gagal mengambil jadwal temu.");
    } finally {
      setLoading(false);
    }
  };

  const openForm = async () => {
    setShowForm(true);
    setFormError(null);
    if (patients.length === 0) {
      // Ambil daftar pasien dan dokter untuk form
      const { data: pData } = await supabase.from('nc_patients').select('id, full_name, medical_record_number').order('full_name');
      const { data: dData } = await supabase.from('nc_staffs').select('id, full_name, specialization').eq('role', 'Dokter').order('full_name');
      
      setPatients(pData || []);
      setDoctors(dData || []);
      
      if (pData?.length > 0 && dData?.length > 0) {
        setFormData(prev => ({ ...prev, patient_id: pData[0].id, doctor_id: dData[0].id }));
      }
    }
  };

  const openDetail = (appt) => {
    setSelectedAppt(appt);
  };

  const updateStatus = async (newStatus) => {
    if (!selectedAppt) return;
    try {
      setUpdateLoading(true);
      const { error } = await supabase
        .from('nc_appointments')
        .update({ status: newStatus })
        .eq('id', selectedAppt.id);
        
      if (error) throw error;
      
      setSelectedAppt(prev => ({ ...prev, status: newStatus }));
      fetchAppointments();
    } catch (err) {
      alert("Gagal mengupdate status: " + err.message);
    } finally {
      setUpdateLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    
    if (!formData.patient_id || !formData.doctor_id) {
      setFormError("Silakan pilih pasien dan dokter. Jika kosong, pastikan data Pasien dan Dokter sudah ditambahkan di menu lain.");
      return;
    }

    try {
      setFormLoading(true);
      
      // Hitung nomor antrean berikutnya untuk hari yang dipilih
      const { count, error: countError } = await supabase
        .from('nc_appointments')
        .select('*', { count: 'exact', head: true })
        .eq('appointment_date', formData.appointment_date);
        
      if (countError) throw countError;
      
      const nextQueue = (count || 0) + 1;

      const { data, error } = await supabase
        .from('nc_appointments')
        .insert([{
          ...formData,
          queue_number: nextQueue,
          status: 'Terdaftar'
        }])
        .select();

      if (error) throw error;

      if (data) {
        setShowForm(false);
        // Jika jadwal untuk hari ini, muat ulang daftar
        if (formData.appointment_date === new Date().toISOString().split('T')[0]) {
          fetchAppointments();
        } else {
          alert(`Jadwal berhasil dibuat untuk tanggal ${formData.appointment_date} dengan No. Antrean #${nextQueue}`);
        }
      }
    } catch (err) {
      console.error(err);
      setFormError(err.message || "Gagal membuat jadwal baru.");
    } finally {
      setFormLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      'Terdaftar': { bg: '#f1f5f9', color: '#475569' },
      'Menunggu': { bg: '#fef3c7', color: '#d97706' },
      'Diperiksa': { bg: '#e0f2fe', color: '#0284c7' },
      'Selesai': { bg: '#dcfce7', color: '#16a34a' },
      'Batal': { bg: '#fee2e2', color: '#ef4444' }
    };
    const style = styles[status] || styles['Terdaftar'];
    return (
      <span style={{ 
        padding: '4px 12px', 
        borderRadius: '20px', 
        fontSize: '0.8rem', 
        fontWeight: '600',
        backgroundColor: style.bg,
        color: style.color
      }}>
        {status}
      </span>
    );
  };

  return (
    <NearClinicLayout role="Admin" userName="Manajer Klinik">
      <div style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 style={{ margin: '0 0 8px', fontSize: '1.5rem', color: '#1e293b' }}>Jadwal Temu Hari Ini</h2>
            <p style={{ margin: 0, color: '#64748b' }}>Pantau antrean pasien dan jadwal periksa dokter</p>
          </div>
          <button 
            onClick={openForm}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}
          >
            <Plus size={18} /> Buat Jadwal
          </button>
        </div>

        <div className="dashboard-card" style={{ padding: '20px' }}>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px', color: '#64748b' }}>
              <Loader2 size={32} className="spin" style={{ animation: 'spin 1s linear infinite', marginBottom: '16px', color: '#10b981' }} />
              <p>Memuat antrean hari ini...</p>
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
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>No. Antrean</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Jam</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Nama Pasien</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Dokter</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Status</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.length > 0 ? (
                    appointments.map(appt => (
                      <tr key={appt.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '12px 16px', color: '#0f172a', fontWeight: '600', fontSize: '1.1rem' }}>
                          #{appt.queue_number}
                        </td>
                        <td style={{ padding: '12px 16px', color: '#64748b' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Clock size={14} /> {appt.appointment_time || '-'}
                          </div>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ fontWeight: '500', color: '#0f172a' }}>{appt.nc_patients?.full_name || 'Pasien Tidak Ditemukan'}</div>
                          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>RM: {appt.nc_patients?.medical_record_number || '-'}</div>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ fontWeight: '500', color: '#0f172a' }}>{appt.nc_staffs?.full_name || '-'}</div>
                          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>{appt.nc_staffs?.specialization || '-'}</div>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          {getStatusBadge(appt.status)}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <button 
                            onClick={() => openDetail(appt)}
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
                        Tidak ada jadwal temu untuk hari ini.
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

      {/* Modal Form Tambah Jadwal */}
      {showForm && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div className="suite-modal-panel" style={{ background: 'white', borderRadius: '12px', width: '100%', maxWidth: '600px', padding: '24px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem' }}>Buat Jadwal & Antrean Baru</h3>
              <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {formError && (
                <div style={{ padding: '12px', background: '#fef2f2', border: '1px solid #fecaca', color: '#ef4444', borderRadius: '8px', fontSize: '0.9rem' }}>
                  <strong>Gagal: </strong> {formError}
                </div>
              )}
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: '500' }}>Pilih Pasien *</label>
                  <select name="patient_id" value={formData.patient_id} onChange={handleInputChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', background: 'white' }}>
                    {patients.length === 0 && <option value="">(Belum ada data pasien)</option>}
                    {patients.map(p => (
                      <option key={p.id} value={p.id}>{p.medical_record_number} - {p.full_name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: '500' }}>Dokter Tujuan *</label>
                  <select name="doctor_id" value={formData.doctor_id} onChange={handleInputChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', background: 'white' }}>
                    {doctors.length === 0 && <option value="">(Belum ada data dokter)</option>}
                    {doctors.map(d => (
                      <option key={d.id} value={d.id}>Dr. {d.full_name} ({d.specialization || 'Umum'})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: '500' }}>Tanggal Periksa *</label>
                  <input type="date" name="appointment_date" value={formData.appointment_date} onChange={handleInputChange} required style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: '500' }}>Jam Estimasi</label>
                  <input type="time" name="appointment_time" value={formData.appointment_time} onChange={handleInputChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: '500' }}>Tipe Pasien</label>
                  <select name="patient_type" value={formData.patient_type} onChange={handleInputChange} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', background: 'white' }}>
                    <option value="Umum">Umum</option>
                    <option value="BPJS">BPJS</option>
                    <option value="Asuransi">Asuransi Swasta</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.9rem', fontWeight: '500' }}>Keluhan Utama (Opsional)</label>
                  <textarea name="chief_complaint" value={formData.chief_complaint} onChange={handleInputChange} rows="2" style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', boxSizing: 'border-box', resize: 'vertical' }} placeholder="Misal: Demam 3 hari..."></textarea>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '16px' }}>
                <button type="button" onClick={() => setShowForm(false)} style={{ padding: '10px 16px', background: 'white', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' }}>
                  Batal
                </button>
                <button type="submit" disabled={formLoading || patients.length === 0 || doctors.length === 0} style={{ padding: '10px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', cursor: (formLoading || patients.length === 0 || doctors.length === 0) ? 'not-allowed' : 'pointer', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px', opacity: (patients.length === 0 || doctors.length === 0) ? 0.5 : 1 }}>
                  {formLoading ? <Loader2 size={18} className="spin" /> : <Save size={18} />}
                  Buat Antrean
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedAppt && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
          <div className="suite-modal-panel" style={{ background: 'white', borderRadius: '12px', width: '100%', maxWidth: '500px', padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ margin: 0, fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                Detail Antrean <span style={{ color: '#3b82f6' }}>#{selectedAppt.queue_number}</span>
              </h3>
              <button onClick={() => setSelectedAppt(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={24} />
              </button>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
              <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px' }}>
                <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Nama Pasien</div>
                    <div style={{ fontWeight: '600' }}>{selectedAppt.nc_patients?.full_name}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>No. Rekam Medis</div>
                    <div style={{ fontWeight: '600' }}>{selectedAppt.nc_patients?.medical_record_number}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Tipe Pasien</div>
                    <div style={{ fontWeight: '600' }}>{selectedAppt.patient_type || '-'}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>No HP</div>
                    <div style={{ fontWeight: '600' }}>{selectedAppt.nc_patients?.phone || '-'}</div>
                  </div>
                </div>
                
                <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #e2e8f0' }}>
                  <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Keluhan Utama</div>
                  <div style={{ fontStyle: 'italic', marginTop: '4px' }}>{selectedAppt.chief_complaint || 'Tidak ada keluhan yang dicatat.'}</div>
                </div>
              </div>

              <div style={{ border: '1px solid #e2e8f0', padding: '16px', borderRadius: '8px' }}>
                <h4 style={{ margin: '0 0 12px', fontSize: '1rem' }}>Pemeriksaan</h4>
                <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Dokter</div>
                    <div style={{ fontWeight: '600' }}>Dr. {selectedAppt.nc_staffs?.full_name}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Status Saat Ini</div>
                    <div style={{ marginTop: '4px' }}>{getStatusBadge(selectedAppt.status)}</div>
                  </div>
                </div>
              </div>

              <div>
                <h4 style={{ margin: '0 0 8px', fontSize: '0.9rem', color: '#64748b' }}>Update Status Antrean:</h4>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {['Terdaftar', 'Menunggu', 'Diperiksa', 'Selesai', 'Batal'].map(status => (
                    <button 
                      key={status}
                      onClick={() => updateStatus(status)}
                      disabled={updateLoading || selectedAppt.status === status}
                      style={{ 
                        padding: '6px 12px', 
                        borderRadius: '20px', 
                        border: '1px solid',
                        borderColor: selectedAppt.status === status ? 'transparent' : '#cbd5e1',
                        background: selectedAppt.status === status ? '#3b82f6' : 'white',
                        color: selectedAppt.status === status ? 'white' : '#475569',
                        cursor: (updateLoading || selectedAppt.status === status) ? 'default' : 'pointer',
                        fontSize: '0.85rem',
                        fontWeight: '500',
                        opacity: updateLoading ? 0.7 : 1
                      }}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setSelectedAppt(null)} style={{ padding: '8px 16px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' }}>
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

