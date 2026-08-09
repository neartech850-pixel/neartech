import React, { useState, useEffect } from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Trash2, Search, Loader2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';

export default function DataSiswaRead() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      if (!isSupabaseConfigured) {
        throw new Error('Supabase belum dikonfigurasi. Silakan lengkapi file .env');
      }

      const { data, error } = await supabase
        .from('students')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setStudents(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SuiteLayout role="Tata Usaha" userName="Pak Rudi">
      <div className="dashboard-card" style={{ padding: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Data Siswa</h2>
            <p style={{ margin: 0, color: '#64748b' }}>Kelola data induk siswa di sekolah Anda (Terhubung ke Supabase).</p>
          </div>
          <Link to="/nearschool/data-siswa/create" style={{ textDecoration: 'none' }}>
            <button style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' }}>
              <Plus size={18} /> Tambah Siswa
            </button>
          </Link>
        </div>

        <div style={{ display: 'flex', marginBottom: '20px', background: '#f8fafc', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', alignItems: 'center', gap: '12px' }}>
          <Search size={20} color="#94a3b8" />
          <input 
            type="text" 
            placeholder="Cari nama atau NIS siswa..." 
            style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.95rem' }} 
          />
        </div>

        {error && (
          <div style={{ padding: '16px', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '24px' }}>
            Error: {error}
          </div>
        )}

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                <th style={{ padding: '16px', fontWeight: '600' }}>NIS</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Nama Lengkap</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Kelas</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Kata Sandi</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Status</th>
                <th style={{ padding: '16px', fontWeight: '600', textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '40px' }}>
                    <Loader2 size={32} color="#3b82f6" className="spin" style={{ animation: 'spin 1s linear infinite' }} />
                    <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    Belum ada data siswa.
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '16px', color: '#1e293b', fontWeight: '500' }}>{student.nis}</td>
                    <td style={{ padding: '16px', color: '#1e293b' }}>{student.full_name}</td>
                    <td style={{ padding: '16px', color: '#475569' }}>{student.class_name}</td>
                    <td style={{ padding: '16px', color: '#475569', fontFamily: 'monospace' }}>{student.password || '123456'}</td>
                    <td style={{ padding: '16px' }}>
                      <span style={{ 
                        padding: '4px 12px', 
                        borderRadius: '20px', 
                        fontSize: '0.8rem', 
                        fontWeight: '600',
                        background: student.status === 'Aktif' ? '#dcfce7' : '#fee2e2',
                        color: student.status === 'Aktif' ? '#16a34a' : '#ef4444'
                      }}>
                        {student.status}
                      </span>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right' }}>
                      <Link to={`/nearschool/data-siswa/update/${student.id}`} style={{ color: '#3b82f6', marginRight: '16px', display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '500' }}>
                        <Edit2 size={16} /> Edit
                      </Link>
                      <Link to={`/nearschool/data-siswa/delete/${student.id}`} style={{ color: '#ef4444', display: 'inline-flex', alignItems: 'center', gap: '4px', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '500' }}>
                        <Trash2 size={16} /> Hapus
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </SuiteLayout>
  );
}
