import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, LoaderCircle, LockKeyhole, MessageCircle, ShieldCheck } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';
import { customerChatRequest } from '../../../lib/customerChat';
import LandingLogo from '../../../components/LandingLogo';
import '../../../components/chat/NearChat.css';
import './NearChatAdmin.css';

const AdminContext = createContext(null);
export const useChatAdmin = () => useContext(AdminContext);

export function NearChatAdminRoot() {
  const [session, setSession] = useState(null), [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true), [accessError, setAccessError] = useState('');
  const identityRef = useRef(null), ownedRef = useRef(new Map());
  const clearAccess = useCallback(message => { setAdmin(null); setAccessError(message); ownedRef.current.clear(); }, []);
  useEffect(() => {
    if (!supabase) { setChecking(false); setAccessError('Koneksi Supabase belum dikonfigurasi.'); return; }
    let live = true, authEvent = false;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      authEvent = true;
      identityRef.current = next?.user?.id || null;
      setSession(next);
      if (!next) { setAdmin(null); ownedRef.current.clear(); setChecking(false); }
      else setChecking(true);
    });
    supabase.auth.getSession().then(({ data }) => {
      if (!live || authEvent) return;
      identityRef.current = data.session?.user?.id || null;
      setSession(data.session); if (!data.session) setChecking(false);
    }).catch(() => { if (live) setChecking(false); });
    return () => { live = false; subscription.unsubscribe(); };
  }, []);
  useEffect(() => {
    if (!session) return;
    let live = true, timer;
    const check = async () => {
      try {
        const data = await customerChatRequest('access');
        if (live) { setAdmin(data.admin); setAccessError(''); }
      } catch (failure) { if (live) clearAccess(failure.message); }
      finally { if (live) { setChecking(false); timer = setTimeout(check, 15000); } }
    };
    check();
    return () => { live = false; clearTimeout(timer); };
  }, [session?.access_token, clearAccess]);

  const request = useCallback(async (action, payload = {}) => {
    const identity = identityRef.current;
    if (!identity) throw new Error('Login admin diperlukan.');
    try {
      const data = await customerChatRequest(action, payload);
      if (identityRef.current !== identity) throw new Error('Sesi admin telah berubah.');
      const c = data.conversation;
      if (c?.status === 'admin_active' && c.assigned_admin_id === identity) ownedRef.current.set(c.id, c.claim_version);
      else if (c) ownedRef.current.delete(c.id);
      return data;
    } catch (failure) {
      if (failure.status === 401 || failure.status === 403) clearAccess(failure.message);
      if (failure.status === 409 && payload.conversation_id) ownedRef.current.delete(payload.conversation_id);
      throw failure;
    }
  }, [clearAccess]);
  useEffect(() => {
    if (!admin) return;
    let live = true, timer;
    const beat = async () => {
      for (const [id, version] of ownedRef.current) {
        if (!live) return;
        try { await request('heartbeat', { conversation_id: id, claim_version: version, after_seq: Number.MAX_SAFE_INTEGER }); }
        catch (failure) { if (failure.status === 409) ownedRef.current.delete(id); }
      }
      if (live) timer = setTimeout(beat, 30000);
    };
    timer = setTimeout(beat, 30000);
    return () => { live = false; clearTimeout(timer); };
  }, [admin?.id, request]);
  const logout = async () => {
    try { if (admin) await request('release_all'); } catch { /* the server lease recovers interrupted logout */ }
    identityRef.current = null; ownedRef.current.clear(); setAdmin(null); setSession(null); setAccessError('');
    await supabase?.auth.signOut();
  };
  return <AdminContext.Provider value={{ session, admin, checking, accessError, request, logout }}><Outlet /></AdminContext.Provider>;
}

export function RequireChatAdmin({ children }) {
  const { checking, admin } = useChatAdmin();
  const location = useLocation();
  if (checking) return <main className="nearchat nca-loading"><LoaderCircle className="nc-spin" size={28} /><p>Memeriksa akses admin…</p></main>;
  if (!admin) return <Navigate to="/admin/chat/login" state={{ from: location.pathname }} replace />;
  return children;
}

export function NearChatAdminLogin() {
  const { admin, session, checking, accessError, logout } = useChatAdmin();
  const [email, setEmail] = useState(''), [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const location = useLocation(), navigate = useNavigate();
  useEffect(() => {
    if (!admin || checking) return;
    const target = location.state?.from;
    navigate(typeof target === 'string' && target.startsWith('/admin/chat') && target !== '/admin/chat/login' ? target : '/admin/chat', { replace: true });
  }, [admin, checking, location.state, navigate]);
  async function login(event) {
    event.preventDefault(); if (!supabase) return;
    setBusy(true); setError('');
    try {
      const { error: failure } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (failure) throw failure;
      setPassword('');
    } catch { setError('Login gagal. Periksa email dan kata sandi Anda.'); }
    finally { setBusy(false); }
  }
  return <main className="nearchat nca-login"><aside className="nca-login-story"><Link to="/" aria-label="Beranda Neartech"><LandingLogo variant="dark" /></Link><div><span className="nca-label">NEARCHAT · ADMIN WORKSPACE</span><h1>Percakapan yang baik<br />dimulai di sini.</h1><p>Satu tempat untuk mendampingi pengunjung, berkolaborasi dengan AI, dan menjaga setiap percakapan tetap terhubung.</p><div className="nca-login-feature"><MessageCircle size={22} /><span>Seluruh percakapan dalam satu inbox</span></div><div className="nca-login-feature"><ShieldCheck size={22} /><span>Satu penanggung jawab untuk setiap chat</span></div></div><span className="nca-login-foot">Neartech AI Solution</span></aside><section className="nca-login-main"><Link className="nca-back" to="/"><ArrowLeft size={17} /> Kembali ke website</Link><div className="nca-login-card"><span className="nca-login-lock"><LockKeyhole size={26} /></span><span className="nca-label">SELAMAT DATANG KEMBALI</span><h2>Masuk ke NearChat</h2><p>Gunakan akun admin yang telah diberi akses oleh tim Neartech.</p>{(error || accessError) && <div className="nc-error" role="alert">{error || accessError}</div>}{session && !checking && !admin ? <><p>Akun <strong>{session.user.email}</strong> belum dapat mengakses inbox.</p><button className="nc-primary" type="button" onClick={logout}>Gunakan akun lain</button></> : <form onSubmit={login}><label htmlFor="nca-email">Email admin</label><input id="nca-email" type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} required placeholder="nama@neartech.id" /><label htmlFor="nca-password">Kata sandi</label><input id="nca-password" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="Masukkan kata sandi" /><button className="nc-primary" type="submit" disabled={busy || checking || !isSupabaseConfigured}>{busy || checking ? <><LoaderCircle size={18} className="nc-spin" /> Memeriksa akses…</> : <>Masuk ke Inbox <ArrowRight size={18} /></>}</button></form>}<span className="nca-login-note"><ShieldCheck size={15} /> Akses hanya untuk admin layanan yang berizin.</span></div></section></main>;
}
