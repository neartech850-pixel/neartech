import React from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { Users, Search, MoreVertical } from 'lucide-react';

export default function DataGuru() {
  const dummyTeachers = [
    { id: 1, name: 'Budi Santoso, S.Pd', subject: 'Matematika', status: 'Hadir', role: 'Guru Tetap' },
    { id: 2, name: 'Siti Aminah, M.Pd', subject: 'Bahasa Indonesia', status: 'Hadir', role: 'Wakasek Kurikulum' },
    { id: 3, name: 'Ahmad Fauzi, S.Kom', subject: 'TIK', status: 'Izin', role: 'Guru Honorer' },
    { id: 4, name: 'Rina Wijaya, S.Pd', subject: 'Biologi', status: 'Hadir', role: 'Guru Tetap' },
    { id: 5, name: 'Dedi Irawan, S.Or', subject: 'Penjaskes', status: 'Sakit', role: 'Guru Tetap' },
  ];

  return (
    <SuiteLayout role="Kepala Sekolah" userName="Bpk. Budi Santoso">
      <div className="dashboard-card" style={{ padding: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Data Guru & Staf</h2>
            <p style={{ margin: 0, color: '#64748b' }}>Kelola daftar pegawai dan absensi harian.</p>
          </div>
          <button style={{ padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}>
            + Tambah Guru
          </button>
        </div>

        <div style={{ display: 'flex', marginBottom: '20px', background: '#f8fafc', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', alignItems: 'center', gap: '12px' }}>
          <Search size={20} color="#94a3b8" />
          <input type="text" placeholder="Cari nama guru atau mata pelajaran..." style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.95rem' }} />
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                <th style={{ padding: '16px', fontWeight: '600' }}>Profil</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Mata Pelajaran</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Jabatan</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Status Hari Ini</th>
                <th style={{ padding: '16px', fontWeight: '600', textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {dummyTeachers.map((teacher) => (
                <tr key={teacher.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(teacher.name)}&background=random`} alt={teacher.name} style={{ width: '40px', height: '40px', borderRadius: '50%' }} />
                    <span style={{ fontWeight: '500', color: '#1e293b' }}>{teacher.name}</span>
                  </td>
                  <td style={{ padding: '16px', color: '#475569' }}>{teacher.subject}</td>
                  <td style={{ padding: '16px', color: '#475569' }}>{teacher.role}</td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ 
                      padding: '4px 12px', 
                      borderRadius: '20px', 
                      fontSize: '0.8rem', 
                      fontWeight: '600',
                      background: teacher.status === 'Hadir' ? '#dcfce7' : teacher.status === 'Izin' ? '#fef3c7' : '#fee2e2',
                      color: teacher.status === 'Hadir' ? '#16a34a' : teacher.status === 'Izin' ? '#d97706' : '#ef4444'
                    }}>
                      {teacher.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'right' }}>
                    <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                      <MoreVertical size={20} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </SuiteLayout>
  );
}
