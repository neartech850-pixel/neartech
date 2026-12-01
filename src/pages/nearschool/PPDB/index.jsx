import React from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { Users, FileText, CheckCircle, PieChart } from 'lucide-react';

export default function PPDB() {
  const steps = [
    { title: 'Pendaftar Baru', count: 145, color: '#3b82f6', icon: <Users size={20} /> },
    { title: 'Verifikasi Berkas', count: 82, color: '#f59e0b', icon: <FileText size={20} /> },
    { title: 'Lulus Seleksi', count: 60, color: '#10b981', icon: <CheckCircle size={20} /> },
  ];

  return (
    <SuiteLayout role="Kepala Sekolah" userName="Bpk. Budi Santoso">
      <div className="dashboard-card" style={{ padding: '32px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Dasbor PPDB 2025/2026</h2>
            <p style={{ margin: 0, color: '#64748b' }}>Pantau perkembangan Penerimaan Peserta Didik Baru.</p>
          </div>
          <button style={{ padding: '10px 20px', background: '#1e293b', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <PieChart size={18} /> Laporan Lengkap
          </button>
        </div>

        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
          {steps.map((step, i) => (
            <div key={i} style={{ flex: '1', minWidth: '200px', padding: '24px', borderRadius: '12px', border: `1px solid ${step.color}40`, background: `${step.color}10`, position: 'relative', overflow: 'hidden' }}>
              <div style={{ color: step.color, marginBottom: '12px' }}>{step.icon}</div>
              <h3 style={{ margin: '0 0 8px', color: '#475569', fontSize: '1rem' }}>{step.title}</h3>
              <p style={{ margin: 0, fontSize: '2.5rem', fontWeight: '700', color: step.color }}>{step.count}</p>
              <div style={{ position: 'absolute', right: '-20px', bottom: '-20px', opacity: 0.1, transform: 'scale(3)', color: step.color }}>
                {step.icon}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="dashboard-card" style={{ padding: '32px' }}>
        <h3 style={{ margin: '0 0 16px', color: '#1e293b' }}>Pendaftar Terbaru</h3>
        <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
        <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
              <th style={{ padding: '16px', fontWeight: '600' }}>No. Registrasi</th>
              <th style={{ padding: '16px', fontWeight: '600' }}>Nama Calon Murid</th>
              <th style={{ padding: '16px', fontWeight: '600' }}>Asal Sekolah</th>
              <th style={{ padding: '16px', fontWeight: '600' }}>Jalur</th>
              <th style={{ padding: '16px', fontWeight: '600' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {[
              { id: 'REG-25-001', name: 'Farhan Maulana', asal: 'SMPN 1 Jakarta', jalur: 'Zonasi', status: 'Verifikasi' },
              { id: 'REG-25-002', name: 'Dina Aprilia', asal: 'SMPN 45 Jakarta', jalur: 'Prestasi', status: 'Lulus' },
              { id: 'REG-25-003', name: 'Rizki Aditya', asal: 'SMP Muhammadiyah', jalur: 'Afirmasi', status: 'Daftar Baru' },
            ].map((reg, i) => (
              <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '16px', color: '#1e293b', fontWeight: '500' }}>{reg.id}</td>
                <td style={{ padding: '16px', color: '#475569' }}>{reg.name}</td>
                <td style={{ padding: '16px', color: '#64748b' }}>{reg.asal}</td>
                <td style={{ padding: '16px', color: '#475569' }}>{reg.jalur}</td>
                <td style={{ padding: '16px' }}>
                  <span style={{ 
                    padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600',
                    background: reg.status === 'Lulus' ? '#dcfce7' : reg.status === 'Verifikasi' ? '#fef3c7' : '#eff6ff',
                    color: reg.status === 'Lulus' ? '#16a34a' : reg.status === 'Verifikasi' ? '#d97706' : '#2563eb'
                  }}>
                    {reg.status}
                  </span>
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
