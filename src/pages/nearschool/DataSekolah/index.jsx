import React from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { School, MapPin, Phone, Mail, Award, CheckCircle2 } from 'lucide-react';

export default function DataSekolah() {
  return (
    <SuiteLayout role="Kepala Sekolah" userName="Bpk. Budi Santoso">
      <div className="dashboard-card" style={{ padding: '32px' }}>
        <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Profil Institusi</h2>
        <p style={{ margin: '0 0 24px', color: '#64748b' }}>Informasi dasar dan infrastruktur sekolah Anda.</p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '24px' }}>
          
          <div style={{ padding: '24px', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#f8fafc', display: 'flex', gap: '20px' }}>
            <div style={{ width: '80px', height: '80px', borderRadius: '12px', background: '#3b82f6', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <School size={40} />
            </div>
            <div>
              <h3 style={{ margin: '0 0 4px', fontSize: '1.2rem', color: '#1e293b' }}>SMA Negeri 1 Nusantara</h3>
              <p style={{ margin: '0 0 12px', color: '#64748b', fontSize: '0.9rem' }}>NPSN: 20219999</p>
              <span style={{ padding: '4px 12px', background: '#10b981', color: 'white', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600' }}>Akreditasi A</span>
            </div>
          </div>

          <div style={{ padding: '24px', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
            <h4 style={{ margin: '0 0 16px', color: '#1e293b' }}>Kontak & Lokasi</h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px', color: '#475569' }}>
              <MapPin size={18} color="#3b82f6" />
              <span>Jl. Pendidikan No. 123, Jakarta Selatan</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px', color: '#475569' }}>
              <Phone size={18} color="#3b82f6" />
              <span>(021) 555-0198</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#475569' }}>
              <Mail size={18} color="#3b82f6" />
              <span>info@sman1nusantara.sch.id</span>
            </div>
          </div>

          <div style={{ padding: '24px', border: '1px solid #e2e8f0', borderRadius: '12px' }}>
            <h4 style={{ margin: '0 0 16px', color: '#1e293b' }}>Fasilitas Utama</h4>
            <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              {['32 Ruang Kelas', 'Lab Komputer', 'Perpustakaan', 'Masjid', 'Lapangan Basket', 'Kantin Sehat'].map((item, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#475569', fontSize: '0.9rem' }}>
                  <CheckCircle2 size={16} color="#10b981" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </SuiteLayout>
  );
}
