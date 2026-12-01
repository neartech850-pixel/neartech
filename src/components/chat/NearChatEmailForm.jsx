import React, { useEffect, useRef, useState } from 'react';
import { CheckCheck, LoaderCircle, Mail, X } from 'lucide-react';
import { customerChatRequest } from '../../lib/customerChat';
import { visitorEmailError } from '../../lib/nearchat';

export default function NearChatEmailForm({ session, conversation, available, onUpdate, onClose }) {
  const [email, setEmail] = useState(conversation?.pending_email || conversation?.guest_email || '');
  const [code, setCode] = useState(''), [codeSent, setCodeSent] = useState(Boolean(conversation?.email_pending));
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const inputRef = useRef(null), codeRef = useRef(null);
  const connected = Boolean(conversation?.email_notifications_enabled && conversation?.email_verified_at);
  useEffect(() => { if (!connected) (codeSent ? codeRef : inputRef).current?.focus(); }, [connected,codeSent]);
  async function submit(event) {
    event.preventDefault();
    if (busy || !session?.started) return;
    const invalid = visitorEmailError(email);
    if (invalid) { setError(invalid); return; }
    if (codeSent && !/^\d{6}$/.test(code)) { setError('Tulis 6 angka kode verifikasi dari email Anda.'); return; }
    setBusy(true); setError('');
    try {
      const data = await customerChatRequest(codeSent ? 'email_verify' : 'email_connect', {
        ...session, guest_email: email.trim().toLowerCase(), ...(codeSent ? { code } : {}),
      });
      onUpdate(data, session.conversation_id);
      if (data.email_verification_sent) setCodeSent(true);
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }
  async function disconnect() {
    if (busy) return;
    setBusy(true); setError('');
    try {
      const data = await customerChatRequest('email_disconnect', session);
      onUpdate(data, session.conversation_id); setCodeSent(false); setCode(''); setEmail('');
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }
  return <section className="nc-email-card" aria-label="Pembaruan chat melalui email">
    <header><Mail size={21} /><h3>{connected ? 'Email terhubung' : 'Hubungkan email Anda'}</h3><button type="button" className="nc-icon-button" onClick={onClose} aria-label="Tutup pengaturan email"><X size={18} /></button></header>
    {connected ? <><p><CheckCheck size={17} /> Pembaruan percakapan dikirim ke <strong>{conversation.guest_email}</strong>.</p><button type="button" className="nc-email-secondary" onClick={disconnect} disabled={busy}>{busy ? 'Memutuskan…' : 'Putuskan email'}</button></> : <form onSubmit={submit} noValidate>
      <p>Email bersifat opsional. Verifikasi alamat Anda untuk menerima balasan AI dan admin melalui email.</p>
      <label htmlFor="nearchat-notification-email">Email Anda</label><input ref={inputRef} id="nearchat-notification-email" type="email" inputMode="email" autoComplete="email" maxLength={254} value={email} disabled={busy || codeSent} onChange={event => { setEmail(event.target.value); setError(''); }} placeholder="nama@contoh.com" required />
      {codeSent && <><p className="nc-email-note" role="status">Kode telah dikirim. Periksa kotak masuk atau folder spam. Kode berlaku 10 menit.</p><label htmlFor="nearchat-email-code">Kode verifikasi</label><input ref={codeRef} id="nearchat-email-code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={event => setCode(event.target.value.replace(/\D/g,''))} placeholder="6 angka" disabled={busy} required /><button type="button" className="nc-email-secondary" disabled={busy} onClick={() => { setCodeSent(false); setCode(''); setError(''); }}>Ganti email atau kirim ulang kode</button></>}
      {available !== true && <p className="nc-email-note" role="status">Notifikasi email sedang disiapkan. Anda tetap bisa melanjutkan chat.</p>}
      <button type="submit" className="nc-primary" disabled={busy || (!codeSent && available !== true)}>{busy ? <><LoaderCircle size={17} className="nc-spin" /> Memproses…</> : codeSent ? 'Aktifkan update email' : 'Kirim kode verifikasi'}</button>
    </form>}
    {error && <div className="nc-error" role="alert">{error}</div>}
  </section>;
}
