import React from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { FileDown, FileText, Database, Receipt } from 'lucide-react';

export default function Laporan() {
  const reports = [
    { title: 'Laporan Absensi Siswa', desc: 'Rekap kehadiran bulanan seluruh kelas.', icon: <FileText size={32} color="#3b82f6" />, date: 'Agustus 2025' },
    { title: 'Laporan Keuangan', desc: 'Pemasukan SPP dan arus kas operasional.', icon: <Receipt size={32} color="#10b981" />, date: 'Q3 2025' },
    { title: 'Data Induk Siswa', desc: 'Eksport seluruh data siswa ke format Excel/CSV.', icon: <Database size={32} color="#8b5cf6" />, date: 'T.A 2025/2026' },
  ];

  return (
    <SuiteLayout role="Kepala Sekolah" userName="Bpk. Budi Santoso">
      <div className="dashboard-card" style={{ padding: '32px' }}>
        <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Pusat Laporan</h2>
        <p style={{ margin: '0 0 32px', color: '#64748b' }}>Unduh rekapitulasi data sekolah dalam berbagai format.</p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
          {reports.map((report, i) => (
            <div key={i} style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px', display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div style={{ background: '#f1f5f9', padding: '12px', borderRadius: '12px' }}>{report.icon}</div>
                <span style={{ fontSize: '0.8rem', color: '#64748b', background: '#e2e8f0', padding: '4px 8px', borderRadius: '4px' }}>{report.date}</span>
              </div>
              <h3 style={{ margin: '0 0 8px', color: '#1e293b', fontSize: '1.1rem' }}>{report.title}</h3>
              <p style={{ margin: '0 0 24px', color: '#64748b', fontSize: '0.9rem', flex: 1 }}>{report.desc}</p>
              
              <button style={{ width: '100%', padding: '12px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                <FileDown size={18} /> Download (PDF/Excel)
              </button>
            </div>
          ))}
        </div>
      </div>
    </SuiteLayout>
  );
}
