import React from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { Mail, ArrowDownToLine, ArrowUpFromLine, Box, Wallet, FileText } from 'lucide-react';

export default function DashboardTataUsaha() {
  return (
    <SuiteLayout role="Tata Usaha" userName="Pak Rudi">
      
      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        
        {/* Surat Masuk */}
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3>Surat Masuk</h3>
            <a href="#" className="card-action-link">Lihat Semua</a>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <ArrowDownToLine size={18} color="#10b981" style={{ marginTop: '4px' }} />
              <div>
                <p style={{ margin: '0 0 4px', fontWeight: '500', color: '#1e293b' }}>Dinas Pendidikan Kota</p>
                <p style={{ margin: '0 0 4px', fontSize: '0.85rem', color: '#475569' }}>Permintaan Data Sekolah</p>
                <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8' }}>20 Mei 2024</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <ArrowDownToLine size={18} color="#10b981" style={{ marginTop: '4px' }} />
              <div>
                <p style={{ margin: '0 0 4px', fontWeight: '500', color: '#1e293b' }}>Yayasan Pendidikan</p>
                <p style={{ margin: '0 0 4px', fontSize: '0.85rem', color: '#475569' }}>Pemberitahuan Rapat</p>
                <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8' }}>19 Mei 2024</p>
              </div>
            </div>
          </div>
        </div>

        {/* Surat Keluar */}
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3>Surat Keluar</h3>
            <a href="#" className="card-action-link">Lihat Semua</a>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <ArrowUpFromLine size={18} color="#3b82f6" style={{ marginTop: '4px' }} />
              <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between' }}>
                <p style={{ margin: '0 0 4px', fontWeight: '500', color: '#1e293b' }}>Surat Permohonan</p>
                <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8' }}>20 Mei 2024</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <ArrowUpFromLine size={18} color="#3b82f6" style={{ marginTop: '4px' }} />
              <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between' }}>
                <p style={{ margin: '0 0 4px', fontWeight: '500', color: '#1e293b' }}>Undangan Rapat</p>
                <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8' }}>19 Mei 2024</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
              <ArrowUpFromLine size={18} color="#3b82f6" style={{ marginTop: '4px' }} />
              <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between' }}>
                <p style={{ margin: '0 0 4px', fontWeight: '500', color: '#1e293b' }}>Surat Keterangan</p>
                <p style={{ margin: 0, fontSize: '0.75rem', color: '#94a3b8' }}>17 Mei 2024</p>
              </div>
            </div>
          </div>
        </div>

        {/* Data Siswa Stats */}
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3>Data Siswa</h3>
            <a href="#" className="card-action-link">Lihat Detail</a>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ color: '#64748b' }}>Total Siswa</span>
              <span style={{ fontWeight: '600', color: '#1e293b' }}>1.250</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '12px', borderBottom: '1px solid #f1f5f9' }}>
              <span style={{ color: '#64748b' }}>Siswa Aktif</span>
              <span style={{ fontWeight: '600', color: '#10b981' }}>1.210</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: '#64748b' }}>Siswa Non-Aktif</span>
              <span style={{ fontWeight: '600', color: '#ef4444' }}>40</span>
            </div>
          </div>
        </div>

      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
        
        {/* Inventaris */}
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3>Inventaris</h3>
            <a href="#" className="card-action-link">Lihat Inventaris</a>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ textAlign: 'center' }}>
              <p style={{ margin: '0 0 8px', color: '#64748b', fontSize: '0.9rem' }}>Total Barang</p>
              <h2 style={{ margin: 0, fontSize: '2rem', color: '#1e293b' }}>356</h2>
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{ margin: '0 0 8px', color: '#64748b', fontSize: '0.9rem' }}>Baik</p>
              <h2 style={{ margin: 0, fontSize: '2rem', color: '#10b981' }}>320</h2>
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{ margin: '0 0 8px', color: '#64748b', fontSize: '0.9rem' }}>Rusak</p>
              <h2 style={{ margin: 0, fontSize: '2rem', color: '#ef4444' }}>36</h2>
            </div>
          </div>
        </div>

        {/* Keuangan Sekolah */}
        <div className="dashboard-card">
          <div className="dashboard-card-header">
            <h3>Keuangan Sekolah</h3>
            <a href="#" className="card-action-link">Lihat Laporan</a>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ margin: '0 0 8px', color: '#64748b', fontSize: '0.9rem' }}>Pemasukan Bulan Ini</p>
              <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#10b981' }}>Rp 312.750.000</h2>
            </div>
            <div>
              <p style={{ margin: '0 0 8px', color: '#64748b', fontSize: '0.9rem' }}>Pengeluaran Bulan Ini</p>
              <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#ef4444' }}>Rp 198.450.000</h2>
            </div>
          </div>
        </div>

      </div>

    </SuiteLayout>
  );
}
