import React, { useState, useEffect } from 'react';
import SuiteLayout from '../../../../components/layout/SuiteLayout';
import { Calendar, Clock, Key, Play, Loader2, Plus, X } from 'lucide-react';
import { supabase } from '../../../../lib/supabaseClient';

export default function JadwalUjian() {
  const [sessions, setSessions] = useState([]);
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    exam_id: '',
    date: '',
    time_start: '',
    time_end: '',
    duration_minutes: 120,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch Sessions with related exam data
      const { data: sessionData, error: sessionError } = await supabase
        .from('cbt_sessions')
        .select(`
          *,
          cbt_exams (
            subject,
            code
          )
        `)
        .order('date', { ascending: false });

      if (sessionError) throw sessionError;
      setSessions(sessionData || []);

      // Fetch Exams for the dropdown
      const { data: examData } = await supabase.from('cbt_exams').select('*');
      setExams(examData || []);
      if (examData?.length > 0) {
        setFormData(prev => ({ ...prev, exam_id: examData[0].id }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const generateToken = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let token = '';
    for (let i = 0; i < 6; i++) {
      token += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return token;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const token = generateToken();
      const { error } = await supabase
        .from('cbt_sessions')
        .insert([{ ...formData, token }]);

      if (error) throw error;
      
      setShowModal(false);
      fetchData();
    } catch (err) {
      alert('Gagal menyimpan jadwal: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id, newStatus) => {
    try {
      await supabase.from('cbt_sessions').update({ status: newStatus }).eq('id', id);
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <SuiteLayout role="Kepala Sekolah" userName="Bpk. Budi Santoso">
      <div className="dashboard-card" style={{ padding: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Jadwal & Sesi Ujian</h2>
            <p style={{ margin: 0, color: '#64748b' }}>Atur jadwal pelaksanaan CBT dan <i>generate</i> Token akses.</p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            style={{ padding: '10px 16px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <Calendar size={18} /> Tambah Jadwal Baru
          </button>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '64px 0', color: '#3b82f6' }}>
            <Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} />
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '24px' }}>
            {sessions.length === 0 ? (
              <div style={{ color: '#64748b' }}>Belum ada jadwal ujian.</div>
            ) : sessions.map((sesi) => (
              <div key={sesi.id} style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px', position: 'relative', overflow: 'hidden' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: sesi.status === 'Sedang Berlangsung' ? '#3b82f6' : sesi.status === 'Selesai' ? '#10b981' : '#f59e0b' }}></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                  <div>
                    <h3 style={{ margin: 0, color: '#1e293b', fontSize: '1.2rem' }}>{sesi.cbt_exams?.subject || 'Unknown'}</h3>
                    <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#64748b' }}>Kode: {sesi.cbt_exams?.code}</p>
                  </div>
                  <span style={{ 
                    padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600',
                    background: sesi.status === 'Sedang Berlangsung' ? '#eff6ff' : sesi.status === 'Selesai' ? '#ecfdf5' : '#fef3c7',
                    color: sesi.status === 'Sedang Berlangsung' ? '#2563eb' : sesi.status === 'Selesai' ? '#10b981' : '#d97706'
                  }}>
                    {sesi.status}
                  </span>
                </div>
                
                <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#475569', fontSize: '0.9rem' }}>
                    <Calendar size={16} color="#64748b" /> {sesi.date}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#475569', fontSize: '0.9rem' }}>
                    <Clock size={16} color="#64748b" /> {sesi.time_start} - {sesi.time_end}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#475569', fontSize: '0.9rem' }}>
                    <Key size={16} color="#f59e0b" /> Token: <strong>{sesi.token}</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  {sesi.status === 'Akan Datang' && (
                    <button onClick={() => updateStatus(sesi.id, 'Sedang Berlangsung')} style={{ flex: 1, padding: '10px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                      <Play size={16} fill="white" /> Mulai Sesi
                    </button>
                  )}
                  {sesi.status === 'Sedang Berlangsung' && (
                    <button onClick={() => updateStatus(sesi.id, 'Selesai')} style={{ flex: 1, padding: '10px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                      Akhiri Sesi
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal Tambah Jadwal */}
        {showModal && (
          <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 }}>
            <div className="suite-modal-panel" style={{ background: 'white', padding: '32px', borderRadius: '16px', width: '100%', maxWidth: '500px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ margin: 0, fontSize: '1.4rem' }}>Tambah Jadwal Ujian</h3>
                <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={24} color="#64748b" /></button>
              </div>
              <form onSubmit={handleCreate}>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Pilih Paket Soal</label>
                  <select required value={formData.exam_id} onChange={e => setFormData({...formData, exam_id: e.target.value})} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px', background: 'white' }}>
                    {exams.map(ex => <option key={ex.id} value={ex.id}>{ex.subject} ({ex.code})</option>)}
                  </select>
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Tanggal Ujian</label>
                  <input type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px' }} />
                </div>
                <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Jam Mulai</label>
                    <input type="time" required value={formData.time_start} onChange={e => setFormData({...formData, time_start: e.target.value})} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Jam Selesai</label>
                    <input type="time" required value={formData.time_end} onChange={e => setFormData({...formData, time_end: e.target.value})} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px' }} />
                  </div>
                </div>
                <div style={{ marginBottom: '24px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Durasi (Menit)</label>
                  <input type="number" required value={formData.duration_minutes} onChange={e => setFormData({...formData, duration_minutes: e.target.value})} style={{ width: '100%', padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px' }} />
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', border: 'none', borderRadius: '8px', fontWeight: '600', color: '#475569', cursor: 'pointer' }}>Batal</button>
                  <button type="submit" disabled={saving} style={{ flex: 1, padding: '12px', background: '#3b82f6', border: 'none', borderRadius: '8px', fontWeight: '600', color: 'white', cursor: saving ? 'not-allowed' : 'pointer' }}>
                    {saving ? 'Membuat...' : 'Buat Jadwal & Token'}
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
