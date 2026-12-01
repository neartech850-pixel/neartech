import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle, ArrowRight, Loader2, School } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';
import '../../../components/layout/SuiteLayout.css';
import SuiteAuthScene from '../../../components/layout/SuiteAuthScene';

export default function NearschoolVerify() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState(null);

  useEffect(() => {
    // When the user clicks the email link, Supabase automatically parses the hash and creates a session.
    // We just wait briefly for it to happen, then check the session.
    const checkSession = async () => {
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      const { data } = await supabase.auth.getSession();
      setSession(data.session);
      setLoading(false);
    };

    // Small delay to ensure Supabase client finishes processing the URL hash
    const timer = setTimeout(() => {
      checkSession();
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="auth-container">
      <div className="auth-sidebar" style={{ background: 'linear-gradient(135deg, #10b981 0%, #047857 100%)' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.2)', padding: '8px 16px', borderRadius: '30px', marginBottom: '40px' }}>
            <School size={20} />
            <span style={{ fontWeight: '600' }}>NearSchool Suite</span>
          </div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '24px', lineHeight: '1.2' }}>
            Verifikasi Selesai!
          </h1>
          <p style={{ fontSize: '1.1rem', opacity: 0.9, lineHeight: '1.6' }}>
            Langkah terakhir telah selesai. Selamat bergabung dalam ekosistem digital pendidikan masa depan.
          </p>
        </div>
        <SuiteAuthScene suite="nearschool" />
        <div style={{ opacity: 0.8, fontSize: '0.9rem' }}>
          © {new Date().getFullYear()} NearTech Solutions
        </div>
      </div>
      
      <div className="auth-content">
        <div className="auth-form-wrapper" style={{ textAlign: 'center', maxWidth: '400px' }}>
          
          {loading ? (
            <div style={{ padding: '40px' }}>
              <Loader2 size={48} color="#10b981" className="spin" style={{ animation: 'spin 1s linear infinite', margin: '0 auto 24px' }} />
              <h2 style={{ margin: '0 0 8px', fontSize: '1.5rem', color: '#1e293b' }}>Memverifikasi...</h2>
              <p style={{ color: '#64748b' }}>Mohon tunggu sebentar, kami sedang mengamankan sesi Anda.</p>
              <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
            </div>
          ) : (
            <>
              <div style={{ width: '80px', height: '80px', background: '#dcfce7', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', margin: '0 auto 24px' }}>
                <CheckCircle size={40} color="#10b981" />
              </div>
              
              <h2 style={{ margin: '0 0 12px', fontSize: '1.8rem', color: '#1e293b' }}>Email Terverifikasi!</h2>
              <p style={{ margin: '0 0 32px', color: '#64748b', lineHeight: '1.6' }}>
                Terima kasih! Email instansi Anda telah berhasil dikonfirmasi. Akun NearSchool Anda kini aktif sepenuhnya.
              </p>
              
              {session ? (
                <Link to="/nearschool/dashboard/kepala-sekolah" style={{ display: 'block', textDecoration: 'none' }}>
                  <button 
                    type="button"
                    style={{ width: '100%', padding: '14px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
                  >
                    Masuk ke Dashboard <ArrowRight size={18} />
                  </button>
                </Link>
              ) : (
                <Link to="/nearschool/login" style={{ display: 'block', textDecoration: 'none' }}>
                  <button 
                    type="button"
                    style={{ width: '100%', padding: '14px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
                  >
                    Masuk ke Akun Anda <ArrowRight size={18} />
                  </button>
                </Link>
              )}
            </>
          )}

        </div>
      </div>
    </div>
  );
}
