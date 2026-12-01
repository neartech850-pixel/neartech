import React from 'react';
import { Bot, Check, UserRound } from 'lucide-react';
import { formatChatTime } from '../../lib/nearchat';

export default function NearChatMessages({ messages, pending, adminView = false }) {
  return <>
    {messages.map(message => <article key={message.id} className={`nc-message nc-message-${message.sender}${(adminView ? message.sender === 'admin' : message.sender === 'user') ? ' nc-message-out' : ''}`}>
      {message.sender !== 'system' && <div className="nc-message-author">{message.sender === 'ai' ? <Bot size={14} /> : <UserRound size={14} />}{message.sender === 'ai' ? 'Asisten AI' : message.sender === 'admin' ? (message.admin_name || 'Admin Neartech') : adminView ? 'Pengunjung' : 'Anda'}</div>}
      <p>{message.content}</p>
      <time dateTime={message.created_at}>{formatChatTime(message.created_at)}{message.sender !== 'system' && <Check size={12} aria-label="Terkirim" />}</time>
    </article>)}
    {pending && !messages.some(m => m.client_message_id === pending.id) && <article className={`nc-message ${adminView ? 'nc-message-admin' : 'nc-message-user'} nc-message-out nc-message-pending`}><p>{pending.text}</p><span>{pending.failed ? 'Gagal dikirim' : 'Mengirim…'}</span></article>}
  </>;
}
