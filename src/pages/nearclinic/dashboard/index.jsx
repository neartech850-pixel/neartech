import React, { useEffect, useState } from 'react';
import NearClinicLayout from '../../../components/layout/NearClinicLayout';
import { Users, Calendar, Activity, Wallet, Loader2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';

export default function NearClinicDashboard() {
  const [stats, setStats] = useState({
    totalPatients: 0,
    todayAppointments: 0,
    activeDoctors: 0,
    todayRevenue: 0
  });
  const [liveQueue, setLiveQueue] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    try {
      const today = new Date().toISOString().split('T')[0];

      // 1. Total Patients
      const { count: patientsCount } = await supabase
        .from('nc_patients')
        .select('*', { count: 'exact', head: true });

      // 2. Today's Appointments
      const { count: appointmentsCount } = await supabase
        .from('nc_appointments')
        .select('*', { count: 'exact', head: true })
        .eq('appointment_date', today);

      // 3. Active Doctors (Example: all doctors for now)
      const { count: doctorsCount } = await supabase
        .from('nc_staffs')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'Dokter')
        .eq('is_active', true);

      // 4. Live Queue (Appointments with status Menunggu)
      const { data: queueData } = await supabase
        .from('nc_appointments')
        .select(`
          id,
          queue_number,
          appointment_time,
          nc_patients ( full_name )
        `)
        .eq('appointment_date', today)
        .in('status', ['Terdaftar', 'Menunggu'])
        .order('queue_number', { ascending: true })
        .limit(5);

      setStats({
        totalPatients: patientsCount || 0,
        todayAppointments: appointmentsCount || 0,
        activeDoctors: doctorsCount || 0,
        todayRevenue: 0 // Simplification for now
      });
      
      setLiveQueue(queueData || []);

    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <NearClinicLayout role="Admin" userName="Manajer Klinik">
      <div className="dashboard-grid">
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#e0e7ff', color: '#4f46e5' }}>
            <Users size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Total Pasien</h3>
            <p className="stat-value">{loading ? <Loader2 size={18} className="spin" /> : stats.totalPatients}</p>
            <p className="stat-change positive">Terdaftar di sistem</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#fef3c7', color: '#d97706' }}>
            <Calendar size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Jadwal Hari Ini</h3>
            <p className="stat-value">{loading ? <Loader2 size={18} className="spin" /> : stats.todayAppointments}</p>
            <p className="stat-change positive">Antrean aktif</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#dcfce7', color: '#16a34a' }}>
            <Activity size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Dokter Aktif</h3>
            <p className="stat-value">{loading ? <Loader2 size={18} className="spin" /> : stats.activeDoctors}</p>
            <p className="stat-change">Tersedia</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#e0f2fe', color: '#0284c7' }}>
            <Wallet size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Pendapatan Hari Ini</h3>
            <p className="stat-value">Rp {stats.todayRevenue.toLocaleString('id-ID')}</p>
            <p className="stat-change positive">Tercatat</p>
          </div>
        </div>
      </div>

      <div className="dashboard-row" style={{ marginTop: '24px' }}>
        <div className="dashboard-card" style={{ flex: 1 }}>
          <div className="dashboard-card-header">
            <h3>Antrean Pasien Terkini (Hari Ini)</h3>
          </div>
          <div style={{ padding: '16px' }}>
            {loading ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748b' }}>
                <Loader2 size={18} className="spin" /> Memuat antrean...
              </div>
            ) : liveQueue.length > 0 ? (
              <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>No.</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Nama Pasien</th>
                    <th style={{ padding: '12px 16px', color: '#475569', fontWeight: '600' }}>Waktu</th>
                  </tr>
                </thead>
                <tbody>
                  {liveQueue.map(q => (
                    <tr key={q.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td style={{ padding: '12px 16px', fontWeight: '600', color: '#0f172a' }}>#{q.queue_number}</td>
                      <td style={{ padding: '12px 16px' }}>{q.nc_patients?.full_name || '-'}</td>
                      <td style={{ padding: '12px 16px', color: '#64748b' }}>{q.appointment_time || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            ) : (
              <p style={{ color: '#64748b' }}>Belum ada pasien dalam antrean saat ini.</p>
            )}
          </div>
        </div>
      </div>
      <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
    </NearClinicLayout>
  );
}
