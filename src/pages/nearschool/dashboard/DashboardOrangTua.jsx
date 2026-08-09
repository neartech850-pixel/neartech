import React from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { FileText } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';

const attendanceData = [
  { name: 'Hadir', value: 90, color: '#10b981' },
  { name: 'Izin', value: 6, color: '#f59e0b' },
  { name: 'Sakit', value: 4, color: '#ef4444' },
  { name: 'Alfa', value: 0, color: '#64748b' },
];

export default function DashboardOrangTua() {
  return (
    <SuiteLayout role="Orang Tua" userName="Bapak Andi">
      
      <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr 1.5fr 1.5fr' }}>
        
        {/* Profile Anak */}
        <div className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <h3 style={{ margin: '0 0 24px', alignSelf: 'flex-start', fontSize: '1.1rem', color: '#1e293b' }}>Profil Anak</h3>
          <img 
            src="https://ui-avatars.com/api/?name=Rafa+Pratama&background=3b82f6&color=fff&size=80" 
            alt="Profile Anak" 
            style={{ borderRadius: '50%', marginBottom: '16px' }}
          />
          <h4 style={{ margin: '0 0 4px', fontSize: '1.1rem', color: '#1e293b' }}>Rafa Pratama</h4>
          <p style={{ margin: '0 0 4px', fontSize: '0.9rem', color: '#64748b' }}>Kelas X IPA 1</p>
          <p style={{ margin: '0 0 16px', fontSize: '0.9rem', color: '#64748b' }}>NIS: 12345678</p>
          <a href="#" className="card-action-link">Lihat Profil Lengkap</a>
        </div>

        {/* Kehadiran */}
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3>Kehadiran</h3>
          </div>
          <div style={{ height: '160px', width: '100%', position: 'relative', display: 'flex' }}>
            <div style={{ flex: 1 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={attendanceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {attendanceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '12px' }}>
              {attendanceData.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#475569' }}>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: item.color }}></div>
                  <span>{item.name}</span>
                  <span style={{ fontWeight: '600', marginLeft: 'auto' }}>{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: '16px' }}>
            <a href="#" className="card-action-link">Lihat Detail</a>
          </div>
        </div>

        {/* Nilai Terbaru */}
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3>Nilai Terbaru</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ color: '#475569', fontWeight: '500' }}>Matematika</span>
              <span style={{ fontWeight: '700', color: '#1e293b' }}>88</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ color: '#475569', fontWeight: '500' }}>Bahasa Indonesia</span>
              <span style={{ fontWeight: '700', color: '#1e293b' }}>85</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ color: '#475569', fontWeight: '500' }}>Bahasa Inggris</span>
              <span style={{ fontWeight: '700', color: '#10b981' }}>90</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#475569', fontWeight: '500' }}>Fisika</span>
              <span style={{ fontWeight: '700', color: '#1e293b' }}>82</span>
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <a href="#" className="card-action-link">Lihat Semua Nilai</a>
          </div>
        </div>

      </div>

      <div className="dashboard-row">
        
        {/* Tagihan SPP */}
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3>Tagihan SPP</h3>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <p style={{ margin: '0 0 8px', color: '#64748b', fontSize: '0.9rem' }}>Tagihan Bulan Mei 2024</p>
              <h2 style={{ margin: 0, fontSize: '2rem', color: '#1e293b' }}>Rp 1.500.000</h2>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ margin: '0 0 8px', color: '#64748b', fontSize: '0.9rem' }}>Status</p>
              <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#10b981' }}>Lunas</h2>
              <p style={{ margin: '4px 0 0', color: '#94a3b8', fontSize: '0.8rem' }}>Tanggal Bayar: 5 Mei 2024</p>
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: '24px' }}>
            <a href="#" className="card-action-link">Lihat Riwayat Pembayaran</a>
          </div>
        </div>

        {/* Pengumuman Terbaru */}
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3>Pengumuman Terbaru</h3>
            <a href="#" className="card-action-link">Lihat Semua</a>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <FileText size={18} color="#3b82f6" style={{ marginTop: '4px' }} />
              <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between' }}>
                <p style={{ margin: '0 0 4px', fontWeight: '500', color: '#1e293b', fontSize: '0.95rem' }}>Libur Hari Raya Waisak</p>
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>18 Mei 2024</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <FileText size={18} color="#3b82f6" style={{ marginTop: '4px' }} />
              <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between' }}>
                <p style={{ margin: '0 0 4px', fontWeight: '500', color: '#1e293b', fontSize: '0.95rem' }}>Pelaksanaan Ujian Akhir</p>
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>17 Mei 2024</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <FileText size={18} color="#3b82f6" style={{ marginTop: '4px' }} />
              <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between' }}>
                <p style={{ margin: '0 0 4px', fontWeight: '500', color: '#1e293b', fontSize: '0.95rem' }}>Kegiatan Class Meeting</p>
                <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>15 Mei 2024</p>
              </div>
            </div>
          </div>
        </div>

      </div>

    </SuiteLayout>
  );
}
