import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import '../../components/layout/SuiteLayout.css';
import SuiteAuthScene from '../../components/layout/SuiteAuthScene';

export default function NearRetailResetPassword() {
  const [searchParams] = useSearchParams();
  const isRecoveryLink = searchParams.get('reset') === '1';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [sessionUser, setSessionUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(isRecoveryLink);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!isRecoveryLink || !isSupabaseConfigured) {
      setCheckingSession(false);
      return undefined;
    }

    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setSessionUser(session?.user ?? null);
    });

    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      setSessionUser(data.session?.user ?? null);
      if (sessionError) setError('Tautan pemulihan tidak valid. Minta tautan baru.');
      setCheckingSession(false);
    }).catch(() => {
      if (!active) return;
      setError('Gagal memeriksa tautan pemulihan. Coba lagi.');
      setCheckingSession(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [isRecoveryLink]);

  const requestReset = async (event) => {
    event.preventDefault();
    if (!isSupabaseConfigured) {
      setError('Pemulihan kata sandi belum tersedia pada lingkungan ini.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const redirectTo = `${window.location.origin}/nearretail/reset-password?reset=1`;
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
      if (resetError) throw resetError;
      setSuccess('Jika email terdaftar, tautan pemulihan telah dikirim. Periksa kotak masuk dan folder spam.');
    } catch {
      setError('Gagal mengirim tautan pemulihan. Periksa alamat email atau coba lagi nanti.');
    } finally {
      setLoading(false);
    }
  };

  const updatePassword = async (event) => {
    event.preventDefault();
    if (password !== confirmation) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }
    if (!sessionUser) {
      setError('Tautan pemulihan tidak valid atau telah kedaluwarsa. Minta tautan baru.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      await supabase.auth.signOut();
      setSuccess('Kata sandi berhasil diubah. Silakan masuk dengan kata sandi baru.');
      setPassword('');
      setConfirmation('');
    } catch {
      setError('Gagal mengubah kata sandi. Minta tautan pemulihan baru dan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-sidebar" style={{ background: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', lineHeight: 1.2 }}>NearRetail Suite</h1>
          <p style={{ fontSize: '1.1rem', opacity: 0.8 }}>Pemulihan akses akun pegawai.</p>
        </div>
        <SuiteAuthScene suite="nearretail" />
      </div>

      <div className="auth-content">
        <div className="auth-form-wrapper">
          <h2 style={{ color: '#1e293b' }}>{isRecoveryLink ? 'Buat Kata Sandi Baru' : 'Lupa Kata Sandi'}</h2>
          <p style={{ color: '#64748b' }}>
            {isRecoveryLink
              ? 'Masukkan kata sandi baru untuk akun Anda.'
              : 'Masukkan email akun NearRetail untuk menerima tautan pemulihan.'}
          </p>

          {error && <p role="alert" style={{ color: '#b91c1c' }}>{error}</p>}
          {success && <p role="status" style={{ color: '#047857' }}>{success}</p>}

          {!success && !isRecoveryLink && (
            <form onSubmit={requestReset}>
              <label htmlFor="retail-reset-email" style={{ display: 'block', marginBottom: 8 }}>Email</label>
              <input
                id="retail-reset-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                style={{ width: '100%', padding: 12, boxSizing: 'border-box', marginBottom: 20 }}
              />
              <button type="submit" disabled={loading} style={{ width: '100%', padding: 14, background: '#2563eb', color: '#fff', border: 0, borderRadius: 8, cursor: 'pointer' }}>
                {loading ? 'Mengirim...' : 'Kirim Tautan Pemulihan'}
              </button>
            </form>
          )}

          {!success && isRecoveryLink && !checkingSession && sessionUser && (
            <form onSubmit={updatePassword}>
              <p style={{ color: '#475569' }}>Akun: {sessionUser.email}</p>
              <label htmlFor="retail-new-password" style={{ display: 'block', marginBottom: 8 }}>Kata sandi baru</label>
              <input
                id="retail-new-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                style={{ width: '100%', padding: 12, boxSizing: 'border-box', marginBottom: 20 }}
              />
              <label htmlFor="retail-confirm-password" style={{ display: 'block', marginBottom: 8 }}>Ulangi kata sandi baru</label>
              <input
                id="retail-confirm-password"
                type="password"
                autoComplete="new-password"
                minLength={8}
                required
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
                style={{ width: '100%', padding: 12, boxSizing: 'border-box', marginBottom: 20 }}
              />
              <button type="submit" disabled={loading} style={{ width: '100%', padding: 14, background: '#2563eb', color: '#fff', border: 0, borderRadius: 8, cursor: 'pointer' }}>
                {loading ? 'Menyimpan...' : 'Simpan Kata Sandi'}
              </button>
            </form>
          )}

          {isRecoveryLink && checkingSession && <p>Memeriksa tautan pemulihan...</p>}
          {isRecoveryLink && !checkingSession && !sessionUser && !success && (
            <p>Tautan tidak valid atau telah kedaluwarsa. <Link to="/nearretail/reset-password">Minta tautan baru</Link>.</p>
          )}
          <p style={{ marginTop: 24 }}><Link to="/nearretail/login">Kembali ke halaman masuk</Link></p>
        </div>
      </div>
    </div>
  );
}
