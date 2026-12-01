import React from 'react';
import { LoaderCircle, UserRound } from 'lucide-react';

export default function NearChatProfileForm({ profile, onChange, onSubmit, busy, error, nameRef }) {
  return <form className="nc-prechat" onSubmit={onSubmit} aria-label="Identitas sebelum memulai chat" noValidate>
    <div className="nc-prechat-heading"><span><UserRound size={22} /></span><div><h3>Mulai percakapan</h3><p>Cukup isi nama Anda untuk mulai chat.</p></div></div>
    <label htmlFor="nearchat-name">Nama Anda</label>
    <div className="nc-prechat-field"><UserRound size={19} /><input ref={nameRef} id="nearchat-name" name="name" autoComplete="name" placeholder="Nama lengkap Anda" value={profile.guest_name} onChange={event => onChange({ ...profile, guest_name: event.target.value })} required minLength={2} maxLength={80} disabled={busy} /></div>
    {error && <div className="nc-error nc-profile-error" role="alert">{error}</div>}
    <button type="submit" className="nc-primary" disabled={busy}>{busy ? <><LoaderCircle size={19} className="nc-spin" /> Menghubungkan…</> : 'Mulai Chat'}</button>
    <p id="nearchat-profile-note" className="nc-profile-note">Anda bisa menghubungkan email nanti melalui tombol Email untuk menerima pembaruan percakapan.</p>
  </form>;
}
