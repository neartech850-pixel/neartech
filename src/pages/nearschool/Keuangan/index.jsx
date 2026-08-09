import React from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { DollarSign, TrendingUp, CreditCard, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export default function Keuangan() {
  const transactions = [
    { id: 'TRX-001', student: 'Andi Saputra', type: 'SPP Bulan Agustus', amount: 'Rp 500.000', status: 'Lunas', date: '10 Aug 2025' },
    { id: 'TRX-002', student: 'Siti Sarah', type: 'Uang Gedung', amount: 'Rp 2.000.000', status: 'Cicilan 1', date: '09 Aug 2025' },
    { id: 'TRX-003', student: 'Budi Doremi', type: 'SPP Bulan Agustus', amount: 'Rp 500.000', status: 'Lunas', date: '08 Aug 2025' },
  ];

  return (
    <SuiteLayout role="Kepala Sekolah" userName="Bpk. Budi Santoso">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '24px' }}>
        <div style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', padding: '24px', borderRadius: '16px', color: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontWeight: 'normal', opacity: 0.9 }}>Total Pemasukan Bulan Ini</h3>
            <DollarSign size={24} opacity={0.8} />
          </div>
          <h2 style={{ margin: '0 0 8px', fontSize: '2rem' }}>Rp 45.500.000</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '20px', width: 'fit-content' }}>
            <ArrowUpRight size={16} />
            <span>+12.5% dari bulan lalu</span>
          </div>
        </div>

        <div style={{ background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontWeight: 'normal', color: '#64748b' }}>Pengeluaran Operasional</h3>
            <TrendingUp size={24} color="#ef4444" />
          </div>
          <h2 style={{ margin: '0 0 8px', fontSize: '2rem', color: '#1e293b' }}>Rp 12.300.000</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: '#ef4444' }}>
            <ArrowDownRight size={16} />
            <span>+2.1% dari bulan lalu</span>
          </div>
        </div>
      </div>

      <div className="dashboard-card" style={{ padding: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ margin: 0, color: '#1e293b' }}>Transaksi Terbaru</h2>
          <button style={{ padding: '8px 16px', background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', display: 'flex', gap: '8px', alignItems: 'center' }}>
            <CreditCard size={16} /> Buat Tagihan
          </button>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
              <th style={{ padding: '16px', fontWeight: '600' }}>ID Transaksi</th>
              <th style={{ padding: '16px', fontWeight: '600' }}>Siswa</th>
              <th style={{ padding: '16px', fontWeight: '600' }}>Jenis Pembayaran</th>
              <th style={{ padding: '16px', fontWeight: '600' }}>Tanggal</th>
              <th style={{ padding: '16px', fontWeight: '600' }}>Nominal</th>
              <th style={{ padding: '16px', fontWeight: '600' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((trx) => (
              <tr key={trx.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '16px', color: '#1e293b', fontWeight: '500' }}>{trx.id}</td>
                <td style={{ padding: '16px', color: '#475569' }}>{trx.student}</td>
                <td style={{ padding: '16px', color: '#475569' }}>{trx.type}</td>
                <td style={{ padding: '16px', color: '#64748b' }}>{trx.date}</td>
                <td style={{ padding: '16px', color: '#1e293b', fontWeight: '600' }}>{trx.amount}</td>
                <td style={{ padding: '16px' }}>
                  <span style={{ 
                    padding: '4px 12px', 
                    borderRadius: '20px', 
                    fontSize: '0.8rem', 
                    fontWeight: '600',
                    background: trx.status === 'Lunas' ? '#dcfce7' : '#fef3c7',
                    color: trx.status === 'Lunas' ? '#16a34a' : '#d97706'
                  }}>
                    {trx.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </SuiteLayout>
  );
}
