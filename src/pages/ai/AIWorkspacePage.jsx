import React, { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BarChart3, Bot, BrainCircuit, LogOut, MessagesSquare, RefreshCw, ShieldCheck } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { aiProductCatalog } from '../../data/aiProducts';
import { isSupabaseConfigured, supabase } from '../../lib/supabaseClient';
import { addWorkspaceItem, deleteWorkspaceItem, loadWorkspace, localWorkspaceAnswer, syncLocalWorkflowItems, updateWorkspaceItem } from '../../lib/aiWorkspace';
import { AnalystWorkspace, CustomerWorkspace, InternalWorkspace, SalesWorkspace } from './WorkspaceModules';
import './ai-app.css';
import './workspace-v2.css';

const icons = { 'customer-service': MessagesSquare, 'sales-assistant': BrainCircuit, 'internal-assistant': Bot, 'data-analyst': BarChart3 };
const modules = { 'customer-service': CustomerWorkspace, 'sales-assistant': SalesWorkspace, 'internal-assistant': InternalWorkspace, 'data-analyst': AnalystWorkspace };
const subtitles = {
  'customer-service': 'Kelola jawaban resmi, percakapan, dan eskalasi staf.',
  'sales-assistant': 'Ubah prospek menjadi peluang yang terpantau.',
  'internal-assistant': 'Temukan pengetahuan dan selesaikan pekerjaan tim.',
  'data-analyst': 'Pahami penjualan lewat angka, grafik, dan pertanyaan.',
};

export default function AIWorkspacePage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const product = aiProductCatalog.find((item) => item.slug === slug);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [items, setItems] = useState([]);
  const [storageMode, setStorageMode] = useState('cloud');
  const [dataLoading, setDataLoading] = useState(true);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [source, setSource] = useState('');
  const [aiUnavailable, setAiUnavailable] = useState(false);
  const [busy, setBusy] = useState(false);
  const [asking, setAsking] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setQuestion('');
    setAnswer('');
    setSource('');
    setError('');
  }, [slug]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) { setAuthLoading(false); return undefined; }
    let active = true;
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      setUser(sessionError ? null : data.session?.user || null);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) { setUser(session?.user || null); setAuthLoading(false); }
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!user || !product) return undefined;
    let active = true;
    setDataLoading(true);
    loadWorkspace(user.id, slug).then((result) => {
      if (!active) return;
      setItems(result.items);
      setStorageMode(result.mode);
      setDataLoading(false);
    }).catch((loadError) => {
      if (active) { setError(loadError.message); setDataLoading(false); }
    });
    return () => { active = false; };
  }, [user, slug, product]);

  if (!product) return <Navigate to="/ai" replace />;
  if (authLoading) return <main className="ai-workspace-loading">Memeriksa sesi...</main>;
  if (!isSupabaseConfigured) return <main className="ai-workspace-loading">Autentikasi belum dikonfigurasi. Hubungi administrator NearTech.</main>;
  if (!user) return <Navigate to={`/ai/${slug}/login`} replace />;

  const Icon = icons[slug];
  const Module = modules[slug];

  async function signOut() {
    await supabase.auth.signOut();
    navigate(`/ai/${slug}/login`, { replace: true });
  }

  async function save(itemType, title, payload) {
    setError('');
    if (!title?.trim()) { setError('Judul wajib diisi.'); return false; }
    setBusy(true);
    try {
      const item = await addWorkspaceItem({ userId: user.id, slug, itemType, title: title.trim(), payload, mode: storageMode });
      setItems((current) => [item, ...current]);
      return true;
    } catch (saveError) {
      setError(saveError.message || 'Data gagal disimpan. Pastikan migrasi database AI telah dijalankan.');
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function update(item, payload, title = item.title) {
    setError('');
    try {
      const changed = await updateWorkspaceItem({ userId: user.id, slug, id: item.id, title: title.trim(), payload, mode: item.storage_mode || storageMode });
      setItems((current) => current.map((existing) => existing.id === item.id ? changed : existing));
      return true;
    } catch (updateError) {
      setError(updateError.message || 'Perubahan gagal disimpan.');
      return false;
    }
  }

  async function remove(item) {
    if (!window.confirm(`Hapus "${item.title}"?`)) return;
    setError('');
    try {
      await deleteWorkspaceItem({ userId: user.id, slug, id: item.id, mode: item.storage_mode || storageMode });
      setItems((current) => current.filter((existing) => existing.id !== item.id));
    } catch (deleteError) {
      setError(deleteError.message || 'Data gagal dihapus.');
    }
  }

  async function syncLocal() {
    setError('');
    setSyncing(true);
    try {
      await syncLocalWorkflowItems(user.id, slug);
    } catch (syncError) {
      setError(syncError.code === '23514'
        ? 'Skema cloud masih menggunakan aturan lama. Jalankan migrasi AI sebelum menyinkronkan tiket atau tugas.'
        : syncError.message || 'Sinkronisasi belum berhasil.');
    } finally {
      const result = await loadWorkspace(user.id, slug);
      setItems(result.items);
      setSyncing(false);
    }
  }

  async function ask(prompt, itemId = null) {
    const cleanPrompt = prompt?.trim();
    if (!cleanPrompt) return;
    setAsking(true);
    setAnswer('');
    setSource('');
    setError('');
    const available = items.filter((item) => item.item_type !== 'ticket' && item.item_type !== 'task' && item.payload.published !== false);
    try {
      if (storageMode === 'cloud') {
        const { data, error: invokeError } = await supabase.functions.invoke('neartech-ai-assist', {
          body: { product_slug: slug, question: cleanPrompt, item_id: itemId },
        });
        if (!invokeError && data?.answer) {
          setAnswer(data.answer);
          setSource('Jawaban AI dari data ruang kerja');
          setAiUnavailable(false);
          return;
        }
      }
      if (import.meta.env.DEV) {
        try {
          const { askDevelopmentAI } = await import('../../lib/devAiProvider');
          const devAnswer = await askDevelopmentAI({ slug, question: cleanPrompt, items: available, itemId });
          setAnswer(devAnswer);
          setSource('Jawaban AI · mode pengembangan');
          setAiUnavailable(false);
          return;
        } catch {
          // Continue with the local analysis when a development provider is unavailable.
        }
      }
      setAnswer(localWorkspaceAnswer(slug, `${cleanPrompt} ${itemId || ''}`, available));
      setSource('Analisis dasar dari data tersimpan');
      setAiUnavailable(true);
    } catch {
      setAnswer(localWorkspaceAnswer(slug, `${cleanPrompt} ${itemId || ''}`, available));
      setSource('Analisis dasar dari data tersimpan');
      setAiUnavailable(true);
    } finally {
      setAsking(false);
    }
  }

  return <main className="ai-workspace-page ai-workspace-v2">
    <header className="ai-workspace-header"><Link to="/" aria-label="NearTech"><BrandLogo variant="dark" /></Link><div className="ai-workspace-header-actions"><span>{user.email}</span><button type="button" onClick={signOut}><LogOut size={16} /> Keluar</button></div></header>
    <div className="ai-v2-shell">
      <div className="ai-v2-top"><Link className="ai-workspace-back" to="/ai"><ArrowLeft size={16} /> NEAR AI Suite</Link><span><ShieldCheck size={15} /> Ruang kerja akun Anda</span></div>
      <div className="ai-v2-hero"><div className="ai-v2-hero-title"><span className={`ai-v2-icon ai-v2-icon-${slug}`}><Icon size={29} /></span><div><p>NEAR INTELLIGENCE PLATFORM</p><h1>{product.name}</h1><span>{subtitles[slug]}</span></div></div><div className="ai-v2-hero-orbit" aria-hidden="true"><Bot size={67} /></div></div>
      <nav className="ai-workspace-tabs" aria-label="Pilih aplikasi AI">{aiProductCatalog.map((app) => <Link key={app.slug} className={app.slug === slug ? 'active' : ''} to={`/ai/${app.slug}/app`}>{app.name}</Link>)}</nav>
      {storageMode === 'cloud' && !dataLoading && <p className="ai-v2-status cloud">● Penyimpanan cloud aktif untuk data yang didukung</p>}
      {storageMode === 'cloud' && items.some((item) => item.storage_mode === 'local') && <div className="ai-workspace-notice ai-v2-sync-notice"><span>Sebagian tiket atau tugas tersimpan di browser ini. Setelah migrasi database diterapkan, sinkronkan agar data tersedia di perangkat lain.</span><button type="button" onClick={syncLocal} disabled={syncing}><RefreshCw size={15} />{syncing ? 'Menyinkronkan...' : 'Sinkronkan data lokal'}</button></div>}
      {storageMode === 'local' && !dataLoading && <p className="ai-workspace-notice">Cloud belum tersedia. Data hanya tersimpan di browser ini dan tidak tersinkron antarperangkat. Hindari data sensitif sampai penyimpanan cloud aktif.</p>}
      {aiUnavailable && <p className="ai-workspace-ai-notice">Layanan model AI belum aktif. Jawaban saat ini adalah analisis dasar dari data ruang kerja.</p>}
      {error && <p className="ai-auth-alert ai-auth-alert-error" role="alert">{error}</p>}
      {dataLoading ? <p className="ai-module-empty">Memuat ruang kerja...</p> : <Module items={items} busy={busy} save={save} update={update} remove={remove} ask={ask} asking={asking} question={question} setQuestion={setQuestion} answer={answer} source={source} setError={setError} />}
      <p className="ai-v2-footer-note">Hasil AI perlu diperiksa sebelum dikirim kepada pelanggan atau digunakan untuk keputusan bisnis. Integrasi kanal dan database lain membutuhkan konfigurasi organisasi.</p>
    </div>
  </main>;
}
