import React, { useState, useEffect } from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { DollarSign, TrendingUp, CreditCard, ArrowUpRight, ArrowDownRight, Loader2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';

export default function Keuangan() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [totalPemasukan, setTotalPemasukan] = useState(0);
  const [totalPengeluaran, setTotalPengeluaran] = useState(0);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      if (!isSupabaseConfigured) {
        throw new Error('Supabase belum dikonfigurasi. Silakan lengkapi file .env');
      }

      const { data, error } = await supabase
        .from('school_transactions')
        .select('*')
        .order('transaction_date', { ascending: false });

      if (error) throw error;
      
      const trxs = data || [];
      setTransactions(trxs);

      // Hitung total
      const pemasukan = trxs.filter(t => t.type === 'Pemasukan').reduce((sum, t) => sum + Number(t.amount), 0);
      const pengeluaran = trxs.filter(t => t.type === 'Pengeluaran').reduce((sum, t) => sum + Number(t.amount), 0);
      
      setTotalPemasukan(pemasukan);
      setTotalPengeluaran(pengeluaran);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <SuiteLayout role="Kepala Sekolah" userName="Bpk. Budi Santoso">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '24px', marginBottom: '24px' }}>
        <div style={{ background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', padding: '24px', borderRadius: '16px', color: 'white' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontWeight: 'normal', opacity: 0.9 }}>Total Pemasukan</h3>
            <DollarSign size={24} opacity={0.8} />
          </div>
          <h2 style={{ margin: '0 0 8px', fontSize: '2rem' }}>{loading ? '...' : formatRupiah(totalPemasukan)}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', background: 'rgba(255,255,255,0.2)', padding: '4px 12px', borderRadius: '20px', width: 'fit-content' }}>
            <ArrowUpRight size={16} />
            <span>Terhubung Supabase</span>
          </div>
        </div>

        <div style={{ background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ margin: 0, fontWeight: 'normal', color: '#64748b' }}>Pengeluaran Operasional</h3>
            <TrendingUp size={24} color="#ef4444" />
          </div>
          <h2 style={{ margin: '0 0 8px', fontSize: '2rem', color: '#1e293b' }}>{loading ? '...' : formatRupiah(totalPengeluaran)}</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', color: '#ef4444' }}>
            <ArrowDownRight size={16} />
            <span>Terhubung Supabase</span>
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

        {error && (
          <div style={{ padding: '16px', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '24px' }}>
            Error: {error}
          </div>
        )}

        <div style={{ overflowX: 'auto' }}>
          <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
          <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                <th style={{ padding: '16px', fontWeight: '600' }}>Kode Transaksi</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Nama/Murid</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Keterangan</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Tanggal</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Nominal</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>
                    <Loader2 size={32} color="#3b82f6" style={{ animation: 'spin 1s linear infinite' }} />
                    <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
                  </td>
                </tr>
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    Belum ada data transaksi keuangan di database.
                  </td>
                </tr>
              ) : (
                transactions.map((trx) => (
                  <tr key={trx.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '16px', color: '#1e293b', fontWeight: '500' }}>{trx.trx_code}</td>
                    <td style={{ padding: '16px', color: '#475569' }}>{trx.student_name || '-'}</td>
                    <td style={{ padding: '16px', color: '#475569' }}>
                      <span style={{ 
                        display: 'inline-block', 
                        padding: '2px 8px', 
                        borderRadius: '4px', 
                        fontSize: '0.75rem', 
                        fontWeight: '600',
                        marginRight: '8px',
                        background: trx.type === 'Pemasukan' ? '#dcfce7' : '#fee2e2',
                        color: trx.type === 'Pemasukan' ? '#16a34a' : '#ef4444'
                      }}>
                        {trx.type}
                      </span>
                      {trx.category}
                    </td>
                    <td style={{ padding: '16px', color: '#64748b' }}>{formatDate(trx.transaction_date)}</td>
                    <td style={{ padding: '16px', color: '#1e293b', fontWeight: '600' }}>
                      {trx.type === 'Pemasukan' ? '+' : '-'}{formatRupiah(trx.amount)}
                    </td>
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
                ))
              )}
            </tbody>
          </table>
          </div>
        </div>
      </div>
    </SuiteLayout>
  );
}
