import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Utensils, ArrowRight, Loader2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';
import '../../../components/layout/SuiteLayout.css';

export default function NearrestoLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Admin');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();

    const getFriendlyName = (roleStr) => {
      if (roleStr === 'Admin') return 'Manajer Utama';
      if (roleStr === 'Kasir') return 'Kasir Budi';
      if (roleStr === 'Koki') return 'Chef Juna';
      if (roleStr === 'Pelayan') return 'Pelayan Siti';
      return 'Staf Resto';
    };

    if (!isSupabaseConfigured) {
      localStorage.setItem('nearresto_role', role);
      localStorage.setItem('nearresto_name', getFriendlyName(role));
      navigate('/nearresto/dashboard');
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
      
      // Strict Security Check: Hanya izinkan domain nearresto.com
      if (!email.toLowerCase().endsWith('@nearresto.com')) {
        await supabase.auth.signOut();
        throw new Error("Akses ditolak: Akun ini bukan milik staf NearResto (Anda menggunakan email klinik/sekolah).");
      }

      // Strict Role Check: Pastikan email cocok dengan jabatan yang dipilih
      if (!email.toLowerCase().startsWith(role.toLowerCase())) {
        await supabase.auth.signOut();
        throw new Error(`Akses ditolak: Email ini tidak memiliki hak akses sebagai ${role}.`);
      }
      if (data.session) {
        localStorage.setItem('nearresto_role', role);
        localStorage.setItem('nearresto_name', getFriendlyName(role));
        navigate('/nearresto/dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-sidebar" style={{ background: 'linear-gradient(135deg, #d97706 0%, #b45309 100%)' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.1)', padding: '8px 16px', borderRadius: '30px', marginBottom: '40px' }}>
            <Utensils size={20} />
            <span style={{ fontWeight: '600' }}>NearResto Suite</span>
          </div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '24px', lineHeight: '1.2' }}>
            Kelola Bisnis Kuliner Anda Lebih Mudah
          </h1>
          <p style={{ fontSize: '1.1rem', opacity: 0.8, lineHeight: '1.6' }}>
            Platform cerdas untuk mengelola pesanan, stok bahan, hingga laporan penjualan resto.
          </p>
        </div>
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
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#1e293b', fontSize: '0.9rem' }}>Email</label>
              <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Masukkan email terdaftar"
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', boxSizing: 'border-box' }}
              />
            </div>
            
            <div style={{ marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <label style={{ fontWeight: '500', color: '#1e293b', fontSize: '0.9rem' }}>Kata Sandi</label>
                <a href="#" style={{ color: '#d97706', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '500' }}>Lupa Sandi?</a>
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
                onChange={(e) => {
                  const newRole = e.target.value;
                  setRole(newRole);
                  // Auto-fill demo credentials
                  if (newRole === 'Admin') { setEmail('admin@nearresto.com'); setPassword('admin123'); }
                  else if (newRole === 'Kasir') { setEmail('kasir@nearresto.com'); setPassword('kasir123'); }
                  else if (newRole === 'Koki') { setEmail('koki@nearresto.com'); setPassword('koki123'); }
                  else if (newRole === 'Pelayan') { setEmail('pelayan@nearresto.com'); setPassword('pelayan123'); }
                }}
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', boxSizing: 'border-box', background: 'white' }}
              >
                <option value="Admin">Manajer / Owner</option>
                <option value="Kasir">Kasir</option>
                <option value="Koki">Koki / Dapur</option>
                <option value="Pelayan">Pelayan</option>
              </select>
            </div>
            
            <button 
              type="submit"
              disabled={loading}
              style={{ width: '100%', padding: '14px', background: '#d97706', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', opacity: loading ? 0.7 : 1 }}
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
        </div>
      </div>
    </div>
  );
}