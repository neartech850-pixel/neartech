import React from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { BookOpen, Calendar, Clock, BarChart2 } from 'lucide-react';

export default function Akademik() {
  const kbmData = [
    { class: 'X - MIPA 1', wali: 'Dra. Endang', students: 32 },
    { class: 'X - MIPA 2', wali: 'Drs. Heru', students: 30 },
    { class: 'XI - IPS 1', wali: 'Siti Aminah, M.Pd', students: 34 },
    { class: 'XII - MIPA 1', wali: 'Budi Santoso, S.Pd', students: 31 },
  ];

  return (
    <SuiteLayout role="Kepala Sekolah" userName="Bpk. Budi Santoso">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px', marginBottom: '24px' }}>
        {[
          { title: 'Total Rombel', value: '24 Kelas', icon: <BookOpen size={24} color="#3b82f6" />, bg: '#eff6ff' },
          { title: 'Tahun Ajaran', value: '2025/2026', icon: <Calendar size={24} color="#10b981" />, bg: '#ecfdf5' },
          { title: 'Rata-rata Nilai', value: '82.5', icon: <BarChart2 size={24} color="#8b5cf6" />, bg: '#f5f3ff' }
        ].map((stat, i) => (
          <div key={i} className="stat-card" style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ background: stat.bg, padding: '16px', borderRadius: '12px' }}>{stat.icon}</div>
            <div>
              <h3 style={{ margin: '0 0 4px', fontSize: '0.9rem', color: '#64748b' }}>{stat.title}</h3>
              <p style={{ margin: 0, fontSize: '1.4rem', fontWeight: '700', color: '#1e293b' }}>{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-card" style={{ padding: '32px' }}>
        <h2 style={{ margin: '0 0 24px', color: '#1e293b' }}>Daftar Rombongan Belajar (Rombel)</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
          {kbmData.map((kbm, i) => (
            <div key={i} style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#1e293b' }}>Kelas {kbm.class}</h3>
                <span style={{ padding: '4px 12px', background: '#f1f5f9', color: '#475569', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600' }}>{kbm.students} Siswa</span>
              </div>
              <p style={{ margin: '0 0 16px', color: '#64748b', fontSize: '0.9rem' }}>Wali Kelas: <strong>{kbm.wali}</strong></p>
              <button style={{ width: '100%', padding: '10px', background: 'transparent', border: '1px solid #3b82f6', color: '#3b82f6', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                <Clock size={16} /> Lihat Jadwal
              </button>
            </div>
          ))}
        </div>
      </div>
    </SuiteLayout>
  );
}
