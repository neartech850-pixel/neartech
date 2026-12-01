import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { School, ArrowRight, Loader2 } from 'lucide-react';
import { supabase } from '../../../lib/supabaseClient';
import '../../../components/layout/SuiteLayout.css';
import SuiteAuthScene from '../../../components/layout/SuiteAuthScene';

export default function MuridLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError(null);
      
      const { data, error: fetchError } = await supabase
        .from('students')
        .select('*')
        .eq('nis', email)
        .single();

      if (fetchError || !data) {
        throw new Error('NIS tidak ditemukan.');
      }

      if (data.password !== password) {
        throw new Error('Kata sandi salah.');
      }

      // Sukses
      localStorage.setItem('nearschool_role', 'Murid');
      localStorage.setItem('nearschool_student_id', data.id);
      navigate('/nearschool/dashboard/murid');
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
            Portal Murid (Murid)
          </h1>
          <p style={{ fontSize: '1.1rem', opacity: 0.8, lineHeight: '1.6' }}>
            Lihat jadwal kelas, nilai, absensi, dan ujian Anda dengan mudah.
          </p>
        </div>
        <SuiteAuthScene suite="nearschool" />
        <div style={{ opacity: 0.7, fontSize: '0.9rem' }}>
          © {new Date().getFullYear()} NearTech Solutions
        </div>
      </div>
      
      <div className="auth-content">
        <div className="auth-form-wrapper">
          <h2 style={{ margin: '0 0 8px', fontSize: '1.8rem', color: '#1e293b' }}>Masuk Portal Murid</h2>
          <p style={{ margin: '0 0 32px', color: '#64748b' }}>Silakan masukkan NIS dan sandi Anda</p>
          
          {error && (
            <div style={{ padding: '12px', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '24px', fontSize: '0.9rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#1e293b', fontSize: '0.9rem' }}>
                NIS
              </label>
              <input 
                type="text" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Masukkan NIS Anda"
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', boxSizing: 'border-box' }}
              />
            </div>
            
            <div style={{ marginBottom: '32px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <label style={{ fontWeight: '500', color: '#1e293b', fontSize: '0.9rem' }}>Kata Sandi</label>
              </div>
              <input 
                type="password" 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi Anda"
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', boxSizing: 'border-box' }}
              />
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
                  Masuk <ArrowRight size={18} />
                </>
              )}
              <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
            </button>
          </form>
          
          <div style={{ marginTop: '32px', textAlign: 'center', fontSize: '0.95rem', color: '#64748b' }}>
            Kembali ke <Link to="/nearschool/login" style={{ color: '#2563eb', fontWeight: '600', textDecoration: 'none' }}>Portal Staf</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
