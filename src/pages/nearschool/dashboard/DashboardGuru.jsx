import React from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { BookOpen, FileText, CheckCircle2, Clock } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';

const attendanceData = [
  { name: 'Hadir', value: 112, color: '#10b981' },
  { name: 'Izin', value: 8, color: '#f59e0b' },
  { name: 'Sakit', value: 4, color: '#ef4444' },
  { name: 'Alfa', value: 0, color: '#64748b' },
];

export default function DashboardGuru() {
  return (
    <SuiteLayout role="Guru" userName="Bu Sinta">
      
      <div className="dashboard-row" style={{ gridTemplateColumns: '1.2fr 1fr' }}>
        
        {/* Jadwal Mengajar */}
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3>Jadwal Mengajar Hari Ini</h3>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: '500', width: '90px' }}>07:30 - 08:30</span>
                <div>
                  <h4 style={{ margin: '0 0 4px', fontSize: '1rem', color: '#1e293b' }}>Matematika</h4>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>Kelas X IPA 1</p>
                </div>
              </div>
              <span style={{ padding: '4px 12px', background: '#dcfce7', color: '#16a34a', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600' }}>Selesai</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: '500', width: '90px' }}>08:45 - 09:45</span>
                <div>
                  <h4 style={{ margin: '0 0 4px', fontSize: '1rem', color: '#1e293b' }}>Matematika</h4>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>Kelas X IPA 2</p>
                </div>
              </div>
              <span style={{ padding: '4px 12px', background: '#dcfce7', color: '#16a34a', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600' }}>Selesai</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '16px', borderBottom: '1px solid #f1f5f9' }}>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: '500', width: '90px' }}>10:00 - 11:00</span>
                <div>
                  <h4 style={{ margin: '0 0 4px', fontSize: '1rem', color: '#1e293b' }}>Matematika</h4>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>Kelas X IPA 3</p>
                </div>
              </div>
              <span style={{ padding: '4px 12px', background: '#fef3c7', color: '#d97706', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600' }}>Berlangsung</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: '500', width: '90px' }}>11:15 - 12:15</span>
                <div>
                  <h4 style={{ margin: '0 0 4px', fontSize: '1rem', color: '#1e293b' }}>Matematika</h4>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>Kelas X IPA 4</p>
                </div>
              </div>
              <span style={{ padding: '4px 12px', background: '#f1f5f9', color: '#64748b', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600' }}>Akan Datang</span>
            </div>
          </div>
          <div style={{ textAlign: 'center', marginTop: '24px' }}>
            <a href="#" className="card-action-link">Lihat Jadwal Lengkap</a>
          </div>
        </div>

        {/* Kolom Kanan: Absensi & Tugas */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <h3>Absensi Kelas Hari Ini</h3>
            </div>
            <div style={{ height: '200px', width: '100%', position: 'relative' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={attendanceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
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
              {/* Custom Legend */}
              <div style={{ position: 'absolute', right: '0', top: '20%', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {attendanceData.map((item, idx) => (
                  <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: '#475569' }}>
                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: item.color }}></div>
                    <span>{item.name}</span>
                    <span style={{ fontWeight: '600', marginLeft: 'auto', paddingLeft: '20px' }}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="dashboard-card">
            <div className="dashboard-card-header">
              <h3>Tugas Terbaru</h3>
              <a href="#" className="card-action-link">Lihat Semua</a>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center', background: '#f8fafc', padding: '16px', borderRadius: '8px' }}>
                <div style={{ background: '#e0e7ff', padding: '10px', borderRadius: '8px', color: '#4f46e5' }}><FileText size={20} /></div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: '0 0 4px', fontWeight: '600', color: '#1e293b' }}>PR Matematika Bab 3</p>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>Kelas X IPA 1</p>
                </div>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Dikumpulkan 16:30</span>
              </div>
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center', background: '#f8fafc', padding: '16px', borderRadius: '8px' }}>
                <div style={{ background: '#e0e7ff', padding: '10px', borderRadius: '8px', color: '#4f46e5' }}><FileText size={20} /></div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: '0 0 4px', fontWeight: '600', color: '#1e293b' }}>Latihan Soal Persamaan</p>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>Kelas X IPA 2</p>
                </div>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Dikumpulkan 22:32</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      <div className="dashboard-card" style={{ marginTop: '0' }}>
        <div className="dashboard-card-header" style={{ marginBottom: '16px' }}>
          <h3>Input Nilai</h3>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <p style={{ margin: 0, color: '#475569', fontWeight: '500', minWidth: '180px' }}>Matematika - Kelas X IPA 1</p>
          <div style={{ flex: 1, background: '#e2e8f0', height: '8px', borderRadius: '4px', overflow: 'hidden' }}>
            <div style={{ width: '60%', background: '#3b82f6', height: '100%', borderRadius: '4px' }}></div>
          </div>
          <span style={{ fontSize: '0.9rem', color: '#64748b', fontWeight: '500' }}>60%</span>
          <button style={{ padding: '8px 16px', background: '#fff', border: '1px solid #3b82f6', color: '#3b82f6', borderRadius: '6px', fontWeight: '500', cursor: 'pointer' }}>
            Lanjutkan Input Nilai
          </button>
        </div>
      </div>

    </SuiteLayout>
  );
}
