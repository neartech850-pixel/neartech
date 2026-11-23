import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Bot, User, Loader2, Minus, Square } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';

const OPENROUTER_API_KEY = import.meta.env.DEV ? import.meta.env.VITE_OPENROUTER_API_KEY : '';
// Model yang digunakan (mendukung function calling/JSON secara konsisten)
const AI_MODEL = 'openrouter/free';

export default function NearSchoolChatbot() {
  const [isOpen, setIsOpen] = useState(() => {
    return localStorage.getItem('nearschool_ai_open') === 'true';
  });
  const [messages, setMessages] = useState(() => {
    const saved = localStorage.getItem('nearschool_ai_messages');
    if (saved) {
      try { 
        const parsed = JSON.parse(saved);
        if (parsed && parsed.length > 0) return parsed;
      } catch (e) { /* ignore */ }
    }
    return [{ 
      role: 'assistant', 
      content: 'Halo! Saya asisten AI Kepala Sekolah & Admin NearSchool. Saya bisa melaporkan status kegiatan sekolah atau membantu Anda menambahkan data murid/guru baru secara otomatis. Ada yang bisa saya bantu hari ini?',
      timestamp: new Date().toISOString()
    }];
  });
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  const messagesEndRef = useRef(null);
  const abortControllerRef = useRef(null);

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsTyping(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  useEffect(() => {
    localStorage.setItem('nearschool_ai_open', isOpen);
  }, [isOpen]);

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('nearschool_ai_messages', JSON.stringify(messages));
    }
  }, [messages]);

  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === 'nearschool_ai_messages' && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (parsed && parsed.length > 0) {
            setMessages(parsed);
          }
        } catch (err) {}
      }
      if (e.key === 'nearschool_ai_open') {
        setIsOpen(e.newValue === 'true');
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const formatTime = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const fetchSchoolContext = async () => {
    if (!isSupabaseConfigured) return "Database tidak terhubung.";
    try {
      const { count: studentCount } = await supabase.from('students').select('*', { count: 'exact', head: true });
      const { count: teacherCount } = await supabase.from('teachers').select('*', { count: 'exact', head: true });
      const { count: classCount } = await supabase.from('classes').select('*', { count: 'exact', head: true });
      
      const { data: examsData } = await supabase.from('cbt_exams').select('status');
      const activeExams = examsData?.filter(e => e.status === 'Aktif').length || 0;
      const draftExams = examsData?.filter(e => e.status === 'Draft').length || 0;

      const { data: teachersData } = await supabase.from('teachers').select('full_name, nip').limit(50);
      const teacherNames = teachersData?.map(t => `${t.full_name} (NIP: ${t.nip || '-'})`).join(', ') || 'Belum ada';

      const { data: studentsData } = await supabase.from('students').select('full_name').limit(20);
      const studentNames = studentsData?.map(s => s.full_name).join(', ') || 'Belum ada';

      return `Data real-time sistem NearSchool saat ini:
- Total Murid Terdaftar: ${studentCount || 0} orang. (Contoh nama: ${studentNames}${studentCount > 20 ? '... dan lainnya' : ''})
- Total Guru Terdaftar: ${teacherCount || 0} orang. (Daftar guru: ${teacherNames})
- Total Kelas/Rombel: ${classCount || 0} kelas
- Ujian CBT Aktif saat ini: ${activeExams} ujian berjalan, ${draftExams} ujian draft.`;
    } catch (err) {
      console.error(err);
      return "Gagal mengambil data dari database.";
    }
  };

  const processMessage = async (userText) => {
    setIsTyping(true);
    abortControllerRef.current = new AbortController();
    
    if (!OPENROUTER_API_KEY || OPENROUTER_API_KEY === 'DISABLED') {
      addMessage('assistant', "Fitur AI belum dikonfigurasi. Silakan hubungi administrator.");
      setIsTyping(false);
      return;
    }

    try {
      const schoolContext = await fetchSchoolContext();
      
      const systemPrompt = {
        role: 'system',
        content: `Anda adalah asisten AI resmi untuk Admin dan Kepala Sekolah di aplikasi manajemen sekolah NearSchool.
PERINGATAN KERAS: SELURUH BALASAN ANDA WAJIB MENGGUNAKAN BAHASA INDONESIA! DILARANG MENGGUNAKAN BAHASA INGGRIS!

Berikut adalah data ringkasan kegiatan sekolah saat ini:
${schoolContext}

TUGAS UTAMA ANDA:
1. Menjawab pertanyaan seputar ringkasan data kegiatan di atas.
2. JIKA pengguna meminta untuk MENAMBAHKAN DATA MURID ATAU GURU baru (baik satu maupun banyak), Anda HARUS merespons HANYA DENGAN BLOK JSON murni, tanpa ada teks penjelasan apa pun.
3. Properti "data" WAJIB berupa ARRAY kumpulan objek, meskipun hanya satu data yang ditambahkan. JIKA PENGGUNA MEMBERIKAN DAFTAR PANJANG (misal 15 data), ANDA WAJIB MEMASUKKAN KESELURUHAN 15 DATA TERSEBUT KE DALAM ARRAY TANPA MENYINGKATNYA.

Format JSON untuk MURID (Satu/Banyak):
\`\`\`json
{
  "action": "add_student",
  "data": [
    { "full_name": "Nama Murid 1", "nis": "12345", "class_name": "Nama Kelas 1" },
    { "full_name": "Nama Murid 2", "nis": "12346", "class_name": "Nama Kelas 2" }
  ]
}
\`\`\`

Format JSON untuk GURU (Satu/Banyak):
\`\`\`json
{
  "action": "add_teacher",
  "data": [
    { "full_name": "Nama Guru 1", "nip": "19850101", "unique_code": "GRU001", "specialization": "Matematika", "password": "pass" },
    { "full_name": "Nama Guru 2", "nip": "19850102", "unique_code": "GRU002", "specialization": "Fisika", "password": "pass" }
  ]
}
\`\`\`

CATATAN PENTING: 
- Ekstrak seluruh kolom data (seperti nama, nip, kode login/unique_code, mata pelajaran/specialization, password) dengan teliti.
- JANGAN PERNAH menyingkat data (misal: "dan seterusnya"). Tulis semuanya!
- Jika Anda memutuskan untuk melakukan aksi (action), JANGAN tambahkan kata-kata pengantar seperti "Baik", "Tentu", atau kalimat penutup. HANYA cetak blok markdown JSON tersebut.
- Jika pengguna TIDAK meminta penambahan data, jawab secara ramah dalam bahasa Indonesia seperti biasa.`
      };

      const chatHistory = messages.slice(-6).map(m => ({
         role: m.role,
         content: typeof m.content === 'string' ? m.content : JSON.stringify(m.content)
      }));
      
      const userMessage = { role: 'user', content: userText };

      // Gemimi 2.5 Flash lebih baik dalam pemrosesan struktur dan penalaran data cepat
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'HTTP-Referer': window.location.origin,
          'X-Title': 'NearSchool AI Assistant',
          'Content-Type': 'application/json'
        },
        signal: abortControllerRef.current.signal,
        body: JSON.stringify({
          model: AI_MODEL,
          messages: [systemPrompt, ...chatHistory, userMessage],
          temperature: 0.1,
          max_tokens: 3000 // Diperbesar untuk menampung banyak data JSON (seperti 15-30 data guru)
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(`Gagal menghubungi OpenRouter: ${errData?.error?.message || response.statusText}`);
      }
      
      const data = await response.json();
      let botReply = data.choices[0].message.content;

      // Filter metadata aneh dari model openrouter/free (misalnya 'User Safety: safe' atau PII/Privacy)
      if (botReply.includes('User Safety:') || botReply.includes('Response Safety:') || botReply.includes('Safety Categories:')) {
        botReply = botReply.replace(/User Safety:.*?\n?/gi, '')
                           .replace(/Response Safety:.*?\n?/gi, '')
                           .replace(/Safety Categories:.*?\n?/gi, '')
                           .replace(/^unsafe\s*/gim, '')
                           .replace(/^safe\s*/gim, '')
                           .trim();
        if (!botReply) {
          botReply = "Maaf, sistem keamanan internal AI (OpenRouter) memblokir respons ini karena mengira format NIP/NUPTK Anda adalah data pribadi yang nyata (False Positive 'PII/Privacy'). Silakan coba ubah format angkanya sedikit atau masukkan datanya 5 baris demi 5 baris.";
        }
      }

      // Mendeteksi dan memparsing blok JSON (Function Calling Manual)
      let jsonMatch = botReply.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
      let parsed = null;
      let isTruncated = false;

      if (jsonMatch) {
         try {
           parsed = JSON.parse(jsonMatch[1]);
         } catch (e) {
           // Fallback jika JSON dalam backtick rusak/terpotong
           isTruncated = true;
         }
      } else if (botReply.includes('"action":')) {
         isTruncated = true;
      }

      if (isTruncated && !parsed) {
         try {
           // Ekstrak objek-objek utuh dari teks yang terpotong
           const objectMatches = botReply.match(/\{[^{}]*"full_name"[^{}]*\}/g);
           if (objectMatches && objectMatches.length > 0) {
             const dataArray = objectMatches.map(m => JSON.parse(m));
             parsed = {
               action: botReply.includes('add_teacher') ? 'add_teacher' : 'add_student',
               data: dataArray
             };
           }
         } catch (e) {}
      }
      
      if (parsed) {
         try {
           const dataArray = Array.isArray(parsed.data) ? parsed.data : [parsed.data];
           
           if (parsed.action === 'add_student') {
             const { error } = await supabase.from('students').upsert(dataArray, { onConflict: 'nis' });
             if (error) throw error;
             
             const names = dataArray.map(d => d.full_name).join(', ');
             let msg = `✅ **BERHASIL!** ${dataArray.length} data murid baru telah dimasukkan ke database sistem NearSchool:\n${names}`;
             if (isTruncated) msg += "\n\n⚠️ **Catatan:** Sisa data lainnya terpotong karena batas output AI gratis. Silakan paste sisa datanya kembali.";
             addMessage('assistant', msg);
           } else if (parsed.action === 'add_teacher') {
             const { error } = await supabase.from('teachers').upsert(dataArray, { onConflict: 'nip' });
             if (error) throw error;
             
             const names = dataArray.map(d => d.full_name).join(', ');
             let msg = `✅ **BERHASIL!** ${dataArray.length} data guru baru telah dimasukkan ke database sistem NearSchool:\n${names}`;
             if (isTruncated) msg += "\n\n⚠️ **Catatan:** Sisa data lainnya terpotong karena batas output AI gratis. Silakan paste sisa datanya kembali.";
             addMessage('assistant', msg);
           } else {
             addMessage('assistant', isTruncated ? "Pesan terpotong oleh sistem AI. Silakan coba sedikit demi sedikit." : botReply);
           }
         } catch (e) {
           addMessage('assistant', 'Gagal memproses aksi otomatis database: ' + e.message);
         }
      } else {
        // Balasan normal
        addMessage('assistant', botReply);
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        addMessage('assistant', "Tindakan AI telah dibatalkan.");
      } else {
        addMessage('assistant', "Mohon maaf, terjadi gangguan server AI: " + err.message);
      }
    }
    
    setIsTyping(false);
  };

  const addMessage = (role, content) => {
    setMessages(prev => [...prev, { role, content, timestamp: new Date().toISOString() }]);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const userText = input.trim();
    addMessage('user', userText);
    setInput('');
    await processMessage(userText);
  };

  const formatText = (text) => {
    // Sederhana: ubah **teks** menjadi tag <strong>
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i}>{part.slice(2, -2)}</strong>;
      }
      // Ubah baris baru jadi <br>
      return <span key={i}>{part.split('\n').map((line, j) => <React.Fragment key={j}>{line}<br/></React.Fragment>)}</span>;
    });
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        title="Tanya AI NearSchool (Admin)"
        style={{
          position: 'fixed', bottom: '24px', right: '24px',
          background: 'linear-gradient(135deg, #0ea5e9, #4f46e5)', // Warna lebih akademik
          color: 'white', border: 'none', borderRadius: '50%',
          width: '60px', height: '60px', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 10px 25px -5px rgba(14, 165, 233, 0.5)',
          cursor: 'pointer', zIndex: 9999,
          display: isOpen ? 'none' : 'flex'
        }}
      >
        <Bot size={28} />
      </button>

      {isOpen && (
        <div style={{
          position: 'fixed', 
          bottom: isMobile ? '0' : '24px', 
          right: isMobile ? '0' : '24px',
          width: isMobile ? '100vw' : '380px', 
          height: isMobile ? '100vh' : '600px',
          background: 'white', 
          borderRadius: isMobile ? '0' : '16px',
          boxShadow: '0 20px 40px -10px rgba(0,0,0,0.2)',
          display: 'flex', flexDirection: 'column',
          zIndex: 100000, overflow: 'hidden'
        }}>
          {/* Header */}
          <div style={{
            padding: '16px 20px', background: 'linear-gradient(135deg, #0ea5e9, #4f46e5)',
            color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ background: 'rgba(255,255,255,0.2)', padding: '8px', borderRadius: '50%' }}>
                <Bot size={20} />
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem' }}>NearSchool AI</h3>
                <p style={{ margin: 0, fontSize: '0.8rem', opacity: 0.9 }}>Asisten Kepala Sekolah & Admin</p>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', opacity: 0.8 }} title="Minimize">
                <Minus size={24} />
              </button>
              <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }} title="Tutup">
                <X size={24} />
              </button>
            </div>
          </div>

          {/* Chat Messages */}
          <div style={{
            flex: 1, padding: '20px', overflowY: 'auto',
            background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '16px'
          }}>
            {messages.map((msg, i) => (
              <div key={i} style={{
                display: 'flex', gap: '12px',
                flexDirection: msg.role === 'user' ? 'row-reverse' : 'row'
              }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '50%',
                  background: msg.role === 'user' ? '#0ea5e9' : '#e2e8f0',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  color: msg.role === 'user' ? 'white' : '#475569'
                }}>
                  {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                </div>
                <div style={{
                  background: msg.role === 'user' ? '#0ea5e9' : 'white',
                  color: msg.role === 'user' ? 'white' : '#1e293b',
                  padding: '12px 16px', borderRadius: '16px',
                  borderTopLeftRadius: msg.role === 'user' ? '16px' : '4px',
                  borderTopRightRadius: msg.role === 'user' ? '4px' : '16px',
                  boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
                  maxWidth: '75%', fontSize: '0.95rem', lineHeight: '1.5'
                }}>
                  {formatText(msg.content)}
                  {msg.timestamp && (
                    <div style={{
                      fontSize: '0.7rem',
                      marginTop: '6px',
                      textAlign: msg.role === 'user' ? 'right' : 'left',
                      opacity: 0.7
                    }}>
                      {formatTime(msg.timestamp)}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isTyping && (
              <div style={{ display: 'flex', gap: '12px' }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '50%',
                  background: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569'
                }}>
                  <Bot size={18} />
                </div>
                <div style={{ background: 'white', padding: '12px 16px', borderRadius: '16px', borderTopLeftRadius: '4px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                  <Loader2 size={16} className="spin" color="#0ea5e9" style={{ animation: 'spin 1s linear infinite' }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
            <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
          </div>

          {/* Input Area */}
          <form onSubmit={handleSend} style={{
            padding: '16px', background: 'white', borderTop: '1px solid #e2e8f0',
            display: 'flex', gap: '12px'
          }}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Perintahkan AI..."
              disabled={isTyping}
              style={{
                flex: 1, padding: '12px 16px', borderRadius: '24px',
                border: '1px solid #cbd5e1', outline: 'none', fontSize: '0.95rem'
              }}
            />
            <button 
              type={isTyping ? "button" : "submit"} 
              onClick={isTyping ? handleStop : undefined}
              disabled={!isTyping && !input.trim()}
              style={{
                width: '46px', height: '46px', borderRadius: '50%',
                background: isTyping ? '#ef4444' : (input.trim() ? '#0ea5e9' : '#94a3b8'),
                color: 'white', border: 'none', display: 'flex',
                alignItems: 'center', justifyContent: 'center', cursor: (input.trim() || isTyping) ? 'pointer' : 'not-allowed',
                transition: 'background 0.2s'
              }}
              title={isTyping ? "Hentikan AI" : "Kirim"}
            >
              {isTyping ? <Square size={16} fill="currentColor" /> : <Send size={18} style={{ marginLeft: '4px' }} />}
            </button>
          </form>
        </div>
      )}
    </>
  );
}
