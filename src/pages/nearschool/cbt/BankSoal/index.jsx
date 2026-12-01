import React, { useState, useEffect } from 'react';
import SuiteLayout from '../../../../components/layout/SuiteLayout';
import { Plus, Edit2, Trash2, FileText, Upload, Loader2, X } from 'lucide-react';
import { supabase } from '../../../../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';

export default function BankSoal() {
  const navigate = useNavigate();
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    code: '',
    subject: '',
    grade: '',
    type: 'Pilihan Ganda'
  });

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('cbt_exams')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      setExams(data || []);
    } catch (err) {
      console.error('Error fetching exams:', err);
      alert('Gagal memuat data ujian');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const { error } = await supabase
        .from('cbt_exams')
        .insert([formData]);

      if (error) throw error;
      
      setShowModal(false);
      setFormData({ code: '', subject: '', grade: '', type: 'Pilihan Ganda' });
      fetchExams();
    } catch (err) {
      console.error('Error creating exam:', err);
      alert('Gagal menyimpan ujian: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus paket soal ini?')) return;
    try {
      const { error } = await supabase.from('cbt_exams').delete().eq('id', id);
      if (error) throw error;
      fetchExams();
    } catch (err) {
      alert('Gagal menghapus data');
    }
  };

  return (
    <SuiteLayout role="Kepala Sekolah" userName="Bpk. Budi Santoso">
      <div className="dashboard-card" style={{ padding: '32px', position: 'relative' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Bank Soal Ujian (CBT)</h2>
            <p style={{ margin: 0, color: '#64748b' }}>Kelola daftar soal ujian pilihan ganda dan esai.</p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button style={{ padding: '10px 16px', background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Upload size={18} /> Import Word/Excel
            </button>
            <button 
              onClick={() => setShowModal(true)}
              style={{ padding: '10px 16px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Plus size={18} /> Buat Paket Soal
            </button>
          </div>
        </div>

        <div style={{ overflowX: 'auto', minHeight: '300px' }}>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px', color: '#3b82f6' }}>
              <Loader2 size={32} className="spin" style={{ animation: 'spin 1s linear infinite' }} />
              <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
            </div>
          ) : (
            <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
            <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                  <th style={{ padding: '16px', fontWeight: '600' }}>Kode Paket</th>
                  <th style={{ padding: '16px', fontWeight: '600' }}>Mata Pelajaran</th>
                  <th style={{ padding: '16px', fontWeight: '600' }}>Kelas</th>
                  <th style={{ padding: '16px', fontWeight: '600' }}>Jenis Ujian</th>
                  <th style={{ padding: '16px', fontWeight: '600' }}>Jml Soal</th>
                  <th style={{ padding: '16px', fontWeight: '600' }}>Status</th>
                  <th style={{ padding: '16px', fontWeight: '600', textAlign: 'right' }}>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {exams.length === 0 ? (
                  <tr>
                    <td colSpan="7" style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>Belum ada data bank soal.</td>
                  </tr>
                ) : exams.map((q) => (
                  <tr key={q.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '16px', color: '#1e293b', fontWeight: '600' }}>{q.code}</td>
                    <td style={{ padding: '16px', color: '#475569', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FileText size={16} color="#3b82f6" /> {q.subject}
                    </td>
                    <td style={{ padding: '16px', color: '#475569' }}>{q.grade}</td>
                    <td style={{ padding: '16px', color: '#475569' }}>{q.type}</td>
                    <td style={{ padding: '16px', color: '#475569' }}>{q.question_count} Butir</td>
                    <td style={{ padding: '16px' }}>
                      <span style={{ 
                        padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600',
                        background: q.status === 'Aktif' ? '#dcfce7' : '#f1f5f9',
                        color: q.status === 'Aktif' ? '#16a34a' : '#64748b'
                      }}>
                        {q.status}
                      </span>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button onClick={() => navigate(`/nearschool/cbt/bank-soal/edit/${q.id}`)} style={{ padding: '6px', background: '#eff6ff', color: '#3b82f6', border: 'none', borderRadius: '6px', cursor: 'pointer' }}><Edit2 size={16} /></button>
                        <button onClick={() => handleDelete(q.id)} style={{ padding: '6px', background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '6px', cursor: 'pointer' }}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </div>

        {/* Modal Buat Soal */}
        {showModal && (
          <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 }}>
            <div className="suite-modal-panel" style={{ background: 'white', padding: '32px', borderRadius: '16px', width: '100%', maxWidth: '500px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ margin: 0, fontSize: '1.4rem' }}>Buat Paket Soal Baru</h3>
                <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}><X size={24} color="#64748b" /></button>
              </div>
              <form onSubmit={handleCreate}>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Kode Paket (Unik)</label>
                  <input required value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} placeholder="Contoh: MAT-X-01" style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Mata Pelajaran</label>
                  <input required value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} placeholder="Contoh: Matematika" style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Kelas</label>
                  <input required value={formData.grade} onChange={e => setFormData({...formData, grade: e.target.value})} placeholder="Contoh: Kelas X" style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Jenis Ujian</label>
                  <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', boxSizing: 'border-box', background: 'white' }}>
                    <option value="Pilihan Ganda">Pilihan Ganda</option>
                    <option value="Campuran">Campuran (PG & Esai)</option>
                    <option value="Esai">Esai</option>
                  </select>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', border: 'none', borderRadius: '8px', fontWeight: '600', color: '#475569', cursor: 'pointer' }}>Batal</button>
                  <button type="submit" disabled={saving} style={{ flex: 1, padding: '12px', background: '#3b82f6', border: 'none', borderRadius: '8px', fontWeight: '600', color: 'white', cursor: saving ? 'not-allowed' : 'pointer' }}>
                    {saving ? 'Menyimpan...' : 'Simpan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </SuiteLayout>
  );
}
