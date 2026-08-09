import React from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { Bell, Megaphone, Plus } from 'lucide-react';

export default function Pengumuman() {
  const announcements = [
    { title: 'Jadwal Ujian Tengah Semester', date: '12 Agustus 2025', target: 'Semua Guru & Siswa', content: 'UTS akan dilaksanakan mulai tanggal 20 Agustus secara daring menggunakan CBT NearSchool.' },
    { title: 'Rapat Kerja Bulanan Staf', date: '10 Agustus 2025', target: 'Guru & Staf', content: 'Diwajibkan hadir pada rapat evaluasi bulanan di Ruang Guru lantai 2 jam 14.00 WIB.' },
    { title: 'Libur Nasional Hari Kemerdekaan', date: '05 Agustus 2025', target: 'Semua Warga Sekolah', content: 'Sekolah diliburkan pada 17 Agustus. Upacara akan dilaksanakan di lapangan utama.' }
  ];

  return (
    <SuiteLayout role="Kepala Sekolah" userName="Bpk. Budi Santoso">
      <div className="dashboard-card" style={{ padding: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Papan Pengumuman</h2>
            <p style={{ margin: 0, color: '#64748b' }}>Sebarkan informasi penting ke seluruh warga sekolah.</p>
          </div>
          <button style={{ padding: '10px 20px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Plus size={18} /> Buat Pengumuman Baru
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {announcements.map((ann, i) => (
            <div key={i} style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px', display: 'flex', gap: '20px' }}>
              <div style={{ background: '#eff6ff', padding: '16px', borderRadius: '50%', height: 'fit-content', color: '#3b82f6' }}>
                <Megaphone size={24} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <h3 style={{ margin: 0, color: '#1e293b', fontSize: '1.1rem' }}>{ann.title}</h3>
                  <span style={{ fontSize: '0.85rem', color: '#64748b' }}>{ann.date}</span>
                </div>
                <span style={{ display: 'inline-block', padding: '4px 10px', background: '#f1f5f9', color: '#475569', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '600', marginBottom: '12px' }}>TARGET: {ann.target.toUpperCase()}</span>
                <p style={{ margin: 0, color: '#475569', lineHeight: '1.5' }}>{ann.content}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SuiteLayout>
  );
}
