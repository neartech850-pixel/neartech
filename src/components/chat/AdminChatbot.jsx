import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Bot, User } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';

// Konfigurasi OpenRouter
const OPENROUTER_API_KEY = import.meta.env.DEV ? import.meta.env.VITE_OPENROUTER_API_KEY : '';
const AI_MODEL = 'meta-llama/llama-3.1-8b-instruct'; // Mengikuti saran error OpenRouter

export default function AdminChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Halo Admin! Saya asisten AI cerdas Anda. Tanyakan apa saja tentang penjualan, stok, promo, atau pelanggan pada saya.' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // Mengambil konteks data dari Supabase
  const fetchStoreContext = async () => {
    if (!isSupabaseConfigured) return "Database tidak terhubung.";
    
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      // 1. Penjualan Hari Ini
      const { data: trxData } = await supabase.from('nret_transactions').select('total_amount').gte('created_at', today.toISOString());
      const totalOmset = trxData?.reduce((sum, t) => sum + Number(t.total_amount), 0) || 0;
      const countTrx = trxData?.length || 0;
      
      // 2. Data Seluruh Produk & Stok
      const { data: stockData } = await supabase.from('nret_products').select('name, current_stock, selling_price, unit').order('name', { ascending: true }).limit(100);
      const productText = stockData && stockData.length > 0 
        ? stockData.map(d => `- ${d.name}: ${d.current_stock} ${d.unit} (Harga: Rp ${d.selling_price.toLocaleString('id-ID')})`).join('\n')
        : 'Belum ada data produk di database.';

      // 3. Promo Aktif
      const { data: promoData } = await supabase.from('nret_promos').select('promo_code, discount_value, discount_type').eq('is_active', true);
      const promoText = promoData && promoData.length > 0
        ? promoData.map(p => `- ${p.promo_code} (${p.discount_type === 'PERCENTAGE' ? p.discount_value+'%' : 'Rp'+p.discount_value})`).join('\n')
        : 'Tidak ada promo aktif.';
        
      // 4. Jumlah Pelanggan
      const { count: custCount } = await supabase.from('nret_customers').select('*', { count: 'exact', head: true });

      // Menyusun Konteks
      return `Berikut adalah data terkini dari sistem NearRetail:
1. PENJUALAN HARI INI: ${countTrx} transaksi, total omset kotor Rp ${totalOmset.toLocaleString('id-ID')}.
2. DAFTAR PRODUK DAN STOK (Maksimal 100):
${productText}
3. PROMO AKTIF:
${promoText}
4. JUMLAH PELANGGAN: ${custCount || 0} anggota aktif.`;

    } catch (err) {
      console.error("Gagal mengambil konteks", err);
      return "Gagal mengambil data dari database.";
    }
  };

  const processMessage = async (userText) => {
    setIsTyping(true);

    if (!OPENROUTER_API_KEY || OPENROUTER_API_KEY === 'DISABLED' || OPENROUTER_API_KEY === 'YOUR_OPENROUTER_API_KEY_HERE') {
      addMessage('assistant', "Fitur AI belum dikonfigurasi. Silakan hubungi administrator.");
      setIsTyping(false);
      return;
    }

    try {
      // 1. Ambil data terbaru dari Supabase
      const storeContext = await fetchStoreContext();

      // 2. Susun System Prompt
      const systemPrompt = {
        role: 'system',
        content: `Anda adalah asisten AI kasir NearRetail yang ramah, sopan, dan pintar. Tugas Anda adalah menjawab pertanyaan admin toko. 
Selalu gunakan data berikut sebagai dasar jawaban Anda (data ini ditarik secara real-time dari database):

--- DATA TOKO SAAT INI ---
${storeContext}
--------------------------

Panduan menjawab:
1. Jawablah dengan singkat, ramah, dan to-the-point menggunakan bahasa Indonesia.
2. Jangan mengarang angka atau data. Jika ditanya hal di luar data di atas, katakan dengan sopan bahwa Anda tidak memiliki informasi tersebut.
3. Anda boleh menggunakan format markdown yang rapi (seperti list atau bold).`
      };

      // 3. Siapkan riwayat obrolan (maksimal 6 pesan terakhir agar konteks tidak kepanjangan)
      const chatHistory = messages.slice(-6);
      
      // 4. Tambahkan pertanyaan user
      const userMessage = { role: 'user', content: userText };

      // 5. Kirim ke OpenRouter
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'HTTP-Referer': window.location.origin, // Sesuai syarat OpenRouter
          'X-Title': 'NearRetail POS',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: AI_MODEL,
          messages: [systemPrompt, ...chatHistory, userMessage]
        })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error?.message || 'Gagal menghubungi OpenRouter');
      }

      const data = await response.json();
      const botReply = data.choices[0].message.content;

      // 6. Tampilkan balasan AI
      addMessage('assistant', botReply);

    } catch (err) {
      addMessage('assistant', "Mohon maaf, terjadi kesalahan saat menghubungi AI: " + err.message);
    }
    
    setIsTyping(false);
  };

  const addMessage = (role, content) => {
    setMessages(prev => [...prev, { role, content }]);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    const userText = input.trim();
    addMessage('user', userText);
    setInput('');
    
    await processMessage(userText);
  };

  return (
    <div style={{ position: 'fixed', bottom: '24px', right: '24px', zIndex: 9999 }}>
      {/* Chat Window */}
      {isOpen && (
        <div style={{ 
          width: '380px', 
          height: '500px', 
          background: 'white', 
          borderRadius: '16px', 
          boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
          display: 'flex',
          flexDirection: 'column',
          marginBottom: '16px',
          overflow: 'hidden',
          border: '1px solid #e2e8f0'
        }}>
          {/* Header */}
          <div style={{ background: '#2563eb', padding: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold' }}>
              <Bot size={20} />
              Asisten AI
            </div>
            <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>
              <X size={20} />
            </button>
          </div>
          
          {/* Messages Area */}
          <div style={{ flex: 1, padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', background: '#f8fafc' }}>
            {messages.map((msg, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: msg.role === 'user' ? 'row-reverse' : 'row', gap: '8px', alignItems: 'flex-end' }}>
                <div style={{ 
                  width: '28px', height: '28px', borderRadius: '50%', background: msg.role === 'user' ? '#cbd5e1' : '#2563eb',
                  display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white', flexShrink: 0
                }}>
                  {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                </div>
                <div style={{ 
                  background: msg.role === 'user' ? '#e2e8f0' : 'white',
                  border: msg.role === 'user' ? 'none' : '1px solid #e2e8f0',
                  padding: '10px 14px',
                  borderRadius: '16px',
                  borderBottomRightRadius: msg.role === 'user' ? '4px' : '16px',
                  borderBottomLeftRadius: msg.role === 'assistant' ? '4px' : '16px',
                  maxWidth: '75%',
                  fontSize: '0.9rem',
                  color: '#334155',
                  whiteSpace: 'pre-line',
                  lineHeight: '1.4'
                }}>
                  {msg.content}
                </div>
              </div>
            ))}
            {isTyping && (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'flex-end' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '50%', background: '#2563eb', display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'white' }}>
                  <Bot size={14} />
                </div>
                <div style={{ background: 'white', border: '1px solid #e2e8f0', padding: '10px 14px', borderRadius: '16px', borderBottomLeftRadius: '4px', fontSize: '0.9rem', color: '#94a3b8' }}>
                  Mengetik...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <form onSubmit={handleSend} style={{ padding: '12px', background: 'white', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '8px' }}>
            <input 
              type="text" 
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Ketik pesan..." 
              style={{ flex: 1, padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '24px', outline: 'none', fontSize: '0.9rem' }}
            />
            <button type="submit" disabled={!input.trim() || isTyping} style={{ background: input.trim() && !isTyping ? '#2563eb' : '#94a3b8', color: 'white', border: 'none', width: '40px', height: '40px', borderRadius: '50%', display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: input.trim() && !isTyping ? 'pointer' : 'default' }}>
              <Send size={16} style={{ marginLeft: '2px' }} />
            </button>
          </form>
        </div>
      )}

      {/* Floating Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          style={{ 
            width: '60px', height: '60px', borderRadius: '50%', background: '#2563eb', 
            color: 'white', border: 'none', boxShadow: '0 4px 12px rgba(37, 99, 235, 0.4)',
            display: 'flex', justifyContent: 'center', alignItems: 'center', cursor: 'pointer',
            transition: 'transform 0.2s'
          }}
          onMouseOver={e => e.currentTarget.style.transform = 'scale(1.1)'}
          onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          <MessageSquare size={28} />
        </button>
      )}
    </div>
  );
}
