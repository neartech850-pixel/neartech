import React, { useState, useEffect } from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { Users, UserCheck, GraduationCap, Calendar, FileText, ChevronRight } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';

const attendanceData = [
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

  useEffect(() => {
    async function fetchTotalStudents() {
      if (!isSupabaseConfigured) return;
      try {
        const { count, error } = await supabase
          .from('students')
          .select('*', { count: 'exact', head: true });
        
        if (!error && count !== null) {
          setTotalStudents(count);
        }
      } catch (err) {
        console.error('Error fetching students count:', err);
      }
    }
    fetchTotalStudents();
  }, []);

  return (
    <SuiteLayout role="Kepala Sekolah" userName="Bapak Kepala Sekolah">
      {/* Top Stat Cards */}
      <div className="dashboard-grid">
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#e0e7ff', color: '#4f46e5' }}>
            <Users size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Total Siswa Terdaftar</h3>
            <p className="stat-value">{totalStudents}</p>
            <p className="stat-change positive">Data dari Supabase</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#fef3c7', color: '#d97706' }}>
            <GraduationCap size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Jumlah Guru</h3>
            <p className="stat-value">58</p>
            <p className="stat-change positive">+2 dari bulan lalu</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#dcfce7', color: '#16a34a' }}>
            <UserCheck size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Siswa Hadir Hari Ini</h3>
            <p className="stat-value">1.182</p>
            <p className="stat-change positive">94.6%</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#e0f2fe', color: '#0284c7' }}>
            <UserCheck size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Guru Hadir Hari Ini</h3>
            <p className="stat-value">56</p>
            <p className="stat-change positive">96.5%</p>
          </div>
        </div>
      </div>

      {/* Main Charts & Side Panels */}
      <div className="dashboard-row">
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3>Grafik Kehadiran Siswa</h3>
            <select style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
              <option>7 Hari Terakhir</option>
              <option>30 Hari Terakhir</option>
            </select>
          </div>
          <div style={{ height: '250px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={attendanceData}>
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
            <a href="#" className="card-action-link">Lihat Semua</a>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <FileText size={18} color="#3b82f6" style={{ marginTop: '4px' }} />
              <div>
                <p style={{ margin: '0 0 4px', fontWeight: '500', color: '#1e293b', fontSize: '0.95rem' }}>Rapat Wali Murid Kelas 10</p>
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>20 Mei 2024</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <FileText size={18} color="#3b82f6" style={{ marginTop: '4px' }} />
              <div>
                <p style={{ margin: '0 0 4px', fontWeight: '500', color: '#1e293b', fontSize: '0.95rem' }}>Libur Hari Raya Waisak</p>
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>18 Mei 2024</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <FileText size={18} color="#3b82f6" style={{ marginTop: '4px' }} />
              <div>
                <p style={{ margin: '0 0 4px', fontWeight: '500', color: '#1e293b', fontSize: '0.95rem' }}>Pelaksanaan Ujian Akhir Semester</p>
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b' }}>17 Mei 2024</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3>PPDB 2024/2025</h3>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div>
              <p style={{ margin: '0 0 4px', fontSize: '0.85rem', color: '#64748b' }}>Pendaftar</p>
              <h2 style={{ margin: 0, fontSize: '1.8rem', color: '#1e293b' }}>320</h2>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ margin: '0 0 4px', fontSize: '0.85rem', color: '#64748b' }}>Diterima</p>
              <h2 style={{ margin: 0, fontSize: '1.8rem', color: '#1e293b' }}>120</h2>
            </div>
          </div>
          <a href="#" className="card-action-link" style={{ display: 'block', textAlign: 'center' }}>Lihat Detail PPDB</a>
        </div>
        
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3>Tagihan SPP Bulan Ini</h3>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div>
              <p style={{ margin: '0 0 4px', fontSize: '0.85rem', color: '#64748b' }}>Total Tagihan</p>
              <h2 style={{ margin: 0, fontSize: '1.4rem', color: '#1e293b' }}>Rp 245.500.000</h2>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ margin: '0 0 4px', fontSize: '0.85rem', color: '#64748b' }}>Lunas</p>
              <h2 style={{ margin: 0, fontSize: '1.4rem', color: '#10b981' }}>72%</h2>
            </div>
          </div>
          <a href="#" className="card-action-link" style={{ display: 'block', textAlign: 'center' }}>Lihat Detail Tagihan</a>
        </div>

        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3>Kegiatan Mendatang</h3>
          </div>
          <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '16px' }}>
            <div style={{ background: '#e0e7ff', padding: '12px', borderRadius: '8px', textAlign: 'center', minWidth: '60px' }}>
              <p style={{ margin: 0, color: '#4f46e5', fontWeight: 'bold', fontSize: '1.2rem' }}>25</p>
              <p style={{ margin: 0, color: '#4f46e5', fontSize: '0.8rem' }}>MEI</p>
            </div>
            <div>
              <p style={{ margin: '0 0 4px', fontWeight: '600', color: '#1e293b' }}>Upacara Hari Pendidikan Nasional</p>
              <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Calendar size={14} /> 07.00 - 09.00 WIB
              </p>
            </div>
          </div>
          <a href="#" className="card-action-link" style={{ display: 'block', textAlign: 'center' }}>Lihat Kalender</a>
        </div>
      </div>

    </SuiteLayout>
  );
}
