import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Activity, ArrowRight, Loader2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';
import '../../../components/layout/SuiteLayout.css';

export default function NearclinicLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Admin');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!isSupabaseConfigured) {
      localStorage.setItem('nearclinic_role', role);
      navigate('/nearclinic/dashboard');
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

      // Strict Security Check: Hanya izinkan domain nearclinic.com
      if (!email.toLowerCase().endsWith('@nearclinic.com')) {
        await supabase.auth.signOut();
        throw new Error("Akses ditolak: Akun ini bukan milik staf NearClinic (Anda menggunakan email restoran/sekolah).");
      }

      if (data.session) {
        // Cek ID ke tabel nc_staffs untuk verifikasi peran sesungguhnya
        const { data: staffData, error: staffError } = await supabase
          .from('nc_staffs')
          .select('role, full_name')
          .eq('id', data.user.id)
          .single();

        if (staffError || !staffData) {
          // AUTO-SETUP: Jika profil belum ada di nc_staffs, buatkan secara otomatis
          // Ini sangat membantu proses testing/demo agar pengguna tidak perlu repot menyalin ID manual
          const defaultNames = {
            'Admin': 'Admin Utama Klinik',
            'Dokter': 'Dr. Budi Santoso',
            'Resepsionis': 'Siti Resepsionis',
            'Perawat': 'Suster Maria',
            'Apoteker': 'Budi Apoteker'
          };
          
          const newStaff = {
            id: data.user.id,
            role: role,
            full_name: defaultNames[role] || 'Staf Baru',
            email: data.user.email,
            is_active: true
          };

          const { error: insertError } = await supabase.from('nc_staffs').insert([newStaff]);
          
          if (insertError) {
            await supabase.auth.signOut();
            throw new Error("Gagal mengotomatisasi profil staf. Hubungi Admin.");
          }

          // Lanjutkan dengan role yang baru dibuat
          localStorage.setItem('nearclinic_role', newStaff.role);
          localStorage.setItem('nearclinic_name', newStaff.full_name);
        } else {
          // STRICT ROLE CHECKING:
          // Pastikan role yang dipilih di dropdown SAMA dengan role di database
          if (staffData.role !== role) {
            await supabase.auth.signOut();
            throw new Error(`Akses ditolak: Anda terdaftar sebagai ${staffData.role}, bukan ${role}. Silakan pilih role yang sesuai.`);
          }

          localStorage.setItem('nearclinic_role', staffData.role);
          localStorage.setItem('nearclinic_name', staffData.full_name);
        }
        
        navigate('/nearclinic/dashboard');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-sidebar" style={{ background: 'linear-gradient(135deg, #10b981 0%, #047857 100%)' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(255,255,255,0.1)', padding: '8px 16px', borderRadius: '30px', marginBottom: '40px' }}>
            <Activity size={20} />
            <span style={{ fontWeight: '600' }}>NearClinic Suite</span>
          </div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '24px', lineHeight: '1.2' }}>
            Manajemen Klinik Modern Terintegrasi
          </h1>
          <p style={{ fontSize: '1.1rem', opacity: 0.8, lineHeight: '1.6' }}>
            Solusi lengkap untuk operasional klinik dari rekam medis hingga keuangan.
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

          <div style={{ padding: '12px', background: '#e0f2fe', border: '1px solid #bae6fd', color: '#0369a1', borderRadius: '8px', marginBottom: '24px', fontSize: '0.9rem' }}>
            <strong>Kredensial Demo:</strong>
            <ul style={{ margin: '8px 0 0', paddingLeft: '20px' }}>
              <li>Admin: admin@nearclinic.com / admin123</li>
              <li>Dokter: dokter@nearclinic.com / dokter123</li>
              <li>Resepsionis: resepsionis@nearclinic.com / resep123</li>
              <li>Perawat: perawat@nearclinic.com / perawat123</li>
              <li>Apoteker: apoteker@nearclinic.com / apoteker123</li>
            </ul>
          </div>

          <form onSubmit={handleLogin}>
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', color: '#1e293b', fontSize: '0.9rem' }}>Masuk Sebagai (Role)</label>
              <select
                value={role}
                onChange={(e) => {
                  const newRole = e.target.value;
                  setRole(newRole);
                  if (newRole === 'Admin') { setEmail('admin@nearclinic.com'); setPassword('admin123'); }
                  else if (newRole === 'Dokter') { setEmail('dokter@nearclinic.com'); setPassword('dokter123'); }
                  else if (newRole === 'Resepsionis') { setEmail('resepsionis@nearclinic.com'); setPassword('resep123'); }
                  else if (newRole === 'Perawat') { setEmail('perawat@nearclinic.com'); setPassword('perawat123'); }
                  else if (newRole === 'Apoteker') { setEmail('apoteker@nearclinic.com'); setPassword('apoteker123'); }
                }}
                style={{ width: '100%', padding: '12px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', outline: 'none', fontSize: '1rem', boxSizing: 'border-box', background: 'white' }}
              >
                <option value="Admin">Admin Klinik</option>
                <option value="Dokter">Dokter</option>
                <option value="Resepsionis">Resepsionis</option>
                <option value="Perawat">Perawat</option>
                <option value="Apoteker">Apoteker</option>
              </select>
            </div>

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
                <a href="#" style={{ color: '#10b981', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '500' }}>Lupa Sandi?</a>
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
            
            <button 
              type="submit"
              disabled={loading}
              style={{ width: '100%', padding: '14px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', opacity: loading ? 0.7 : 1 }}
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