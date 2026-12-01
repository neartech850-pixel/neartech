import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';
import { LogOut, Activity, Calendar, Clock, FileText, User, ChevronRight, Loader2, AlertCircle } from 'lucide-react';
import '../../../components/layout/SuiteLayout.css';

export default function DashboardPasien() {
  const navigate = useNavigate();
  const [patientId, setPatientId] = useState(null);
  const [patientData, setPatientData] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const role = localStorage.getItem('nearclinic_role');
    const id = localStorage.getItem('nearclinic_patient_id');
    
    if (role !== 'Pasien' || !id) {
      navigate('/nearclinic/portal-pasien/login');
      return;
    }
    
    setPatientId(id);
    fetchDashboardData(id);
  }, [navigate]);

  const fetchDashboardData = async (id) => {
    if (!isSupabaseConfigured) {
      setError("Supabase belum dikonfigurasi.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      
      // 1. Fetch Patient Info
      const { data: pData, error: pError } = await supabase
        .from('nc_patients')
        .select('*')
        .eq('id', id)
        .single();
      
      if (pError) throw pError;
      setPatientData(pData);

      // 2. Fetch Appointments
      const { data: aData, error: aError } = await supabase
        .from('nc_appointments')
        .select(`
          id, appointment_date, appointment_time, queue_number, status, chief_complaint,
          nc_staffs ( full_name, specialization )
        `)
        .eq('patient_id', id)
        .order('appointment_date', { ascending: false });

      if (!aError && aData) setAppointments(aData);

      // 3. Fetch Medical Records (untuk riwayat pemeriksaan)
      const { data: mData, error: mError } = await supabase
        .from('nc_medical_records')
        .select(`
          id, created_at, subjective, objective, assessment, plan,
          nc_staffs ( full_name )
        `)
        .eq('patient_id', id)
        .order('created_at', { ascending: false });

      if (!mError && mData) setMedicalRecords(mData);

    } catch (err) {
      console.error(err);
      setError("Gagal memuat data dashboard pasien.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('nearclinic_role');
    localStorage.removeItem('nearclinic_patient_id');
    localStorage.removeItem('nearclinic_patient_rm');
    localStorage.removeItem('nearclinic_name');
    navigate('/nearclinic/portal-pasien/login');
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
      <span style={{ padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600', backgroundColor: style.bg, color: style.color }}>
        {status}
      </span>
    );
  };

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', color: '#3b82f6' }}>
        <Loader2 size={48} className="spin" style={{ marginBottom: '16px', animation: 'spin 1s linear infinite' }} />
        <h2 style={{ color: '#1e293b' }}>Memuat Data Pasien...</h2>
        <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // Pisahkan antrean aktif (hari ini / masa depan) dengan riwayat
  const today = new Date().toISOString().split('T')[0];
  const activeAppointments = appointments.filter(a => a.appointment_date >= today && !['Selesai', 'Batal'].includes(a.status));
  const pastAppointments = appointments.filter(a => a.appointment_date < today || ['Selesai', 'Batal'].includes(a.status));

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: "'Inter', sans-serif" }}>
      {/* Header */}
      <header style={{ background: '#3b82f6', color: 'white', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ background: 'rgba(255,255,255,0.2)', padding: '8px', borderRadius: '8px' }}>
            <Activity size={24} />
          </div>
          <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '600' }}>Portal Pasien NearClinic</h1>
        </div>
        <button onClick={handleLogout} style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', transition: 'all 0.2s' }}>
          <LogOut size={18} /> Keluar
        </button>
      </header>

      <main style={{ maxWidth: '1000px', margin: '0 auto', padding: '32px 24px' }}>
        
        {/* Kartu Identitas Pasien */}
        <div style={{ background: 'white', borderRadius: '16px', padding: '24px', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)', marginBottom: '32px', display: 'flex', gap: '24px', alignItems: 'center' }}>
          <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#eff6ff', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem' }}>
            <User size={40} />
          </div>
          <div>
            <h2 style={{ margin: '0 0 4px', fontSize: '1.8rem', color: '#0f172a' }}>{patientData?.full_name}</h2>
            <div style={{ display: 'flex', gap: '16px', color: '#64748b', fontSize: '0.95rem' }}>
              <span><strong>No. RM:</strong> {patientData?.medical_record_number}</span>
              <span>•</span>
              <span><strong>Gol. Darah:</strong> {patientData?.blood_type || '-'}</span>
              <span>•</span>
              <span><strong>Alergi:</strong> <span style={{ color: patientData?.allergies ? '#ef4444' : 'inherit' }}>{patientData?.allergies || 'Tidak ada'}</span></span>
            </div>
          </div>
        </div>

        {error && (
          <div style={{ padding: '16px', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={20} /> {error}
          </div>
        )}

        <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', alignItems: 'start' }}>
          
          {/* Kolom Kiri: Antrean Aktif */}
          <div>
            <h3 style={{ fontSize: '1.2rem', color: '#1e293b', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={20} color="#3b82f6" /> Jadwal Temu & Antrean Anda
            </h3>
            
            {activeAppointments.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {activeAppointments.map(appt => (
                  <div key={appt.id} style={{ background: 'white', borderRadius: '12px', padding: '20px', borderLeft: '4px solid #3b82f6', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                      <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: '500' }}>
                        {new Date(appt.appointment_date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                      </span>
                      {getStatusBadge(appt.status)}
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '16px' }}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '0.8rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '1px' }}>No. Antrean</div>
                        <div style={{ fontSize: '2.5rem', fontWeight: '700', color: '#3b82f6', lineHeight: '1' }}>{appt.queue_number}</div>
                      </div>
                      <div style={{ width: '1px', height: '40px', background: '#e2e8f0' }}></div>
                      <div>
                        <div style={{ fontWeight: '600', color: '#0f172a', fontSize: '1.1rem' }}>Dr. {appt.nc_staffs?.full_name}</div>
                        <div style={{ color: '#64748b', fontSize: '0.9rem' }}>Poli {appt.nc_staffs?.specialization || 'Umum'}</div>
                        <div style={{ color: '#64748b', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                          <Clock size={14} /> Estimasi: {appt.appointment_time || '-'}
                        </div>
                        {appt.chief_complaint && (
                          <div style={{ marginTop: '12px', padding: '8px 12px', background: '#f1f5f9', borderRadius: '6px', fontSize: '0.9rem' }}>
                            <span style={{ fontWeight: '600', color: '#475569', display: 'block', marginBottom: '2px', fontSize: '0.8rem' }}>Keluhan:</span>
                            <span style={{ color: '#0f172a', fontStyle: 'italic' }}>"{appt.chief_complaint}"</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ background: 'white', borderRadius: '12px', padding: '32px', textAlign: 'center', color: '#64748b', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)' }}>
                <Calendar size={48} style={{ opacity: 0.2, margin: '0 auto 16px' }} />
                <p style={{ margin: 0 }}>Anda tidak memiliki jadwal periksa aktif.</p>
                <p style={{ fontSize: '0.9rem', marginTop: '8px' }}>Silakan hubungi Resepsionis untuk mendaftar antrean baru.</p>
              </div>
            )}
          </div>

          {/* Kolom Kanan: Riwayat Rekam Medis & Diagnosis */}
          <div>
            <h3 style={{ fontSize: '1.2rem', color: '#1e293b', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={20} color="#10b981" /> Riwayat Rekam Medis (Diagnosis)
            </h3>
            
            <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', overflow: 'hidden' }}>
              {medicalRecords.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {medicalRecords.map((rm, idx) => (
                    <div key={rm.id} style={{ padding: '20px', borderBottom: idx !== medicalRecords.length - 1 ? '1px solid #f1f5f9' : 'none', transition: 'background 0.2s', cursor: 'pointer' }} className="hover:bg-slate-50">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                        <div>
                          <div style={{ fontWeight: '600', color: '#0f172a' }}>{new Date(rm.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                          <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Pemeriksa: Dr. {rm.nc_staffs?.full_name}</div>
                        </div>
                        <ChevronRight size={18} color="#cbd5e1" />
                      </div>
                      
                      <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px' }}>
                        <div style={{ marginBottom: '8px' }}>
                          <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#3b82f6', textTransform: 'uppercase' }}>Keluhan (Subjective)</span>
                          <div style={{ color: '#334155', fontSize: '0.95rem' }}>{rm.subjective || '-'}</div>
                        </div>
                        <div>
                          <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#ef4444', textTransform: 'uppercase' }}>Diagnosis (Assessment)</span>
                          <div style={{ color: '#0f172a', fontWeight: '500', fontSize: '0.95rem' }}>{rm.assessment || 'Belum didiagnosis'}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: '#64748b' }}>
                  <p style={{ margin: 0 }}>Belum ada riwayat rekam medis (pemeriksaan).</p>
                </div>
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
