import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BarChart3, Bot, BrainCircuit, MessagesSquare } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { aiProductCatalog } from '../../data/aiProducts';
import { isSupabaseConfigured, supabase } from '../../lib/supabaseClient';
import './ai-app.css';

const icons = { 'customer-service': MessagesSquare, 'sales-assistant': BrainCircuit, 'internal-assistant': Bot, 'data-analyst': BarChart3 };

export default function AIAuthPage({ mode }) {
  const { slug } = useParams();
  const navigate = useNavigate();
  const product = aiProductCatalog.find((item) => item.slug === slug);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setError('');
    setSuccess('');
  }, [mode, slug]);

  if (!product) return <Navigate to="/" replace />;
  const Icon = icons[slug];
  const isRegister = mode === 'register';

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    if (!isSupabaseConfigured || !supabase) {
      setError('Autentikasi belum dikonfigurasi. Hubungi administrator NearTech.');
      return;
    }
    if (isRegister && password !== confirmPassword) {
      setError('Konfirmasi kata sandi belum sama.');
      return;
    }
    if (password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }
    setBusy(true);
    try {
      if (isRegister) {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            data: { full_name: name.trim(), ai_product_slug: slug },
            emailRedirectTo: `${window.location.origin}/ai/${slug}/app`,
          },
        });
        if (authError) throw authError;
        if (data.user?.identities?.length === 0) {
          setError('Email sudah terdaftar. Silakan masuk dengan akun yang ada.');
        } else if (data.session) {
          navigate(`/ai/${slug}/app`, { replace: true });
        } else {
          setSuccess('Pendaftaran diterima. Periksa email Anda untuk konfirmasi akun, lalu masuk ke aplikasi.');
        }
      } else {
        const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
        if (authError) throw authError;
        if (!data.session) throw new Error('Sesi login belum tersedia. Coba lagi setelah mengonfirmasi email.');
        navigate(`/ai/${slug}/app`, { replace: true });
      }
    } catch (authError) {
      setError(authError.message || 'Permintaan tidak berhasil. Silakan coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  return <main className="ai-auth-page">
    <div className="ai-auth-topbar"><Link to="/"><BrandLogo variant="dark" /></Link><Link to={`/ai/${slug}`}><ArrowLeft size={17} /> Detail produk</Link></div>
    <div className="ai-auth-layout">
      <aside className="ai-auth-aside">
        <span className="ai-auth-icon"><Icon size={30} /></span>
        <p className="ai-auth-kicker">Aplikasi AI NearTech</p>
        <h1>{product.name}</h1>
        <p>{product.description}</p>
        <div className="ai-auth-aside-note">Satu akun NearTech dapat digunakan untuk masuk ke empat aplikasi AI. Data kerja di tiap aplikasi tetap terpisah.</div>
      </aside>
      <section className="ai-auth-card" aria-labelledby="ai-auth-title">
        <p className="ai-auth-kicker">{isRegister ? 'Mulai menggunakan aplikasi' : 'Selamat datang kembali'}</p>
        <h2 id="ai-auth-title">{isRegister ? `Daftar ${product.name}` : `Masuk ${product.name}`}</h2>
        <p className="ai-auth-muted">{isRegister ? 'Buat akun untuk menyiapkan ruang kerja Anda.' : 'Masuk untuk melanjutkan ke ruang kerja Anda.'}</p>
        {error && <p className="ai-auth-alert ai-auth-alert-error" role="alert">{error}</p>}
        {success && <p className="ai-auth-alert ai-auth-alert-success" role="status">{success}</p>}
        <form onSubmit={handleSubmit} className="ai-auth-form">
          {isRegister && <label>Nama lengkap<input value={name} onChange={(event) => setName(event.target.value)} type="text" autoComplete="name" required maxLength={100} placeholder="Nama Anda" /></label>}
          <label>Email<input value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" required placeholder="nama@perusahaan.com" /></label>
          <label>Kata sandi<input value={password} onChange={(event) => setPassword(event.target.value)} type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={6} placeholder="Minimal 6 karakter" /></label>
          {isRegister && <label>Konfirmasi kata sandi<input value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} type="password" autoComplete="new-password" required minLength={6} placeholder="Ulangi kata sandi" /></label>}
          <button type="submit" disabled={busy}>{busy ? 'Memproses...' : isRegister ? 'Buat Akun' : 'Masuk Aplikasi'} <ArrowRight size={18} /></button>
        </form>
        <p className="ai-auth-switch">{isRegister ? 'Sudah punya akun?' : 'Belum punya akun?'} <Link to={`/ai/${slug}/${isRegister ? 'login' : 'register'}`}>{isRegister ? 'Masuk' : 'Daftar'}</Link></p>
      </section>
    </div>
  </main>;
}
