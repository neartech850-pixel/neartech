export const CHAT_SESSION_KEY = 'neartech-nearchat-session-v1';
export const CHAT_DRAFT_KEY = 'neartech-nearchat-draft-v1';
export const chatStatuses = { ai: 'Asisten AI', waiting_admin: 'Menunggu Admin', admin_active: 'Ditangani Admin', closed: 'Selesai' };
export const NEARCHAT_SCOPE_REPLY = 'Maaf, saya hanya menjawab pertanyaan sesuai yang ada di web dan layanannya.';

export function isNeartechScopeRefusal(message) {
  return message?.sender === 'ai' && typeof message.content === 'string' && message.content.trim() === NEARCHAT_SCOPE_REPLY;
}

export function readChatStorage(key, fallback = null) {
  if (typeof window === 'undefined') return fallback;
  try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; }
}
export function writeChatStorage(key, value) {
  if (typeof window === 'undefined') return;
  try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); } catch { /* private browsing can disable storage */ }
}
export function newGuestSession() {
  return { conversation_id: crypto.randomUUID(), guest_token: Array.from(crypto.getRandomValues(new Uint8Array(32)), b => b.toString(16).padStart(2, '0')).join(''), started: false, profile_complete: false };
}
export function visitorProfileError(profile) {
  const name = typeof profile?.guest_name === 'string' ? profile.guest_name.trim() : '';
  if (name.length < 2 || name.length > 80) return 'Tulis nama Anda, antara 2 sampai 80 karakter.';
  return '';
}
export function visitorEmailError(value) {
  const email = typeof value === 'string' ? value.trim() : '';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return 'Tulis alamat email yang valid, misalnya nama@contoh.com.';
  return '';
}
export function savedGuestSession() {
  const value = readChatStorage(CHAT_SESSION_KEY);
  if (!value || !/^[0-9a-f-]{36}$/i.test(value.conversation_id || '') || !/^[0-9a-f]{64}$/i.test(value.guest_token || '')) return null;
  return { conversation_id: value.conversation_id, guest_token: value.guest_token, started: value.started === true, profile_complete: value.profile_complete === true, guest_name: value.guest_name || '' };
}
export function saveGuestSession(value) {
  // Email stays in the server and current form state, not persistent browser storage.
  writeChatStorage(CHAT_SESSION_KEY, value ? { conversation_id: value.conversation_id, guest_token: value.guest_token, started: value.started === true, profile_complete: value.profile_complete === true, guest_name: value.guest_name || '' } : null);
}
export async function resumeGuestSession(session, request) {
  const data = await request('poll', {
    conversation_id: session.conversation_id,
    guest_token: session.guest_token,
  });
  if (data?.conversation?.id !== session.conversation_id) throw new Error('Percakapan sebelumnya belum dapat dipulihkan. Silakan coba lagi.');
  return {
    data,
    session: { ...session, started: true, profile_complete: data.conversation.profile_complete === true, guest_name: data.conversation.guest_name || '' },
  };
}
export function mergeMessages(existing, incoming = []) {
  return [...new Map([...existing, ...incoming].map(message => [message.id, message])).values()].sort((a, b) => a.seq - b.seq);
}
export function conversationTitle(conversation) {
  if (conversation?.status === 'admin_active') return `Terhubung dengan ${conversation.assigned_admin_name || 'Admin'}`;
  return chatStatuses[conversation?.status] || chatStatuses.ai;
}
export function isCurrentConversation(current, next) {
  if ((next.email_revision || 0) < (current?.email_revision || 0)) return false;
  if (current?.guest_identified_at && (!next.guest_identified_at || Date.parse(next.guest_identified_at) < Date.parse(current.guest_identified_at))) return false;
  return !current || next.control_version > current.control_version ||
    (next.control_version === current.control_version && next.message_seq >= current.message_seq);
}
export function formatChatTime(value, date = false) {
  if (!value) return '';
  return new Date(value).toLocaleString('id-ID', date ? { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' } : { hour: '2-digit', minute: '2-digit' });
}
