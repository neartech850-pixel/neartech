import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bot, MessagesSquare, Send, UserRound } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { customerChatRequest } from '../../lib/customerChat';
import './customer-chat.css';

const labels = { user: 'Anda', ai: 'Asisten AI', admin: 'Admin', system: 'Info layanan' };

export default function CustomerChatPage() {
  const { ownerId } = useParams();
  const storageKey = `neartech_customer_chat:${ownerId}`;
  const [session, setSession] = useState(null);
  const [name, setName] = useState('');
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState('ai');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
      if (saved?.conversation_id && saved?.guest_token) {
        setSession(saved);
        setName(saved.guest_name || '');
      }
    } catch {
      localStorage.removeItem(storageKey);
    }
  }, [storageKey]);

  useEffect(() => {
    if (!session) return undefined;
    let active = true;
    const poll = async () => {
      try {
        const data = await customerChatRequest('poll', session);
        if (active) {
          setMessages(data.messages || []);
          setStatus(data.status || 'ai');
          setError('');
        }
      } catch (pollError) {
        if (active) setError(pollError.message);
      }
    };
    poll();
    const timer = window.setInterval(poll, 4000);
    return () => { active = false; window.clearInterval(timer); };
  }, [session]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [messages.length]);

  async function start(event) {
    event.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    setError('');
    try {
      const data = await customerChatRequest('start', { owner_id: ownerId, guest_name: name.trim() });
      const next = { conversation_id: data.conversation_id, guest_token: data.guest_token, guest_name: name.trim() };
      localStorage.setItem(storageKey, JSON.stringify(next));
      setSession(next);
      setMessages(data.messages || []);
      setStatus(data.status || 'ai');
    } catch (startError) {
      setError(startError.message);
    } finally { setBusy(false); }
  }

  async function send(event) {
    event.preventDefault();
    const text = message.trim();
    if (!text || !session || busy) return;
    setBusy(true);
    setError('');
    try {
      const data = await customerChatRequest('send', { ...session, message: text });
      setMessages(data.messages || []);
      setStatus(data.status || 'ai');
      setMessage('');
    } catch (sendError) {
      setError(sendError.message);
    } finally { setBusy(false); }
  }

  function newChat() {
    localStorage.removeItem(storageKey);
    setSession(null);
    setMessages([]);
    setStatus('ai');
    setMessage('');
    setError('');
  }

  return <main className="customer-chat-page">
    <header className="customer-chat-topbar"><Link to="/" aria-label="NearTech"><BrandLogo variant="dark" /></Link><Link to="/ai/customer-service"><ArrowLeft size={16} /> Tentang layanan</Link></header>
    <div className="customer-chat-wrap">
      <div className="customer-chat-intro"><span><MessagesSquare size={25} /></span><div><p>NEARTECH CUSTOMER SERVICE</p><h1>Halo, ada yang bisa kami bantu?</h1><small>Asisten AI menjawab dari informasi resmi. Ketik “tanya admin” untuk berbicara dengan staf.</small></div></div>
      <section className="customer-chat-card" aria-label="Percakapan pelanggan">
        <div className="customer-chat-card-head"><div><strong>{session ? `Percakapan ${name}` : 'Mulai percakapan'}</strong><span>{status === 'waiting_admin' ? '@ Menunggu admin' : status === 'admin_active' ? 'Terhubung dengan admin' : status === 'closed' ? 'Percakapan ditutup' : 'Asisten AI aktif'}</span></div>{session && <button type="button" onClick={newChat}>Chat baru</button>}</div>
        {!session ? <form className="customer-chat-start" onSubmit={start}><span className="customer-chat-avatar"><UserRound size={27} /></span><h2>Selamat datang</h2><p>Masukkan nama agar admin bisa mengenali percakapan Anda bila bantuan staf diperlukan.</p><label>Nama Anda<input value={name} onChange={(event) => setName(event.target.value)} required maxLength={80} placeholder="Nama Anda" /></label><button type="submit" disabled={busy}>{busy ? 'Memulai...' : 'Mulai chat'} <Send size={16} /></button></form> : <>
          <div className="customer-chat-messages" aria-live="polite">
            {messages.map((entry) => <article className={`customer-chat-bubble ${entry.sender}`} key={entry.id}><span>{entry.sender === 'ai' ? <Bot size={14} /> : null}{labels[entry.sender] || entry.sender}</span><p>{entry.content}</p><time>{new Date(entry.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</time></article>)}
            {busy && <p className="customer-chat-working">{status === 'ai' ? 'Asisten sedang menyiapkan jawaban...' : 'Mengirim pesan...'}</p>}
            <div ref={bottomRef} />
          </div>
          {status !== 'closed' && <form className="customer-chat-compose" onSubmit={send}><label htmlFor="customer-chat-message">Pesan Anda</label><div><textarea id="customer-chat-message" value={message} onChange={(event) => setMessage(event.target.value)} maxLength={1000} rows={2} required placeholder="Tulis pertanyaan atau ketik tanya admin..." /><button type="submit" disabled={busy || !message.trim()} aria-label="Kirim pesan"><Send size={19} /></button></div></form>}
          {status === 'closed' && <div className="customer-chat-closed">Percakapan ditutup. Pilih <strong>Chat baru</strong> untuk memulai lagi.</div>}
        </>}
      </section>
      {error && <p className="customer-chat-error" role="alert">{error}</p>}
      <p className="customer-chat-note">Percakapan ini dapat dilihat admin layanan. Jangan kirim kata sandi atau informasi pembayaran melalui chat.</p>
    </div>
  </main>;
}
