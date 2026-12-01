import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Bot, CheckCheck, LoaderCircle, Mail, MessageCircle, MessageCircleQuestion, RefreshCw, Send, UserRound, X } from 'lucide-react';
import { customerChatRequest } from '../../lib/customerChat';
import { CHAT_DRAFT_KEY, conversationTitle, isCurrentConversation, isNeartechScopeRefusal, mergeMessages, newGuestSession, readChatStorage, resumeGuestSession, savedGuestSession, saveGuestSession, visitorProfileError, writeChatStorage } from '../../lib/nearchat';
import NearChatMessages from './NearChatMessages';
import NearChatProfileForm from './NearChatProfileForm';
import NearChatQuickQuestions from './NearChatQuickQuestions';
import NearChatEmailForm from './NearChatEmailForm';
import './NearChat.css';

export default function NearChatWidget({ initialOpen = false }) {
  const [open, setOpen] = useState(initialOpen);
  const [session, setSession] = useState(savedGuestSession);
  const [phase, setPhase] = useState(() => session?.started ? 'restoring' : 'profile');
  const [restoreAttempt, setRestoreAttempt] = useState(0), [restoringBusy, setRestoringBusy] = useState(false);
  const [profile, setProfile] = useState(() => ({ guest_name: session?.guest_name || '' }));
  const [draft, setDraft] = useState(() => readChatStorage(CHAT_DRAFT_KEY, { text: '', id: null }));
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [online, setOnline] = useState(true);
  const [aiState, setAiState] = useState(null);
  const [olderBusy, setOlderBusy] = useState(false);
  const [showQuestions, setShowQuestions] = useState(true);
  const [showEmail, setShowEmail] = useState(false), [emailAvailable, setEmailAvailable] = useState(null);
  const [viewport, setViewport] = useState({ height: null, width: null, top: 0, left: 0, keyboard: false, mobile: false });
  const [invalidSession, setInvalidSession] = useState(false);
  const panelRef = useRef(null), listRef = useRef(null), inputRef = useRef(null), nameRef = useRef(null), launcherRef = useRef(null);
  const messagesRef = useRef([]), sessionRef = useRef(session), openRef = useRef(open), startingRef = useRef(null), sendingRef = useRef(false), conversationRef = useRef(null), phaseRef = useRef(phase);
  sessionRef.current = session; openRef.current = open; phaseRef.current = phase;
  const ready = phase === 'chat' && Boolean(session?.started && session.profile_complete);
  const latestReply = messages.filter(message => ['user','ai','admin'].includes(message.sender)).at(-1);
  const recommendServices = isNeartechScopeRefusal(latestReply);
  useEffect(() => {
    if (recommendServices && conversation?.status === 'ai') setShowQuestions(true);
  }, [latestReply?.id, recommendServices, conversation?.status]);
  const closePanel = useCallback(() => {
    setOpen(false);
    requestAnimationFrame(() => launcherRef.current?.focus());
  }, []);

  const apply = useCallback((data, id) => {
    if (sessionRef.current?.conversation_id !== id) return;
    if (typeof data.email_available === 'boolean') setEmailAvailable(data.email_available);
    if (data.conversation && isCurrentConversation(conversationRef.current, data.conversation)) {
      conversationRef.current = data.conversation;
      setConversation(data.conversation);
      if (data.ai_state !== undefined) setAiState(data.ai_state);
      const current = sessionRef.current;
      const complete = data.conversation.profile_complete === true;
      if (!complete && phaseRef.current === 'chat') setPhase('profile');
      if (current && (current.profile_complete !== complete || current.guest_name !== data.conversation.guest_name)) {
        const next = { ...current, profile_complete: complete, guest_name: data.conversation.guest_name };
        sessionRef.current = next; setSession(next); saveGuestSession(next);
      }
      setProfile(previous => ({ guest_name: previous.guest_name || data.conversation.guest_name || '' }));
    }
    if (data.messages) {
      const next = mergeMessages(messagesRef.current, data.messages);
      messagesRef.current = next; setMessages(next);
    }
    setOnline(true);
  }, []);
  useEffect(() => {
    if (phase !== 'restoring') return;
    const current = sessionRef.current;
    if (!current?.started) { setPhase('profile'); return; }
    let live = true;
    setRestoringBusy(true); setError('');
    resumeGuestSession(current, customerChatRequest).then(({data,session:next}) => {
      if (!live || sessionRef.current?.conversation_id !== current.conversation_id) return;
      sessionRef.current = next; setSession(next); saveGuestSession(next);
      setProfile({ guest_name: next.guest_name });
      apply(data, next.conversation_id);
      setInvalidSession(false); setOnline(true);
      setPhase(next.profile_complete ? 'chat' : 'profile');
    }).catch(failure => {
      if (!live || sessionRef.current?.conversation_id !== current.conversation_id) return;
      if ([403,404].includes(failure.status)) {
        sessionRef.current = null; setSession(null); saveGuestSession(null);
        setInvalidSession(false); setPhase('profile');
        setError('Sesi sebelumnya sudah tidak tersedia. Nama Anda sudah terisi; tekan Mulai Chat untuk melanjutkan.');
      } else {
        setOnline(false); setError(failure.message);
      }
    }).finally(() => { if (live) setRestoringBusy(false); });
    return () => { live = false; };
  }, [phase, restoreAttempt, apply]);
  const ensureSession = useCallback(async () => {
    const current = sessionRef.current;
    if (phaseRef.current !== 'chat' || !current?.started || !current.profile_complete) throw new Error('Isi nama Anda dulu untuk memulai chat.');
    return current;
  }, []);

  async function submitProfile(event) {
    event?.preventDefault();
    if (startingRef.current) return;
    const invalid = visitorProfileError(profile);
    if (invalid) { setError(invalid); return; }
    const identity = { guest_name: profile.guest_name.trim() };
    const current = { ...(sessionRef.current || newGuestSession()), guest_name: identity.guest_name };
    sessionRef.current = current; setSession(current); saveGuestSession(current);
    setBusy(true); setPhase('connecting'); setError('');
    const task = (async () => {
      const data = await customerChatRequest(current.started ? 'identify' : 'start', { ...current, ...identity });
      if (sessionRef.current?.conversation_id !== current.conversation_id) return;
      if (data.conversation?.id !== current.conversation_id || data.conversation.profile_complete !== true) throw new Error('Nama belum diterima. Periksa nama Anda, lalu coba lagi.');
      const next = { ...current, guest_name: identity.guest_name, started: true, profile_complete: true };
      sessionRef.current = next; setSession(next); saveGuestSession(next);
      apply(data, next.conversation_id); setInvalidSession(false); setOnline(true); setPhase('chat');
    })();
    startingRef.current = task;
    try { await task; } catch (failure) { setPhase('profile'); setError(failure.message); }
    finally { startingRef.current = null; setBusy(false); }
  }
  function fail(failure) {
    setError(failure.message);
    if (failure.status === 428 && sessionRef.current) {
      setPhase('profile');
      const next = { ...sessionRef.current, profile_complete: false };
      sessionRef.current = next; setSession(next); saveGuestSession(next);
    }
  }

  useEffect(() => { writeChatStorage(CHAT_DRAFT_KEY, draft); }, [draft]);
  useEffect(() => {
    if (!pending || !messages.some(message => message.client_message_id === pending.id)) return;
    const acceptedId = pending.id;
    setPending(null); setError('');
    setDraft(previous => previous.id === acceptedId ? { text: '', id: null } : previous);
  }, [messages, pending]);
  useEffect(() => {
    if (phase !== 'chat' || !session?.started) return;
    let stopped = false, timer;
    const current = session;
    const poll = async () => {
      try {
        const last = messagesRef.current.at(-1)?.seq;
        const data = await customerChatRequest('poll', { ...current, ...(last ? { after_seq: last } : {}) });
        if (stopped) return;
        apply(data, current.conversation_id);
        if (data.conversation?.profile_complete && openRef.current && document.visibilityState === 'visible' && document.hasFocus()) {
          const readSeq = messagesRef.current.at(-1)?.seq || 0;
          const read = await customerChatRequest('read', { ...current, read_seq: readSeq, after_seq: readSeq });
          if (!stopped) apply(read, current.conversation_id);
        }
      } catch (failure) {
        if (!stopped) { setOnline(false); setError(failure.message); if ([403,404].includes(failure.status)) setInvalidSession(true); }
      } finally {
        if (!stopped) timer = setTimeout(poll, openRef.current ? 2500 : 5000);
      }
    };
    poll();
    return () => { stopped = true; clearTimeout(timer); };
  }, [phase, session?.conversation_id, session?.started, apply]);

  useEffect(() => {
    if (!open) return;
    (ready ? inputRef : nameRef).current?.focus();
    const onKey = event => {
      if (event.key === 'Escape') closePanel();
      if (event.key !== 'Tab' || !viewport.mobile) return;
      const controls = [...(panelRef.current?.querySelectorAll('button:not(:disabled), input:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]') || [])].filter(control => control.getClientRects().length);
      const first = controls[0], last = controls.at(-1);
      if (first && ((!event.shiftKey && document.activeElement === last) || (event.shiftKey && document.activeElement === first) || !panelRef.current?.contains(document.activeElement))) {
        event.preventDefault(); (event.shiftKey ? last : first)?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, ready, viewport.mobile, closePanel]);
  useEffect(() => {
    if (!open) return;
    const visual = window.visualViewport;
    const update = () => {
      const height = visual?.height || window.innerHeight;
      const top = visual?.offsetTop || 0;
      const offset = Math.max(0, window.innerHeight - height - top);
      setViewport({ height, width: visual?.width || window.innerWidth, top, left: visual?.offsetLeft || 0, keyboard: offset > 120, mobile: window.matchMedia('(max-width: 760px)').matches });
    };
    update();
    visual?.addEventListener('resize', update); visual?.addEventListener('scroll', update); window.addEventListener('resize', update);
    return () => { visual?.removeEventListener('resize',update); visual?.removeEventListener('scroll',update); window.removeEventListener('resize',update); };
  }, [open]);
  useEffect(() => {
    if (!open || !viewport.mobile) return;
    const bodyOverflow = document.body.style.overflow;
    const pageOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => { document.body.style.overflow = bodyOverflow; document.documentElement.style.overflow = pageOverflow; };
  }, [open, viewport.mobile]);
  useEffect(() => {
    if (!open || !listRef.current || olderBusy) return;
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [open, messages.at(-1)?.id, pending?.id, aiState, error, online, showQuestions, showEmail]);

  async function send(event, retry = null) {
    event?.preventDefault();
    if (sendingRef.current) return;
    const text = retry?.text || draft.text.trim();
    if (!text || text.length > 1000) return;
    const attempt = { text, id: retry?.id || draft.id || crypto.randomUUID() };
    sendingRef.current = true; setBusy(true); setPending(attempt); setDraft({ text, id: attempt.id }); setError('');
    try {
      const current = await ensureSession();
      const data = await customerChatRequest('send', { ...current, message: text, client_message_id: attempt.id });
      apply(data, current.conversation_id);
      setDraft(previous => previous.id === attempt.id ? { text: '', id: null } : previous);
      setPending(null);
      setShowQuestions(false);
    } catch (failure) { setPending({ ...attempt, failed: true }); fail(failure); }
    finally { sendingRef.current = false; setBusy(false); }
  }
  function askQuestion(question) {
    if (busy || sendingRef.current || waitingAI || conversation?.status !== 'ai' || draft.text.trim()) return;
    setShowQuestions(false);
    send(null, { text: question, id: crypto.randomUUID() });
  }
  async function requestAdmin() {
    setError('');
    try {
      const current = await ensureSession();
      apply(await customerChatRequest('request_admin', current), current.conversation_id);
    } catch (failure) { fail(failure); }
  }
  async function retryAI() {
    try { const current = await ensureSession(); apply(await customerChatRequest('retry_ai', current), current.conversation_id); setError(''); }
    catch (failure) { fail(failure); }
  }
  async function loadOlder() {
    const node = listRef.current, oldHeight = node?.scrollHeight || 0;
    setOlderBusy(true);
    try {
      const current = sessionRef.current;
      apply(await customerChatRequest('poll', { ...current, before_seq: messages[0].seq }), current.conversation_id);
      requestAnimationFrame(() => { if (node) node.scrollTop = node.scrollHeight - oldHeight; });
    } catch (failure) { setError(failure.message); } finally { setOlderBusy(false); }
  }
  function newChat() {
    setPhase('profile');
    sessionRef.current = null; setSession(null); saveGuestSession(null);
    messagesRef.current = []; conversationRef.current = null; setMessages([]); setConversation(null); setPending(null); setAiState(null); setError(''); setInvalidSession(false);
    setDraft({ text: '', id: null });
    setShowQuestions(true);
    setShowEmail(false); setEmailAvailable(null);
    if (!visitorProfileError(profile)) submitProfile();
  }
  const waitingAI = conversation?.status === 'ai' && ['pending', 'running'].includes(aiState);
  const unread = conversation?.unread_count || 0;
  const widget = <div className="nearchat nc-widget" data-open={open ? 'true' : undefined} data-keyboard={open && viewport.keyboard ? 'true' : undefined} data-compact={viewport.height && viewport.height < 600 ? 'true' : undefined} style={open && viewport.height ? { '--nc-visible-height': `${viewport.height}px`, '--nc-visible-width': `${viewport.width}px`, '--nc-visible-top': `${viewport.top}px`, '--nc-visible-left': `${viewport.left}px` } : undefined}>
    {open && <section ref={panelRef} id="nearchat-panel" className="nc-panel" data-view={ready ? 'chat' : phase === 'restoring' ? 'restoring' : 'profile'} role="dialog" aria-label={ready ? 'Chat dengan Neartech' : phase === 'restoring' ? 'Melanjutkan chat Neartech' : 'Isi nama sebelum chat'} aria-modal={viewport.mobile}>
      <header className="nc-widget-header"><div className="nc-widget-brand"><img src="/images/brand/neartech-n-icon-v3.svg" width="42" height="42" alt="" /><div><strong>Neartech</strong><span><i className={!ready ? 'nc-profile-dot' : online ? '' : 'nc-offline-dot'} />{ready ? conversationTitle(conversation) : phase === 'restoring' ? 'Melanjutkan chat?' : 'Isi data untuk memulai'}</span></div></div><button className="nc-icon-button" onClick={closePanel} aria-label="Tutup panel chat"><X size={21} /></button></header>
      {phase === 'restoring' ? <div className="nc-session-restore" aria-busy={restoringBusy}><LoaderCircle size={28} className={error ? undefined : 'nc-spin'} /><h3>Melanjutkan percakapan</h3><p>{error ? 'Nama dan sesi Anda tetap tersimpan.' : 'Sebentar, kami sedang memuat chat Anda.'}</p>{error && <><div className="nc-error" role="alert">{error}</div><button type="button" className="nc-primary" disabled={restoringBusy} onClick={() => setRestoreAttempt(value => value + 1)}><RefreshCw size={17} /> Coba lagi</button></>}</div> : !ready ? <>
        <NearChatProfileForm profile={profile} onChange={next => { setProfile(next); setError(''); }} onSubmit={submitProfile} busy={busy} error={error} nameRef={nameRef} />
        {invalidSession && <button type="button" className="nc-contact-admin" onClick={newChat}>Mulai sesi baru</button>}
      </> : <>
      <div className="nc-messages" ref={listRef} role="log" aria-live="polite" aria-relevant="additions text" aria-label="Pesan percakapan">
        {messages[0]?.seq > 1 && <button className="nc-load-older" onClick={loadOlder} disabled={olderBusy}>{olderBusy ? 'Memuat…' : 'Muat pesan sebelumnya'}</button>}
        {!messages.length && <article className="nc-welcome"><Bot size={28} /><p>Hai! Saya bisa membantu menjelaskan layanan dan aplikasi Neartech. Apa yang ingin Anda ketahui?</p></article>}
        <NearChatMessages messages={messages} pending={pending} />
        {waitingAI && <div className="nc-typing" role="status"><LoaderCircle size={16} className="nc-spin" /> AI sedang menyiapkan jawaban…</div>}
        {showQuestions && conversation?.status === 'ai' && !waitingAI && !draft.text.trim() && <NearChatQuickQuestions onSelect={askQuestion} disabled={busy || Boolean(pending)} recommendations={recommendServices} />}
        {showEmail && <NearChatEmailForm session={session} conversation={conversation} available={emailAvailable} onUpdate={apply} onClose={() => setShowEmail(false)} />}
      {(!online || error) && <div className="nc-error" role="alert">{!online ? 'Koneksi terputus. Draft tetap tersimpan. ' : ''}{error}{pending?.failed && <button type="button" onClick={() => send(null, pending)} disabled={busy}><RefreshCw size={15} /> Coba kirim lagi</button>}{invalidSession && <button type="button" onClick={newChat}>Mulai sesi baru</button>}</div>}
      {aiState === 'failed' && conversation?.status === 'ai' && <div className="nc-error" role="status">AI sedang tidak tersedia.<button type="button" onClick={retryAI}><RefreshCw size={15} /> Coba jawaban AI lagi</button></div>}
      </div>
      <div className="nc-chat-footer">
      <div className="nc-chat-actions">
        {conversation?.status === 'ai' && <><button className="nc-contact-admin nc-question-toggle" type="button" aria-expanded={showQuestions && !waitingAI && !draft.text.trim()} aria-controls="nearchat-questions" disabled={busy || waitingAI || Boolean(draft.text.trim())} onClick={() => setShowQuestions(value => !value)}><MessageCircleQuestion size={17} /> Pertanyaan</button><button className="nc-contact-admin" type="button" onClick={requestAdmin}><UserRound size={17} /> Bicara dengan Admin</button></>}
        <button type="button" className="nc-contact-admin nc-email-toggle" aria-expanded={showEmail} onClick={() => setShowEmail(value => !value)}><Mail size={17} /> {conversation?.email_notifications_enabled ? 'Email aktif' : 'Email'}</button>
      </div>
      {conversation?.status === 'closed' ? <div className="nc-closed"><CheckCheck size={22} /><p>Percakapan selesai. Riwayat Anda tetap tersimpan.</p><button className="nc-primary" onClick={newChat}>Mulai Chat Baru</button></div> : <>
        <form className="nc-compose" onSubmit={send}><label htmlFor="nearchat-message" className="nc-sr-only">Pesan Anda</label><textarea ref={inputRef} id="nearchat-message" value={draft.text} onChange={event => { setDraft({ text: event.target.value, id: null }); if (!busy) setPending(null); }} rows={2} maxLength={1000} placeholder="Tulis pesan Anda…" onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); if (!waitingAI) send(event); } }} /><button type="submit" className="nc-send" disabled={busy || waitingAI || !draft.text.trim()} aria-label="Kirim pesan">{busy ? <LoaderCircle size={19} className="nc-spin" /> : <Send size={19} />}</button><span className="nc-compose-count">{draft.text.length}/1000</span></form>
      </>}
      </div>
      </>}
      <footer className="nc-powered">Didukung <strong>Neartech AI</strong></footer>
    </section>}
    <button ref={launcherRef} type="button" className="nc-launcher" onClick={() => setOpen(value => !value)} aria-label={open ? 'Tutup chat Neartech' : `Buka chat Neartech${unread ? `, ${unread} pesan belum dibaca` : ''}`} aria-expanded={open} aria-controls="nearchat-panel">{open ? <X size={26} /> : <MessageCircle size={27} />}<span className="nc-launcher-text">Chat dengan kami</span>{unread > 0 && !open && <span className="nc-unread">{Math.min(unread,99)}</span>}</button>
  </div>;
  return typeof document !== 'undefined' && document.body ? createPortal(widget, document.body) : widget;
}
