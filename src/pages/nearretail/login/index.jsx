import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, ArrowRight, Loader2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';
import '../../../components/layout/SuiteLayout.css';
import SuiteAuthScene from '../../../components/layout/SuiteAuthScene';

export default function NearretailLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Admin');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!isSupabaseConfigured) {
      localStorage.setItem('nearretail_role', role);
      navigate('/nearretail/dashboard');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        if (error.message === 'Invalid login credentials') {
          throw new Error('Email atau kata sandi salah. Jika lupa kata sandi, pilih Lupa Sandi.');
        }
        throw error;
      }
      if (data.session) {
        // Fetch role from nret_users
        const { data: userData, error: userError } = await supabase
          .from('nret_users')
          .select('role')
          .eq('email', email)
          .single();

        if (userError || !userData) {
          // If not registered in our employee table, sign out
          await supabase.auth.signOut();
          throw new Error("Akun Anda tidak terdaftar sebagai Pegawai.");
        }

        const realRole = userData.role;

        // Strict Role Validation
        if (realRole !== role) {
          await supabase.auth.signOut();
          throw new Error(`Akses ditolak! Anda terdaftar sebagai ${realRole}, bukan ${role}.`);
        }

        localStorage.setItem('nearretail_role', realRole);
        navigate('/nearretail/dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-sidebar" style={{ background: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.1)', padding: '8px 16px', borderRadius: '30px', marginBottom: '40px' }}>
            <ShoppingBag size={20} />
            <span style={{ fontWeight: '600' }}>NearRetail Suite</span>
          </div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '24px', lineHeight: '1.2' }}>
            Transformasi Digital Bisnis Ritel Anda
          </h1>
          <p style={{ fontSize: '1.1rem', opacity: 0.8, lineHeight: '1.6' }}>
            Kendali penuh untuk transaksi, inventori, dan analitik toko Anda.
          </p>
        </div>
        <SuiteAuthScene suite="nearretail" />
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
                <Link to="/nearretail/reset-password" style={{ color: '#2563eb', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '500' }}>Lupa Sandi?</Link>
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
                <option value="Admin">Manajer Toko (Admin)</option>
                <option value="Kasir">Kasir</option>
                <option value="Gudang">Staf Gudang</option>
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
        </div>
      </div>
    </div>
  );
}
