import React, { useState, useEffect } from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { Monitor, BookOpen, Calendar, FileText, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';

export default function DashboardMurid() {
  const [studentInfo, setStudentInfo] = useState({ name: 'Murid', nis: '', grade: '' });
  const [recentAnnouncements, setRecentAnnouncements] = useState([]);

  useEffect(() => {
    // Basic init
    const studentId = localStorage.getItem('nearschool_student_id');
    
    async function fetchData() {
      if (!isSupabaseConfigured) return;

      try {
        // Fetch student info
        if (studentId) {
          const { data: studentData } = await supabase
            .from('students')
            .select('*')
            .eq('id', studentId)
            .single();
          
          if (studentData) {
            setStudentInfo({
              name: studentData.full_name || studentData.name || 'Murid',
              nis: studentData.nis || '',
              grade: studentData.class_name || studentData.grade || ''
            });
          }
        }

        // Fetch announcements
        const { data: annData } = await supabase
          .from('announcements')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(3);
        
        if (annData) setRecentAnnouncements(annData);

      } catch (err) {
        console.error('Error fetching data:', err);
      }
    }

    fetchData();
  }, []);

  return (
    <SuiteLayout role="Murid" userName={studentInfo.name}>
      <div style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', borderRadius: '16px', padding: '32px', color: 'white', marginBottom: '32px', boxShadow: '0 10px 15px -3px rgba(59, 130, 246, 0.3)' }}>
          <h1 style={{ fontSize: '2rem', margin: '0 0 8px', fontWeight: 'bold' }}>Selamat Datang, {studentInfo.name}!</h1>
          <p style={{ fontSize: '1.1rem', margin: 0, opacity: 0.9 }}>NIS: {studentInfo.nis} | Kelas: {studentInfo.grade}</p>
        </div>

        <div className="dashboard-grid">
          {/* Menu Ujian CBT */}
          <Link to="/nearschool/cbt/ujian" style={{ textDecoration: 'none', display: 'block' }}>
            <div className="stat-card" style={{ cursor: 'pointer', transition: 'transform 0.2s', ':hover': { transform: 'translateY(-4px)' } }}>
              <div className="stat-card-icon" style={{ backgroundColor: '#e0e7ff', color: '#4f46e5' }}>
                <Monitor size={28} />
              </div>
              <div className="stat-card-info">
                <h3 style={{ fontSize: '1.2rem', marginBottom: '8px', color: '#1e293b' }}>Portal Ujian (CBT)</h3>
                <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>Masuk untuk mengerjakan ujian atau kuis dari guru.</p>
              </div>
              <ChevronRight color="#cbd5e1" style={{ marginLeft: 'auto' }} />
            </div>
          </Link>

          {/* Menu Akademik (Dummy) */}
          <div className="stat-card" style={{ opacity: 0.7 }}>
            <div className="stat-card-icon" style={{ backgroundColor: '#fef3c7', color: '#d97706' }}>
              <BookOpen size={28} />
            </div>
            <div className="stat-card-info">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '8px', color: '#1e293b' }}>Nilai & Rapor</h3>
              <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>Fitur ini akan segera hadir.</p>
            </div>
          </div>

          {/* Menu Jadwal (Dummy) */}
          <div className="stat-card" style={{ opacity: 0.7 }}>
            <div className="stat-card-icon" style={{ backgroundColor: '#dcfce7', color: '#16a34a' }}>
              <Calendar size={28} />
            </div>
            <div className="stat-card-info">
              <h3 style={{ fontSize: '1.2rem', marginBottom: '8px', color: '#1e293b' }}>Jadwal Pelajaran</h3>
              <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>Fitur ini akan segera hadir.</p>
            </div>
          </div>
        </div>

        <div className="dashboard-row" style={{ marginTop: '32px' }}>
          <div className="dashboard-card" style={{ flex: 1 }}>
            <div className="dashboard-card-header">
              <h3>Pengumuman Sekolah</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {recentAnnouncements.length === 0 ? (
                <p style={{ color: '#64748b', textAlign: 'center', marginTop: '20px' }}>Belum ada pengumuman.</p>
              ) : (
                recentAnnouncements.map(ann => (
                  <div key={ann.id} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                    <div style={{ background: '#e0f2fe', padding: '10px', borderRadius: '50%' }}>
                      <FileText size={20} color="#0284c7" />
                    </div>
                    <div>
                      <p style={{ margin: '0 0 8px', fontWeight: '600', color: '#1e293b', fontSize: '1rem' }}>{ann.title}</p>
                      <p style={{ margin: 0, fontSize: '0.9rem', color: '#475569', lineHeight: '1.5' }}>{ann.content}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </SuiteLayout>
  );
}
