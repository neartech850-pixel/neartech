import React, { useState } from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, Trash2, Loader2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';

export default function DataSiswaDelete() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleDelete = async () => {
    if (!isSupabaseConfigured) {
      setError('Supabase belum dikonfigurasi. Silakan lengkapi file .env');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const { error } = await supabase
        .from('students')
        .delete()
        .eq('id', id);

      if (error) throw error;
      navigate('/nearschool/data-siswa');
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <SuiteLayout role="Tata Usaha" userName="Pak Rudi">
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
        <div className="dashboard-card" style={{ padding: '40px', maxWidth: '480px', textAlign: 'center' }}>
          
          <div style={{ width: '64px', height: '64px', background: '#fee2e2', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 24px' }}>
            <AlertTriangle size={32} color="#ef4444" />
          </div>
          
          <h2 style={{ margin: '0 0 12px', color: '#1e293b' }}>Hapus Data Siswa?</h2>
          <p style={{ margin: '0 0 24px', color: '#64748b', lineHeight: '1.6' }}>
            Anda yakin ingin menghapus data siswa dengan ID <strong>{id}</strong>? Tindakan ini tidak dapat dibatalkan dan semua riwayat akademik siswa ini akan terhapus.
          </p>

          {error && (
            <div style={{ padding: '16px', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '24px', textAlign: 'left' }}>
              Error: {error}
            </div>
          )}

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <Link to="/nearschool/data-siswa" style={{ textDecoration: 'none', flex: 1 }}>
              <button type="button" disabled={loading} style={{ width: '100%', padding: '12px 24px', background: '#f8fafc', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer' }}>
                Batal
              </button>
            </Link>
            <button 
              type="button" 
              onClick={handleDelete}
              disabled={loading}
              style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px 24px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="spin" style={{ animation: 'spin 1s linear infinite' }} /> Menghapus...
                </>
              ) : (
                <>
                  <Trash2 size={18} /> Ya, Hapus
                </>
              )}
              <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
            </button>
          </div>
          
        </div>
      </div>
    </SuiteLayout>
  );
}
