import React, { useState, useEffect } from 'react';
import SuiteLayout from '../../../../components/layout/SuiteLayout';
import { MonitorPlay, CheckCircle2, AlertTriangle, Users, Loader2 } from 'lucide-react';
import { supabase } from '../../../../lib/supabaseClient';

export default function MonitorUjian() {
  const [participants, setParticipants] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActiveSessions();
  }, []);

  useEffect(() => {
    if (selectedSessionId) {
      fetchParticipants();
      
      // Realtime subscription!
      const subscription = supabase
        .channel('public:cbt_participants')
        .on('postgres_changes', { 
          event: '*', 
          schema: 'public', 
          table: 'cbt_participants',
          filter: `session_id=eq.${selectedSessionId}`
        }, (payload) => {
          console.log('Realtime update:', payload);
          if (payload.eventType === 'UPDATE') {
            setParticipants(prev => prev.map(p => p.id === payload.new.id ? payload.new : p));
          } else if (payload.eventType === 'INSERT') {
            setParticipants(prev => [...prev, payload.new]);
          }
        })
        .subscribe();

      return () => {
        supabase.removeChannel(subscription);
      };
    }
  }, [selectedSessionId]);

  const fetchActiveSessions = async () => {
    try {
      const { data, error } = await supabase
        .from('cbt_sessions')
        .select('*, cbt_exams(subject)')
        .eq('status', 'Sedang Berlangsung');
        
      if (error) throw error;
      setSessions(data || []);
      if (data && data.length > 0) {
        setSelectedSessionId(data[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchParticipants = async () => {
    try {
      const { data, error } = await supabase
        .from('cbt_participants')
        .select('*')
        .eq('session_id', selectedSessionId)
        .order('started_at', { ascending: false });
        
      if (error) throw error;
      setParticipants(data || []);
    } catch (err) {
      console.error(err);
    }
  };

  const totalPeserta = participants.length;
  const selesaiUjian = participants.filter(p => p.status === 'Selesai').length;
  const terindikasiCurang = participants.filter(p => p.status === 'Terblokir').length;
  const selectedSession = sessions.find(s => s.id === selectedSessionId);

  return (
    <SuiteLayout role="Kepala Sekolah" userName="Bpk. Budi Santoso">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', gap: '24px', marginBottom: '24px' }}>
        <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: '#eff6ff', padding: '16px', borderRadius: '12px', color: '#3b82f6' }}><Users size={24} /></div>
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: '0.9rem', color: '#64748b' }}>Total Peserta Aktif</h3>
            <p style={{ margin: 0, fontSize: '1.4rem', fontWeight: '700', color: '#1e293b' }}>{totalPeserta} Murid</p>
          </div>
        </div>
        <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: '#ecfdf5', padding: '16px', borderRadius: '12px', color: '#10b981' }}><CheckCircle2 size={24} /></div>
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: '0.9rem', color: '#64748b' }}>Selesai Ujian</h3>
            <p style={{ margin: 0, fontSize: '1.4rem', fontWeight: '700', color: '#1e293b' }}>{selesaiUjian} Murid</p>
          </div>
        </div>
        <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: '#fee2e2', padding: '16px', borderRadius: '12px', color: '#ef4444' }}><AlertTriangle size={24} /></div>
          <div>
            <h3 style={{ margin: '0 0 4px', fontSize: '0.9rem', color: '#64748b' }}>Terindikasi Curang</h3>
            <p style={{ margin: 0, fontSize: '1.4rem', fontWeight: '700', color: '#1e293b' }}>{terindikasiCurang} Murid</p>
          </div>
        </div>
      </div>

      <div className="dashboard-card" style={{ padding: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <MonitorPlay size={24} color="#ef4444" className="pulse-icon" />
            <h2 style={{ margin: 0, color: '#1e293b' }}>
              Live Monitoring: {selectedSession ? selectedSession.cbt_exams?.subject : 'Pilih Sesi...'}
            </h2>
          </div>
          
          <select 
            value={selectedSessionId} 
            onChange={(e) => setSelectedSessionId(e.target.value)}
            style={{ padding: '8px 16px', border: '1px solid #cbd5e1', borderRadius: '8px', background: '#f8fafc', fontWeight: '500' }}
          >
            {sessions.length === 0 && <option value="">Tidak ada sesi aktif</option>}
            {sessions.map(s => (
              <option key={s.id} value={s.id}>{s.cbt_exams?.subject} ({s.token})</option>
            ))}
          </select>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '64px', color: '#3b82f6' }}>
            <Loader2 size={32} className="spin" style={{ animation: 'spin 1s linear infinite' }} />
          </div>
        ) : (
          <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
          <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                <th style={{ padding: '16px', fontWeight: '600' }}>ID / Nama Murid</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>IP Address</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Progress Pengerjaan (Live)</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Status</th>
                <th style={{ padding: '16px', fontWeight: '600', textAlign: 'right' }}>Nilai Sementara</th>
              </tr>
            </thead>
            <tbody>
              {participants.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>Belum ada murid yang masuk ke sesi ujian ini.</td>
                </tr>
              ) : participants.map((p) => (
                <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.3s' }}>
                  <td style={{ padding: '16px' }}>
                    <div style={{ color: '#1e293b', fontWeight: '600' }}>{p.student_name}</div>
                    <div style={{ color: '#94a3b8', fontSize: '0.8rem' }}>ID: {p.id.split('-')[0]}</div>
                  </td>
                  <td style={{ padding: '16px', color: '#94a3b8', fontSize: '0.85rem' }}>{p.ip_address || '-'}</td>
                  <td style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ flex: 1, height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{ width: `${p.progress_percentage}%`, height: '100%', background: p.progress_percentage === 100 ? '#10b981' : '#3b82f6', transition: 'width 0.5s ease-out' }}></div>
                      </div>
                      <span style={{ fontSize: '0.85rem', color: '#64748b', minWidth: '40px', fontWeight: '600' }}>{p.progress_percentage}%</span>
                    </div>
                  </td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ 
                      padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600',
                      background: p.status === 'Selesai' ? '#dcfce7' : p.status === 'Mengerjakan' ? '#eff6ff' : p.status === 'Terblokir' ? '#fee2e2' : '#f1f5f9',
                      color: p.status === 'Selesai' ? '#16a34a' : p.status === 'Mengerjakan' ? '#2563eb' : p.status === 'Terblokir' ? '#ef4444' : '#64748b'
                    }}>
                      {p.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'right', fontWeight: '700', color: p.score != null ? '#1e293b' : '#94a3b8' }}>
                    {p.score != null ? p.score : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}
        
        <style>{`
          @keyframes pulse {
            0% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.1); opacity: 0.7; }
            100% { transform: scale(1); opacity: 1; }
          }
          .pulse-icon {
            animation: pulse 2s infinite;
          }
        `}</style>
      </div>
    </SuiteLayout>
  );
}
