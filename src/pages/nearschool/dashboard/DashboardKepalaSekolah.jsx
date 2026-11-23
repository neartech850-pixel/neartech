import React, { useState, useEffect } from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { Users, UserCheck, GraduationCap, Calendar, FileText, ChevronRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';

// Tahan grafik statis untuk contoh jika belum ada tabel relasional absen yang lengkap dengan tanggal runtun
const dummyAttendanceData = [
  { name: '15 Mei', value: 85 },
  { name: '16 Mei', value: 92 },
  { name: '17 Mei', value: 88 },
  { name: '18 Mei', value: 95 },
  { name: '19 Mei', value: 89 },
  { name: '20 Mei', value: 96 },
  { name: '21 Mei', value: 94 },
];

export default function DashboardKepalaSekolah() {
  const [totalStudents, setTotalStudents] = useState('...');
  const [totalTeachers, setTotalTeachers] = useState('...');
  const [recentAnnouncements, setRecentAnnouncements] = useState([]);
  const [upcomingEvents, setUpcomingEvents] = useState([]);
  
  // Keuangan state
  const [totalTagihanSPP, setTotalTagihanSPP] = useState(0);
  const [persenLunasSPP, setPersenLunasSPP] = useState(0);
  const [loadingKeuangan, setLoadingKeuangan] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!isSupabaseConfigured) return;

      try {
        // Fetch Total Students
        const { count: studentCount } = await supabase
          .from('students')
          .select('*', { count: 'exact', head: true });
        
        if (studentCount !== null) setTotalStudents(studentCount);

        // Fetch Total Teachers
        const { count: teacherCount } = await supabase
          .from('teachers')
          .select('*', { count: 'exact', head: true });
        
        if (teacherCount !== null) setTotalTeachers(teacherCount);

        // Fetch Recent Announcements (limit 3)
        const { data: annData } = await supabase
          .from('announcements')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(3);
        
        if (annData) setRecentAnnouncements(annData);

        // Fetch Upcoming Events (limit 1)
        const { data: eventData } = await supabase
          .from('calendar_events')
          .select('*')
          .gte('start_at', new Date().toISOString()) // Only upcoming
          .order('start_at', { ascending: true })
          .limit(1);
        
        if (eventData) setUpcomingEvents(eventData);

        // Fetch SPP Transactions
        const { data: trxData } = await supabase
          .from('school_transactions')
          .select('*')
          .like('category', '%SPP%');

        if (trxData && trxData.length > 0) {
          const totalAmount = trxData.reduce((sum, t) => sum + Number(t.amount), 0);
          const lunasAmount = trxData.filter(t => t.status === 'Lunas').reduce((sum, t) => sum + Number(t.amount), 0);
          setTotalTagihanSPP(totalAmount);
          setPersenLunasSPP(totalAmount > 0 ? Math.round((lunasAmount / totalAmount) * 100) : 0);
        }
        setLoadingKeuangan(false);

      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        setLoadingKeuangan(false);
      }
    }

    fetchData();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const formatEventDateParts = (dateString) => {
    if (!dateString) return { day: '-', month: '-' };
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleDateString('id-ID', { month: 'short' }).toUpperCase();
    return { day, month };
  };

  const upcomingEvent = upcomingEvents.length > 0 ? upcomingEvents[0] : null;
  const eventParts = upcomingEvent ? formatEventDateParts(upcomingEvent.start_at) : null;

  const formatRupiah = (number) => {
    if (number >= 1000000) return `Rp ${(number / 1000000).toFixed(1)}Jt`;
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);
  };

  return (
    <SuiteLayout role="Kepala Sekolah" userName="Bapak Kepala Sekolah">
      {/* Top Stat Cards */}
      <div className="dashboard-grid">
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#e0e7ff', color: '#4f46e5' }}>
            <Users size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Total Murid Terdaftar</h3>
            <p className="stat-value">{totalStudents}</p>
            <p className="stat-change positive">Database Real-time</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#fef3c7', color: '#d97706' }}>
            <GraduationCap size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Total Guru Aktif</h3>
            <p className="stat-value">{totalTeachers}</p>
            <p className="stat-change positive">Database Real-time</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#dcfce7', color: '#16a34a' }}>
            <UserCheck size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Murid Hadir Hari Ini</h3>
            <p className="stat-value">1.182</p>
            <p className="stat-change positive">94.6% (Statis)</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#e0f2fe', color: '#0284c7' }}>
            <UserCheck size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Guru Hadir Hari Ini</h3>
            <p className="stat-value">56</p>
            <p className="stat-change positive">96.5% (Statis)</p>
          </div>
        </div>
      </div>

      {/* Main Charts & Side Panels */}
      <div className="dashboard-row">
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3>Grafik Kehadiran Murid (Contoh)</h3>
            <select style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
              <option>7 Hari Terakhir</option>
              <option>30 Hari Terakhir</option>
            </select>
          </div>
          <div style={{ height: '250px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dummyAttendanceData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dx={-10} domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                  labelStyle={{ fontWeight: 'bold', color: '#1e293b' }}
                />
                <Line type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={3} dot={{r: 4, fill: '#3b82f6', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 6}} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3>Pengumuman Terbaru</h3>
            <a href="/nearschool/pengumuman" className="card-action-link">Lihat Semua</a>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {recentAnnouncements.length === 0 ? (
              <p style={{ color: '#64748b', textAlign: 'center', marginTop: '20px' }}>Belum ada pengumuman.</p>
            ) : (
              recentAnnouncements.map(ann => (
                <div key={ann.id} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                  <FileText size={18} color="#3b82f6" style={{ marginTop: '4px' }} />
                  <div>
                    <p style={{ margin: '0 0 4px', fontWeight: '500', color: '#1e293b', fontSize: '0.95rem' }}>{ann.title}</p>
                    <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>{formatDate(ann.published_at || ann.created_at)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3>Tagihan SPP</h3>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div>
              <p style={{ margin: '0 0 4px', fontSize: '0.85rem', color: '#64748b' }}>Total Tagihan</p>
              <h2 style={{ margin: 0, fontSize: '1.4rem', color: '#1e293b' }}>
                {loadingKeuangan ? '...' : formatRupiah(totalTagihanSPP)}
              </h2>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ margin: '0 0 4px', fontSize: '0.85rem', color: '#64748b' }}>Lunas</p>
              <h2 style={{ margin: 0, fontSize: '1.4rem', color: '#10b981' }}>
                {loadingKeuangan ? '...' : `${persenLunasSPP}%`}
              </h2>
            </div>
          </div>
          <a href="/nearschool/keuangan" className="card-action-link" style={{ display: 'block', textAlign: 'center' }}>Lihat Laporan Lengkap</a>
        </div>

        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3>Kegiatan Mendatang</h3>
          </div>
          {upcomingEvent ? (
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '16px' }}>
              <div style={{ background: '#e0e7ff', padding: '12px', borderRadius: '8px', textAlign: 'center', minWidth: '60px' }}>
                <p style={{ margin: 0, color: '#4f46e5', fontWeight: 'bold', fontSize: '1.2rem' }}>{eventParts.day}</p>
                <p style={{ margin: 0, color: '#4f46e5', fontSize: '0.8rem' }}>{eventParts.month}</p>
              </div>
              <div>
                <p style={{ margin: '0 0 4px', fontWeight: '600', color: '#1e293b', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{upcomingEvent.title}</p>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Calendar size={14} /> {upcomingEvent.location || 'Di Sekolah'}
                </p>
              </div>
            </div>
          ) : (
            <div style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
              Belum ada kegiatan/kalender akademik yang dijadwalkan.
            </div>
          )}
          <a href="#" className="card-action-link" style={{ display: 'block', textAlign: 'center' }}>Lihat Kalender Akademik</a>
        </div>
      </div>

    </SuiteLayout>
  );
}
