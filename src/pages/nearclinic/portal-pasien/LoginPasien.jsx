import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, ArrowRight, Loader2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';
import '../../../components/layout/SuiteLayout.css';
import SuiteAuthScene from '../../../components/layout/SuiteAuthScene';

export default function LoginPasien() {
  const navigate = useNavigate();
  const [rm, setRm] = useState('');
  const [dob, setDob] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);

    if (!isSupabaseConfigured) {
      // Bypass untuk mode demo
      if (rm.toUpperCase() === 'RM-00123' && dob === '1990-01-01') {
        localStorage.setItem('nearclinic_role', 'Pasien');
        localStorage.setItem('nearclinic_name', 'Budi Pasien Demo');
        localStorage.setItem('nearclinic_patient_id', 'demo-patient-1');
        localStorage.setItem('nearclinic_patient_rm', 'RM-00123');
        navigate('/nearclinic/portal-pasien/dashboard');
      } else {
        setError('Mode Demo (tanpa database): Silakan gunakan RM: RM-00123 dan Tanggal Lahir: 1990-01-01');
      }
      return;
    }

    try {
      setLoading(true);
      
      // Cari pasien berdasarkan No RM dan Tanggal Lahir
      const { data, error: dbError } = await supabase
        .from('nc_patients')
        .select('*')
        .eq('medical_record_number', rm.toUpperCase())
        .eq('date_of_birth', dob)
        .single();

      if (dbError || !data) {
        throw new Error("Data tidak ditemukan. Pastikan No. Rekam Medis dan Tanggal Lahir sesuai dengan yang didaftarkan oleh resepsionis.");
      }

      // Jika cocok, set session manual di localStorage
      localStorage.setItem('nearclinic_role', 'Pasien');
      localStorage.setItem('nearclinic_name', data.full_name);
      localStorage.setItem('nearclinic_patient_id', data.id);
      localStorage.setItem('nearclinic_patient_rm', data.medical_record_number);
      
      navigate('/nearclinic/portal-pasien/dashboard');

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-sidebar" style={{ background: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.1)', padding: '8px 16px', borderRadius: '30px', marginBottom: '40px' }}>
            <Activity size={20} />
            <span style={{ fontWeight: '600' }}>Portal Pasien NearClinic</span>
          </div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '24px', lineHeight: '1.2' }}>
            Akses Informasi Kesehatan Anda
          </h1>
          <p style={{ fontSize: '1.1rem', opacity: 0.8, lineHeight: '1.6' }}>
            Cek nomor antrean, jadwal periksa, dan riwayat rekam medis Anda dari mana saja.
          </p>
        </div>
        <SuiteAuthScene suite="nearclinic" />
        <div style={{ opacity: 0.7, fontSize: '0.9rem' }}>
          © {new Date().getFullYear()} NearTech Solutions
        </div>
      </div>
      
      <div className="auth-content">
        <div className="auth-form-wrapper">
          <h2 style={{ margin: '0 0 8px', fontSize: '1.8rem', color: '#1e293b' }}>Cek Status Anda</h2>
          <p style={{ margin: '0 0 32px', color: '#64748b' }}>Masukkan No. Rekam Medis (RM) dan Tanggal Lahir</p>
          
          {error && (
            <div style={{ padding: '12px', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '24px', fontSize: '0.9rem' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#1e293b', fontSize: '0.9rem' }}>No. Rekam Medis (RM)</label>
              <input 
                type="text" 
                required
                value={rm}
                onChange={(e) => setRm(e.target.value)}
                placeholder="Contoh: RM-00123"
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', boxSizing: 'border-box' }}
              />
            </div>
            
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#1e293b', fontSize: '0.9rem' }}>Tanggal Lahir</label>
              <input 
                type="date" 
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', boxSizing: 'border-box' }}
              />
            </div>
            
            <button 
              type="submit"
              disabled={loading}
              style={{ width: '100%', padding: '14px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', opacity: loading ? 0.7 : 1 }}
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="spin" style={{ animation: 'spin 1s linear infinite' }} /> Memeriksa...
                </>
              ) : (
                <>
                  Lihat Status <ArrowRight size={18} />
                </>
              )}
              <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
            </button>
            <div style={{ marginTop: '24px', textAlign: 'center' }}>
              <a href="/nearclinic/login" style={{ color: '#64748b', fontSize: '0.9rem', textDecoration: 'none' }}>Login sebagai Staf / Dokter</a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
