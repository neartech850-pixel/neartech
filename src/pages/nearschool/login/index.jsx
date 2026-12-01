import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { School, ArrowRight, Loader2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';
import '../../../components/layout/SuiteLayout.css';
import SuiteAuthScene from '../../../components/layout/SuiteAuthScene';

export default function NearschoolLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Guru');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();

    // Bypass Supabase Auth for 'Guru', check against teachers table
    if (role === 'Guru') {
      try {
        setLoading(true);
        setError(null);
        if (!isSupabaseConfigured) {
          throw new Error('Layanan login belum dikonfigurasi. Hubungi admin sekolah.');
        }
        
        // Cek unique_code di tabel teachers (variabel state 'email' menampung input pengguna)
        const { data, error: fetchError } = await supabase
          .from('teachers')
          .select('id, password, status')
          .eq('unique_code', email.trim())
          .maybeSingle();

        if (fetchError) {
          throw new Error(`Gagal memeriksa akun guru: ${fetchError.message}`);
        }
        if (!data) {
          throw new Error('Kode Unik tidak ditemukan.');
        }

        if (data.password !== password) {
          throw new Error('Kata sandi salah.');
        }
        if (data.status !== 'active') {
          throw new Error('Akun guru tidak aktif. Hubungi admin sekolah.');
        }

        // Sukses
        localStorage.setItem('nearschool_role', role);
        localStorage.setItem('nearschool_teacher_id', data.id);
        navigate('/nearschool/dashboard/guru');
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!isSupabaseConfigured) {
      // If not configured, just do demo login
      localStorage.setItem('nearschool_role', role);
      navigate('/nearschool/dashboard/kepala-sekolah');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      if (data.session) {
        localStorage.setItem('nearschool_role', role);
        navigate('/nearschool/dashboard/kepala-sekolah');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-sidebar">
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.1)', padding: '8px 16px', borderRadius: '30px', marginBottom: '40px' }}>
            <School size={20} />
            <span style={{ fontWeight: '600' }}>NearSchool Suite</span>
          </div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '24px', lineHeight: '1.2' }}>
            Kelola Sekolah Lebih Efisien & Modern
          </h1>
          <p style={{ fontSize: '1.1rem', opacity: 0.8, lineHeight: '1.6' }}>
            Satu platform untuk semua kebutuhan administrasi, akademik, hingga komunikasi dengan orang tua murid.
          </p>
        </div>
        <SuiteAuthScene suite="nearschool" />
        <div style={{ opacity: 0.7, fontSize: '0.9rem' }}>
          © {new Date().getFullYear()} NearTech Solutions
        </div>
      </div>
      
      <div className="auth-content">
        <div className="auth-form-wrapper">
          <h2 style={{ margin: '0 0 8px', fontSize: '1.8rem', color: '#1e293b' }}>Masuk ke Akun Anda</h2>
          <p style={{ margin: '0 0 32px', color: '#64748b' }}>Silakan masukkan kredensial Anda untuk melanjutkan</p>
          
          {error && (
            <div style={{ padding: '12px', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '24px', fontSize: '0.9rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#1e293b', fontSize: '0.9rem' }}>
                {role === 'Guru' ? 'Kode Unik Guru' : 'Email'}
              </label>
              <input 
                type="text" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={role === 'Guru' ? "Masukkan Kode Unik Anda" : "Masukkan email terdaftar"}
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', boxSizing: 'border-box' }}
              />
            </div>
            
            <div style={{ marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <label style={{ fontWeight: '500', color: '#1e293b', fontSize: '0.9rem' }}>Kata Sandi</label>
                <a href="#" style={{ color: '#3b82f6', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '500' }}>Lupa Sandi?</a>
              </div>
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password Anda"
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#1e293b', fontSize: '0.9rem' }}>Masuk Sebagai (Role)</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', boxSizing: 'border-box', background: 'white' }}
              >
                <option value="Kepala Sekolah">Kepala Sekolah</option>
                <option value="Admin Akademik">Admin Akademik / TU</option>
                <option value="Guru">Guru</option>
                <option value="Orang Tua">Orang Tua</option>
              </select>
            </div>
            
            <button 
              type="submit"
              disabled={loading}
              style={{ width: '100%', padding: '14px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', opacity: loading ? 0.7 : 1 }}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="spin" style={{ animation: 'spin 1s linear infinite' }} /> Proses Masuk...
                </>
              ) : (
                <>
                  Masuk Dashboard <ArrowRight size={18} />
                </>
              )}
              <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
            </button>
          </form>
          
          <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '0.95rem', color: '#64748b' }}>
            Murid?{' '}
            <Link to="/nearschool/login/murid" style={{ color: '#2563eb', fontWeight: '600', textDecoration: 'none' }}>
              Masuk ke Portal Murid
            </Link>
          </div>

          <div style={{ marginTop: '16px', textAlign: 'center', fontSize: '0.95rem', color: '#64748b' }}>
            Belum sekolah Anda terdaftar?{' '}
            <Link to="/nearschool/register" style={{ color: '#2563eb', fontWeight: '600', textDecoration: 'none' }}>
              Daftar Sekarang
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
