import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Archive, ArrowLeft, ArrowRight, Bot, CheckCheck, ChevronLeft, ChevronRight, CircleHelp, Inbox, LoaderCircle, LockKeyhole, LogOut, MessageCircle, Search, Send, ShieldCheck, UsersRound, X } from 'lucide-react';
import LandingLogo from '../../../components/LandingLogo';
import NearChatMessages from '../../../components/chat/NearChatMessages';
import { chatStatuses, conversationTitle, formatChatTime, isCurrentConversation, mergeMessages } from '../../../lib/nearchat';
import { useChatAdmin } from './NearChatAdminAuth';

const metricDefinitions = [ ['ai', 'Ditangani AI', Bot], ['waiting_admin', 'Menunggu Admin', MessageCircle], ['admin_active', 'Ditangani Admin', UsersRound], ['closed', 'Selesai', CheckCheck] ];
export default function NearChatAdminPage({ history: archive = false }) {
  const { admin, request, logout } = useChatAdmin();
  const { id } = useParams(), navigate = useNavigate();
  const location = useLocation();
  const history = archive || Boolean(id && location.state?.history);
  const [conversations, setConversations] = useState([]), [counts, setCounts] = useState({});
  const [admins, setAdmins] = useState([]), [total, setTotal] = useState(0), [hasMore, setHasMore] = useState(false), [page, setPage] = useState(0);
  const [filters, setFilters] = useState({ status: '', admin_id: '', from: '', to: '', query: '' });
  const [selected, setSelected] = useState(id || null), [conversation, setConversation] = useState(null), [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState(''), [pending, setPending] = useState(null), [working, setWorking] = useState('');
  const [listLoading, setListLoading] = useState(true), [threadLoading, setThreadLoading] = useState(false), [error, setError] = useState(''), [connected, setConnected] = useState(true);
  const [refresh, setRefresh] = useState(0), [query, setQuery] = useState('');
  const messagesRef = useRef([]), selectedRef = useRef(selected), listRef = useRef(null), composerRef = useRef(null), actionRef = useRef(false);
  const draftsRef = useRef(new Map()), threadVersionRef = useRef(0), conversationRef = useRef(null), readRef = useRef(0);
  selectedRef.current = selected; conversationRef.current = conversation;
  useEffect(() => { setSelected(id || null); }, [id]);
  useEffect(() => {
    setPage(0);
    setFilters(f => history ? (f.status && f.status !== 'closed' ? { ...f, status: '' } : f) : (f.status === 'closed' ? { ...f, status: '' } : f));
    setSelected(id || null);
  }, [history]);
  useEffect(() => { const timer = setTimeout(() => { setFilters(f => ({ ...f, query })); setPage(0); }, 350); return () => clearTimeout(timer); }, [query]);

  useEffect(() => {
    let live = true, timer;
    setListLoading(true);
    const poll = async () => {
      try {
        const data = await request(history ? 'history' : 'list', { ...filters, page });
        if (!live) return;
        setConversations(data.conversations); setCounts(data.counts); setAdmins(data.admins); setTotal(data.total); setHasMore(data.has_more); setConnected(true);
      } catch (failure) { if (live) { setError(failure.message); setConnected(false); } }
      finally { if (live) { setListLoading(false); timer = setTimeout(poll, 3500); } }
    };
    poll();
    return () => { live = false; clearTimeout(timer); };
  }, [request, history, filters, page, refresh]);

  useEffect(() => {
    messagesRef.current = []; setMessages([]); setConversation(null); conversationRef.current = null; setPending(null); setError(''); readRef.current = 0;
    const saved = draftsRef.current.get(selected);
    setDraft(saved?.text || ''); setPending(saved?.failed ? saved : null);
    const version = ++threadVersionRef.current;
    if (!selected) return;
    let live = true, timer;
    setThreadLoading(true);
    const poll = async () => {
      try {
        const last = messagesRef.current.at(-1)?.seq;
        const data = await request('thread', { conversation_id: selected, ...(last ? { after_seq: last } : {}) });
        if (!live || version !== threadVersionRef.current) return;
        const next = mergeMessages(messagesRef.current, data.messages);
        messagesRef.current = next; setMessages(next);
        if (isCurrentConversation(conversationRef.current, data.conversation)) { conversationRef.current = data.conversation; setConversation(data.conversation); }
        setConnected(true);
        const seq = next.at(-1)?.seq || 0;
        if (document.visibilityState === 'visible' && document.hasFocus() && seq > readRef.current) {
          await request('mark_read', { conversation_id: selected, read_seq: seq, after_seq: seq });
          if (live) readRef.current = seq;
        }
      } catch (failure) { if (live) { setError(failure.message); setConnected(false); } }
      finally { if (live) { setThreadLoading(false); timer = setTimeout(poll, 2500); } }
    };
    poll();
    return () => { live = false; clearTimeout(timer); };
  }, [selected, request, refresh]);
  useEffect(() => { if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight; }, [messages.at(-1)?.id, pending?.id, selected]);
  useEffect(() => {
    if (!pending || !messages.some(message => message.client_message_id === pending.id)) return;
    const accepted = pending;
    setPending(null); setError(''); draftsRef.current.delete(selected);
    setDraft(previous => previous === accepted.text ? '' : previous);
  }, [messages, pending, selected]);

  const owns = conversation?.status === 'admin_active' && conversation.assigned_admin_id === admin.id;
  const claimable = conversation && ['ai', 'waiting_admin'].includes(conversation.status);
  function changeFilter(key, value) { setFilters(previous => ({ ...previous, [key]: value })); setPage(0); }
  function selectThread(item) {
    if (selected) draftsRef.current.set(selected, { text: draft, ...pending });
    setSelected(item.id);
    navigate(`/admin/chat/conversations/${item.id}`, { state: { history } });
  }
  function apply(data, target) {
    if (selectedRef.current !== target) return;
    if (data.conversation && isCurrentConversation(conversationRef.current, data.conversation)) { conversationRef.current = data.conversation; setConversation(data.conversation); }
    const next = mergeMessages(messagesRef.current, data.messages);
    messagesRef.current = next; setMessages(next);
  }
  async function act(action, retry = null) {
    if (!conversation || actionRef.current) return;
    const target = conversation.id, version = conversation.claim_version;
    const text = retry?.text || draft.trim();
    const attempt = action === 'reply' ? { id: retry?.id || pending?.id || crypto.randomUUID(), text } : null;
    if (action === 'reply' && (!text || !owns)) return;
    actionRef.current = true; setWorking(action); setError('');
    if (attempt) { setPending(attempt); draftsRef.current.set(target, attempt); }
    try {
      const data = await request(action, { conversation_id: target, claim_version: version, ...(attempt ? { message: text, client_message_id: attempt.id } : {}) });
      apply(data, target);
      if (attempt) {
        draftsRef.current.delete(target);
        if (selectedRef.current === target) { setDraft(previous => previous === text ? '' : previous); setPending(null); }
      }
      if (action === 'claim' && selectedRef.current === target) composerRef.current?.focus();
      setRefresh(r => r + 1);
    } catch (failure) {
      if (selectedRef.current === target) { setError(failure.message); if (attempt) setPending({ ...attempt, failed: true }); }
      if (attempt) draftsRef.current.set(target, { ...attempt, failed: true });
      if (failure.status === 409) {
        try { apply(await request('thread', { conversation_id: target }), target); } catch { /* protected boundary handles revoked access */ }
      }
    } finally { actionRef.current = false; setWorking(''); }
  }
  async function loadOlder() {
    const target = selected, node = listRef.current, height = node?.scrollHeight || 0;
    setWorking('older');
    try {
      apply(await request('thread', { conversation_id: target, before_seq: messages[0].seq }), target);
      requestAnimationFrame(() => { if (node) node.scrollTop = node.scrollHeight - height; });
    } catch (failure) { setError(failure.message); } finally { setWorking(''); }
  }
  const isArchive = history || conversation?.status === 'closed';
  return <main className="nearchat nca-app"><aside className="nca-sidebar"><Link to="/" className="nca-logo" aria-label="Neartech beranda"><LandingLogo variant="light" /></Link><div className="nca-workspace"><span className="nca-workspace-icon"><MessageCircle size={21} /></span><div><strong>NearChat</strong><span>Admin workspace</span></div><ShieldCheck size={16} /></div><span className="nca-nav-label">LAYANAN PELANGGAN</span><nav aria-label="Navigasi admin chat"><NavLink to="/admin/chat" end className={!history ? 'active' : ''}><Inbox size={20} /> Inbox <span>{counts.waiting_admin || 0}</span></NavLink><NavLink to="/admin/chat/history" className={history ? 'active' : ''}><Archive size={20} /> Riwayat</NavLink></nav><div className="nca-sidebar-note"><CircleHelp size={21} /><strong>AI dan tim, terhubung.</strong><p>Ambil alih chat untuk membantu pengunjung secara langsung.</p></div><div className="nca-account"><span className="nca-avatar">{admin.display_name.slice(0,2).toUpperCase()}</span><div><strong>{admin.display_name}</strong><span>Admin layanan</span></div><button className="nc-icon-button" type="button" onClick={logout} aria-label="Keluar admin"><LogOut size={18} /></button></div></aside><div className="nca-main"><header className="nca-topbar"><div><span className="nca-label">NEARTECH CUSTOMER EXPERIENCE</span><h1>{isArchive ? 'Riwayat percakapan' : 'Inbox percakapan'}</h1></div><div className="nca-topbar-right"><span className={`nca-connection${connected ? '' : ' nca-connection-lost'}`}><i />{connected ? 'Terhubung' : 'Menghubungkan ulang'}</span><Link to="/" className="nca-site-link">Lihat website <ArrowRight size={16} /></Link><button className="nc-icon-button nca-mobile-logout" onClick={logout} aria-label="Keluar admin"><LogOut size={19} /></button></div></header><div className="nca-body"><div className="nca-page-heading"><div><h2>{history ? 'Setiap percakapan, tetap tersimpan.' : 'Bantu lebih dekat. Jawab lebih cepat.'}</h2><p>{history ? 'Temukan kembali percakapan yang telah diselesaikan tim Anda.' : 'Pantau percakapan AI dan dampingi pengunjung yang membutuhkan tim Anda.'}</p></div><span className="nca-date">{new Date().toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'})}</span></div><div className="nca-metrics">{metricDefinitions.map(([status,label,Icon]) => <button type="button" key={status} className={`nca-metric${filters.status === status ? ' selected' : ''}`} onClick={() => { if (status === 'closed') { navigate('/admin/chat/history'); } else { if (history) navigate('/admin/chat'); changeFilter('status', filters.status === status ? '' : status); } }}><span className={`nca-metric-icon nca-metric-${status}`}><Icon size={21} /></span><span><span>{label}</span><strong>{counts[status] || 0}</strong></span></button>)}</div><div className="nca-mobile-tabs"><Link to="/admin/chat"><Inbox size={16} /> Inbox</Link><Link to="/admin/chat/history"><Archive size={16} /> Riwayat</Link></div><section className={`nca-inbox${selected ? ' nca-has-thread' : ''}`} aria-label="Inbox layanan"><aside className="nca-list"><div className="nca-list-head"><h3>{history ? 'Arsip percakapan' : 'Semua percakapan'} <span>{total}</span></h3><label className="nca-search"><Search size={18} /><input aria-label="Cari nama, email, atau isi percakapan" placeholder="Cari percakapan…" value={query} onChange={event => setQuery(event.target.value)} /></label><div className="nca-filters"><select aria-label="Filter status" value={filters.status} onChange={event => changeFilter('status',event.target.value)}><option value="">Semua status</option>{Object.entries(chatStatuses).filter(([key]) => history ? key === 'closed' : key !== 'closed').map(([key,label]) => <option value={key} key={key}>{label}</option>)}</select><select aria-label="Filter penanggung jawab" value={filters.admin_id} onChange={event => changeFilter('admin_id',event.target.value)}><option value="">Semua admin</option>{admins.map(person => <option key={person.id} value={person.id}>{person.display_name}</option>)}</select><label>Dari<input type="date" value={filters.from} onChange={event => changeFilter('from',event.target.value)} /></label><label>Sampai<input type="date" value={filters.to} onChange={event => changeFilter('to',event.target.value)} /></label></div></div><div className="nca-conversation-list">{listLoading && !conversations.length ? <div className="nca-empty-small"><LoaderCircle size={23} className="nc-spin" /><p>Memuat percakapan…</p></div> : conversations.length === 0 ? <div className="nca-empty-small"><Inbox size={31} /><h4>Belum ada percakapan</h4><p>Chat pengunjung akan tampil di sini.</p></div> : conversations.map(item => <button type="button" className={`nca-conversation${selected === item.id ? ' selected' : ''}`} key={item.id} onClick={() => selectThread(item)}><span className="nca-visitor-avatar">{item.guest_name.slice(0,1).toUpperCase()}</span><span className="nca-conversation-copy"><span className="nca-conversation-title"><strong>{item.guest_name}</strong><time>{formatChatTime(item.last_message_at,true)}</time></span><span className="nca-preview">{item.last_message}</span><span className="nca-conversation-meta"><span className={`nc-status nc-status-${item.status}`}>{chatStatuses[item.status]}</span>{item.assigned_admin_name && <span className="nca-assignee"><LockKeyhole size={11} />{item.assigned_admin_name}</span>}{item.unread_count > 0 && <b className="nca-unread">{item.unread_count}</b>}</span></span></button>)}</div><footer className="nca-pagination"><button className="nc-icon-button" aria-label="Halaman sebelumnya" disabled={page === 0 || listLoading} onClick={() => setPage(p => p - 1)}><ChevronLeft size={18} /></button><span>Halaman {page + 1}</span><button className="nc-icon-button" aria-label="Halaman berikutnya" disabled={!hasMore || listLoading} onClick={() => setPage(p => p + 1)}><ChevronRight size={18} /></button></footer></aside><div className="nca-thread">{!selected ? <div className="nca-thread-empty"><span><MessageCircle size={38} /></span><span className="nca-label">RUANG UNTUK TERHUBUNG</span><h3>Pilih sebuah percakapan</h3><p>Baca pertanyaan pengunjung, lihat jawaban AI, atau ambil alih untuk membantu secara langsung.</p><div><ShieldCheck size={17} /> Satu chat. Satu penanggung jawab.</div></div> : threadLoading && !conversation ? <div className="nca-thread-empty"><LoaderCircle size={28} className="nc-spin" /><p>Memuat thread…</p></div> : conversation ? <><header className="nca-thread-head"><button className="nc-icon-button nca-thread-back" onClick={() => navigate(isArchive ? '/admin/chat/history' : '/admin/chat')} aria-label="Kembali ke daftar"><ArrowLeft size={20} /></button><span className="nca-visitor-avatar">{conversation.guest_name.slice(0,1).toUpperCase()}</span><div className="nca-visitor-info"><h3>{conversation.guest_name}</h3>{conversation.guest_email && <a className="nca-visitor-email" href={`mailto:${conversation.guest_email}`} title={conversation.guest_email}>{conversation.guest_email}</a>}<span className={`nc-status nc-status-${conversation.status}`}>{conversationTitle(conversation)}</span></div>{claimable && <button className="nc-primary nca-claim" disabled={!!working} onClick={() => act('claim')}>{working === 'claim' ? <LoaderCircle size={17} className="nc-spin" /> : <UsersRound size={17} />} Ambil Alih</button>}</header><div className={`nca-control-banner${owns ? ' nca-control-owned' : ''}`}><LockKeyhole size={16} /><span>{owns ? 'Anda penanggung jawab percakapan ini. AI berhenti selama Anda menangani.' : conversation.status === 'admin_active' ? `Ditangani oleh ${conversation.assigned_admin_name || 'admin lain'}. Anda hanya dapat memantau.` : conversation.status === 'closed' ? 'Percakapan selesai. Riwayat hanya dapat dibaca.' : 'Mode pemantauan. Ambil alih percakapan untuk mengirim balasan.'}</span></div><div className="nc-messages nca-thread-messages" role="log" aria-label="Pesan percakapan" aria-live="polite" ref={listRef}>{messages[0]?.seq > 1 && <button className="nc-load-older" disabled={!!working} onClick={loadOlder}>{working === 'older' ? 'Memuat…' : 'Muat pesan sebelumnya'}</button>}<NearChatMessages messages={messages} pending={pending} adminView /></div>{owns && <div className="nca-owner-actions"><button type="button" disabled={!!working} onClick={() => act('return_ai')} title="Keluar dari percakapan dan serahkan kembali ke AI">{working === 'return_ai' ? <LoaderCircle size={17} className="nc-spin" /> : <LogOut size={17} />} Keluar</button></div>}<form className="nca-composer" onSubmit={event => { event.preventDefault(); act('reply'); }}><label htmlFor="nca-reply">{owns ? 'Balas sebagai admin' : 'Balasan dinonaktifkan'}</label><textarea id="nca-reply" ref={composerRef} value={draft} onChange={event => { setDraft(event.target.value); setPending(null); draftsRef.current.set(selected,{text:event.target.value}); }} placeholder={owns ? 'Tulis balasan untuk pengunjung…' : conversation.status === 'admin_active' ? 'Percakapan sedang dikunci oleh admin lain.' : 'Ambil alih percakapan untuk membalas.'} maxLength={1000} rows={3} disabled={!owns} onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); if (owns && !working) act('reply'); } }} /><div><span>{owns ? `${draft.length}/1000 · Enter untuk kirim` : 'Hanya penanggung jawab yang dapat membalas'}</span><button type="submit" className="nc-primary" disabled={!owns || !!working || !draft.trim()}>{working === 'reply' ? <LoaderCircle className="nc-spin" size={17} /> : <Send size={17} />} Kirim balasan</button></div></form></> : <div className="nca-thread-empty"><p>Percakapan belum dapat dimuat.</p><button className="nc-primary" onClick={() => setRefresh(r => r + 1)}>Coba lagi</button></div>}</div></section>{error && <div className="nc-error nca-page-error" role="alert"><span>{error}</span>{pending?.failed && owns && <button type="button" onClick={() => act('reply',pending)} disabled={!!working}>Coba kirim lagi</button>}<button className="nc-icon-button" aria-label="Tutup pemberitahuan" onClick={() => setError('')}><X size={16} /></button></div>}</div></div></main>;
}
