import React, { useState, useEffect } from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { Bell, Megaphone, Plus, Loader2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';

export default function Pengumuman() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      if (!isSupabaseConfigured) {
        throw new Error('Supabase belum dikonfigurasi.');
      }

      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAnnouncements(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Helper to format date
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  return (
    <SuiteLayout role="Kepala Sekolah" userName="Bpk. Budi Santoso">
      <div className="dashboard-card" style={{ padding: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
          <div>
            <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Papan Pengumuman</h2>
            <p style={{ margin: 0, color: '#64748b' }}>Sebarkan informasi penting ke seluruh warga sekolah (Real-time dari Supabase).</p>
          </div>
          <button style={{ padding: '10px 20px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Plus size={18} /> Buat Pengumuman Baru
          </button>
        </div>

        {error && (
          <div style={{ padding: '16px', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '24px' }}>
            Error: {error}
          </div>
        )}

        {loading ? (
           <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
             <Loader2 size={32} color="#3b82f6" style={{ animation: 'spin 1s linear infinite' }} />
             <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
           </div>
        ) : announcements.length === 0 ? (
           <div style={{ textAlign: 'center', padding: '40px', color: '#64748b', border: '1px dashed #cbd5e1', borderRadius: '8px' }}>
             Belum ada pengumuman yang diterbitkan.
           </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {announcements.map((ann) => (
              <div key={ann.id} style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px', display: 'flex', gap: '20px' }}>
                <div style={{ background: '#eff6ff', padding: '16px', borderRadius: '50%', height: 'fit-content', color: '#3b82f6' }}>
                  <Megaphone size={24} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <h3 style={{ margin: 0, color: '#1e293b', fontSize: '1.1rem' }}>{ann.title}</h3>
                    <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                      {formatDate(ann.published_at || ann.created_at)}
                    </span>
                  </div>
                  <span style={{ display: 'inline-block', padding: '4px 10px', background: '#f1f5f9', color: '#475569', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '600', marginBottom: '12px' }}>
                    TARGET: {ann.target_type ? ann.target_type.toUpperCase() : 'ALL'}
                  </span>
                  <p style={{ margin: 0, color: '#475569', lineHeight: '1.5' }}>{ann.content}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </SuiteLayout>
  );
}
