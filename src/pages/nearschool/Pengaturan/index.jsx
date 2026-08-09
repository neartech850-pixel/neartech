import React from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { Settings, Shield, Bell, Database } from 'lucide-react';

export default function Pengaturan() {
  return (
    <SuiteLayout role="Kepala Sekolah" userName="Bpk. Budi Santoso">
      <div className="dashboard-card" style={{ padding: '32px', maxWidth: '800px', margin: '0 auto' }}>
        <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Pengaturan Sistem</h2>
        <p style={{ margin: '0 0 32px', color: '#64748b' }}>Konfigurasi parameter operasional NearSchool Suite.</p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <Settings color="#3b82f6" />
              <h3 style={{ margin: 0, color: '#1e293b' }}>Sistem Akademik</h3>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
              <div>
                <p style={{ margin: '0 0 4px', fontWeight: '500', color: '#1e293b' }}>Tahun Ajaran Aktif</p>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>Saat ini: Ganjil 2025/2026</p>
              </div>
              <button style={{ padding: '6px 12px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer' }}>Ubah</button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
              <div>
                <p style={{ margin: '0 0 4px', fontWeight: '500', color: '#1e293b' }}>Kurikulum Digunakan</p>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>Kurikulum Merdeka Belajar</p>
              </div>
              <button style={{ padding: '6px 12px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '6px', cursor: 'pointer' }}>Ubah</button>
            </div>
          </div>

          <div style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <Bell color="#10b981" />
              <h3 style={{ margin: 0, color: '#1e293b' }}>Notifikasi & Akses</h3>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f1f5f9' }}>
              <div>
                <p style={{ margin: '0 0 4px', fontWeight: '500', color: '#1e293b' }}>Kirim Tagihan SPP via WhatsApp</p>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>Otomatis mengingatkan orang tua setiap tanggal 5.</p>
              </div>
              <div style={{ width: '44px', height: '24px', background: '#10b981', borderRadius: '12px', position: 'relative', cursor: 'pointer' }}>
                <div style={{ width: '20px', height: '20px', background: 'white', borderRadius: '50%', position: 'absolute', top: '2px', right: '2px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}></div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0' }}>
              <div>
                <p style={{ margin: '0 0 4px', fontWeight: '500', color: '#1e293b' }}>Akses Portal Siswa</p>
                <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>Izinkan siswa login ke dashboard mereka.</p>
              </div>
              <div style={{ width: '44px', height: '24px', background: '#10b981', borderRadius: '12px', position: 'relative', cursor: 'pointer' }}>
                <div style={{ width: '20px', height: '20px', background: 'white', borderRadius: '50%', position: 'absolute', top: '2px', right: '2px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}></div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </SuiteLayout>
  );
}
