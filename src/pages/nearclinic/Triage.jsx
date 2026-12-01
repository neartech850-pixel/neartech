import React, { useEffect, useState } from 'react';
import NearClinicLayout from '../../components/layout/NearClinicLayout';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import { Loader2, AlertCircle, Clock, Save, X, Activity, Stethoscope } from 'lucide-react';

export default function NearClinicTriage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Triage Form State
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);
  
  const [vitals, setVitals] = useState({
    systolic_bp: '',
    diastolic_bp: '',
    heart_rate: '',
    respiratory_rate: '',
    temperature: '',
    weight: '',
    height: '',
    oxygen_saturation: ''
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

      // Ambil antrean hari ini yang statusnya Terdaftar atau Menunggu
      const { data, error } = await supabase
        .from('nc_appointments')
        .select(`
          id,
          appointment_date,
          appointment_time,
          queue_number,
          status,
          chief_complaint,
          patient_id,
          doctor_id,
          nc_patients ( full_name, medical_record_number, gender, date_of_birth ),
          nc_staffs ( full_name )
        `)
        .eq('appointment_date', today)
        .in('status', ['Terdaftar', 'Menunggu'])
        .order('queue_number', { ascending: true });

      if (error) throw error;
      setAppointments(data || []);
    } catch (err) {
      console.error(err);
      setError(err.message || "Gagal mengambil daftar antrean.");
    } finally {
      setLoading(false);
    }
  };

  const calculateAge = (dob) => {
    if (!dob) return '-';
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const openTriageForm = async (appt) => {
    setSelectedAppt(appt);
    setFormError(null);
    setVitals({
      systolic_bp: '',
      diastolic_bp: '',
      heart_rate: '',
      respiratory_rate: '',
      temperature: '',
      weight: '',
      height: '',
      oxygen_saturation: ''
    });

    // Cek apakah sudah ada rekam medis untuk antrean ini (jika mau diedit)
    try {
      setFormLoading(true);
      const { data, error } = await supabase
        .from('nc_medical_records')
        .select('*')
        .eq('appointment_id', appt.id)
        .maybeSingle();
        
      if (data) {
        setVitals({
          systolic_bp: data.systolic_bp || '',
          diastolic_bp: data.diastolic_bp || '',
          heart_rate: data.heart_rate || '',
          respiratory_rate: data.respiratory_rate || '',
          temperature: data.temperature || '',
          weight: data.weight || '',
          height: data.height || '',
          oxygen_saturation: data.oxygen_saturation || ''
        });
      }
    } catch (err) {
      console.error("Gagal mengecek data rekam medis sebelumnya:", err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setVitals(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    
    if (!selectedAppt) return;

    try {
      setFormLoading(true);
      
      // 1. Simpan ke nc_medical_records (Upsert berdasarkan appointment_id)
      
      // Cek apakah record sudah ada
      const { data: existingRecord } = await supabase
        .from('nc_medical_records')
        .select('id')
        .eq('appointment_id', selectedAppt.id)
        .maybeSingle();

      const recordData = {
        appointment_id: selectedAppt.id,
        patient_id: selectedAppt.patient_id,
        doctor_id: selectedAppt.doctor_id,
        systolic_bp: vitals.systolic_bp ? parseInt(vitals.systolic_bp) : null,
        diastolic_bp: vitals.diastolic_bp ? parseInt(vitals.diastolic_bp) : null,
        heart_rate: vitals.heart_rate ? parseInt(vitals.heart_rate) : null,
        respiratory_rate: vitals.respiratory_rate ? parseInt(vitals.respiratory_rate) : null,
        temperature: vitals.temperature ? parseFloat(vitals.temperature) : null,
        weight: vitals.weight ? parseFloat(vitals.weight) : null,
        height: vitals.height ? parseFloat(vitals.height) : null,
        oxygen_saturation: vitals.oxygen_saturation ? parseInt(vitals.oxygen_saturation) : null,
      };

      if (existingRecord) {
        // Update
        const { error: updateError } = await supabase
          .from('nc_medical_records')
          .update(recordData)
          .eq('id', existingRecord.id);
        if (updateError) throw updateError;
      } else {
        // Insert
        const { error: insertError } = await supabase
          .from('nc_medical_records')
          .insert([recordData]);
        if (insertError) throw insertError;
      }

      // 2. Update status antrean menjadi Menunggu (jika sebelumnya Terdaftar)
      if (selectedAppt.status === 'Terdaftar') {
        const { error: statusError } = await supabase
          .from('nc_appointments')
          .update({ status: 'Menunggu' })
          .eq('id', selectedAppt.id);
          
        if (statusError) throw statusError;
      }

      // Berhasil
      setSelectedAppt(null);
      fetchAppointments();
      
    } catch (err) {
      console.error(err);
      setFormError(err.message || "Gagal menyimpan data Triage.");
    } finally {
      setFormLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      'Terdaftar': { bg: '#f1f5f9', color: '#475569' },
      'Menunggu': { bg: '#fef3c7', color: '#d97706' }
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
    <NearClinicLayout role="Perawat" userName="Perawat Jaga">
      <div style={{ padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 style={{ margin: '0 0 8px', fontSize: '1.5rem', color: '#1e293b' }}>Pemeriksaan Awal (Triage)</h2>
            <p style={{ margin: 0, color: '#64748b' }}>Pemeriksaan tanda vital pasien sebelum ditangani oleh dokter</p>
          </div>
        </div>

        <div className="dashboard-card" style={{ padding: '20px' }}>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px', color: '#64748b' }}>
              <Loader2 size={32} className="spin" style={{ animation: 'spin 1s linear infinite', marginBottom: '16px', color: '#10b981' }} />
              <p>Memuat daftar antrean...</p>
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
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>No.</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Nama Pasien</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Usia/Gender</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Keluhan Utama</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Dokter</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Status</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600', textAlign: 'right' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.length > 0 ? (
                    appointments.map(appt => (
                      <tr key={appt.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                        <td style={{ padding: '12px 16px', color: '#0f172a', fontWeight: '600', fontSize: '1.1rem' }}>
                          #{appt.queue_number}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ fontWeight: '600', color: '#0f172a' }}>{appt.nc_patients?.full_name}</div>
                          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>RM: {appt.nc_patients?.medical_record_number}</div>
                        </td>
                        <td style={{ padding: '12px 16px', color: '#475569' }}>
                          {calculateAge(appt.nc_patients?.date_of_birth)} Th / {appt.nc_patients?.gender === 'Laki-laki' ? 'L' : 'P'}
                        </td>
                        <td style={{ padding: '12px 16px', color: '#475569', fontStyle: 'italic' }}>
                          {appt.chief_complaint ? (appt.chief_complaint.length > 30 ? appt.chief_complaint.substring(0,30) + '...' : appt.chief_complaint) : '-'}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <div style={{ fontWeight: '500', color: '#0f172a' }}>Dr. {appt.nc_staffs?.full_name}</div>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          {getStatusBadge(appt.status)}
                        </td>
                        <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                          <button 
                            onClick={() => openTriageForm(appt)}
                            style={{ padding: '8px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600', display: 'inline-flex', alignItems: 'center', gap: '6px', boxShadow: '0 2px 4px rgba(16,185,129,0.2)' }}
                          >
                            <Stethoscope size={16} /> Triage
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                          <Activity size={40} style={{ opacity: 0.3 }} />
                          <p style={{ margin: 0 }}>Tidak ada antrean pasien yang perlu diperiksa (Triage) saat ini.</p>
                        </div>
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

      {/* Triage Modal Form */}
      {selectedAppt && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, padding: '20px' }}>
          <div className="suite-modal-panel" style={{ background: 'white', borderRadius: '16px', width: '100%', maxWidth: '650px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
            <div style={{ position: 'sticky', top: 0, background: 'white', padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 10 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.25rem', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Stethoscope size={20} color="#10b981" /> Pemeriksaan Tanda Vital
                </h3>
                <p style={{ margin: '4px 0 0', fontSize: '0.9rem', color: '#64748b' }}>
                  Antrean #{selectedAppt.queue_number} - {selectedAppt.nc_patients?.full_name}
                </p>
              </div>
              <button onClick={() => setSelectedAppt(null)} style={{ background: '#f1f5f9', border: 'none', cursor: 'pointer', color: '#64748b', padding: '8px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} style={{ padding: '24px' }}>
              {formError && (
                <div style={{ padding: '12px', background: '#fef2f2', border: '1px solid #fecaca', color: '#ef4444', borderRadius: '8px', fontSize: '0.9rem', marginBottom: '20px' }}>
                  <strong>Gagal: </strong> {formError}
                </div>
              )}
              
              <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '12px', marginBottom: '24px', border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 8px', fontSize: '0.95rem', color: '#334155' }}>Keluhan Utama Pasien (Dari Resepsionis)</h4>
                <p style={{ margin: 0, color: '#0f172a', fontStyle: 'italic' }}>"{selectedAppt.chief_complaint || 'Tidak ada keluhan dicatat.'}"</p>
              </div>

              {formLoading && !vitals.systolic_bp && !vitals.temperature ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
                  <Loader2 size={32} className="spin" style={{ color: '#10b981' }} />
                </div>
              ) : (
                <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                  {/* Tekanan Darah */}
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#334155' }}>Tekanan Darah (mmHg)</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <input 
                        type="number" 
                        name="systolic_bp" 
                        value={vitals.systolic_bp} 
                        onChange={handleInputChange} 
                        placeholder="Sistolik (cth: 120)" 
                        style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1rem', outlineColor: '#10b981' }} 
                      />
                      <span style={{ fontSize: '1.2rem', color: '#94a3b8', fontWeight: 'bold' }}>/</span>
                      <input 
                        type="number" 
                        name="diastolic_bp" 
                        value={vitals.diastolic_bp} 
                        onChange={handleInputChange} 
                        placeholder="Diastolik (cth: 80)" 
                        style={{ flex: 1, padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1rem', outlineColor: '#10b981' }} 
                      />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#334155' }}>Suhu Tubuh (°C)</label>
                    <input type="number" step="0.1" name="temperature" value={vitals.temperature} onChange={handleInputChange} placeholder="Cth: 36.5" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1rem', boxSizing: 'border-box', outlineColor: '#10b981' }} />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#334155' }}>Detak Jantung (bpm)</label>
                    <input type="number" name="heart_rate" value={vitals.heart_rate} onChange={handleInputChange} placeholder="Cth: 80" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1rem', boxSizing: 'border-box', outlineColor: '#10b981' }} />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#334155' }}>Laju Napas (x/menit)</label>
                    <input type="number" name="respiratory_rate" value={vitals.respiratory_rate} onChange={handleInputChange} placeholder="Cth: 20" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1rem', boxSizing: 'border-box', outlineColor: '#10b981' }} />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#334155' }}>Saturasi Oksigen (SpO2 %)</label>
                    <input type="number" name="oxygen_saturation" value={vitals.oxygen_saturation} onChange={handleInputChange} placeholder="Cth: 98" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1rem', boxSizing: 'border-box', outlineColor: '#10b981' }} />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#334155' }}>Berat Badan (kg)</label>
                    <input type="number" step="0.1" name="weight" value={vitals.weight} onChange={handleInputChange} placeholder="Cth: 65.5" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1rem', boxSizing: 'border-box', outlineColor: '#10b981' }} />
                  </div>

                  <div>
                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', fontWeight: '600', color: '#334155' }}>Tinggi Badan (cm)</label>
                    <input type="number" step="0.1" name="height" value={vitals.height} onChange={handleInputChange} placeholder="Cth: 170" style={{ width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '1rem', boxSizing: 'border-box', outlineColor: '#10b981' }} />
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '32px', paddingTop: '20px', borderTop: '1px solid #e2e8f0' }}>
                <button type="button" onClick={() => setSelectedAppt(null)} style={{ padding: '12px 20px', background: 'white', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', color: '#475569' }}>
                  Batal
                </button>
                <button type="submit" disabled={formLoading} style={{ padding: '12px 24px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', cursor: formLoading ? 'not-allowed' : 'pointer', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '8px', opacity: formLoading ? 0.7 : 1, boxShadow: '0 4px 6px -1px rgba(16,185,129,0.2)' }}>
                  {formLoading ? <Loader2 size={20} className="spin" /> : <Save size={20} />}
                  Simpan Triage
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </NearClinicLayout>
  );
}
