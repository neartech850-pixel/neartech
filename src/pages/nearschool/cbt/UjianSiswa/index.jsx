import React, { useState, useEffect } from 'react';
import { Clock, ChevronLeft, ChevronRight, CheckCircle2, AlertTriangle, Monitor, Loader2, Key } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../../../lib/supabaseClient';

export default function UjianSiswa() {
  const navigate = useNavigate();
  const [token, setToken] = useState('');
  const [studentName, setStudentName] = useState('');
  
  // Test State
  const [session, setSession] = useState(null);
  const [participant, setParticipant] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentNumber, setCurrentNumber] = useState(1);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // 1. Join Session (Token check)
  const handleJoin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      // Find Session
      const { data: sessionData, error: sessionError } = await supabase
        .from('cbt_sessions')
        .select('*, cbt_exams(*)')
        .eq('token', token)
        .eq('status', 'Sedang Berlangsung')
        .single();

      if (sessionError || !sessionData) throw new Error('Token tidak valid atau sesi belum dimulai.');

      // Fetch Questions
      const { data: questionData, error: qError } = await supabase
        .from('cbt_questions')
        .select('*')
        .eq('exam_id', sessionData.exam_id)
        .order('question_number', { ascending: true });

      if (qError) throw qError;
      if (!questionData || questionData.length === 0) {
        // Fallback to dummy data if no questions found in DB for this exam
        const dummyQ = {
          id: 'dummy-1', question_number: 1, question_text: 'Pertanyaan belum diinput oleh guru.',
          options: [{key: 'A', text: 'Opsi A'}, {key: 'B', text: 'Opsi B'}], correct_answer: 'A'
        };
        setQuestions([dummyQ]);
      } else {
        setQuestions(questionData);
      }

      // Register Participant
      const { data: partData, error: pError } = await supabase
        .from('cbt_participants')
        .insert([{
          session_id: sessionData.id,
          student_name: studentName,
          status: 'Mengerjakan',
          progress_percentage: 0
        }])
        .select()
        .single();

      if (pError) throw pError;
      
      setSession(sessionData);
      setParticipant(partData);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 2. Select Answer & Auto Save
  const handleSelectAnswer = async (key) => {
    const qId = questions[currentNumber - 1].id;
    const isCorrect = key === questions[currentNumber - 1].correct_answer;
    
    // Optimistic update locally
    setAnswers(prev => ({ ...prev, [currentNumber]: key }));
    
    // Save to DB
    try {
      // Upsert answer
      await supabase.from('cbt_answers').upsert({
        participant_id: participant.id,
        question_id: qId,
        selected_answer: key,
        is_correct: isCorrect
      }, { onConflict: 'participant_id, question_id' });

      // Calculate new progress
      const answeredCount = Object.keys(answers).length + (answers[currentNumber] ? 0 : 1);
      const progress = Math.round((answeredCount / questions.length) * 100);
      
      // Update participant progress (this triggers realtime update for the Monitor!)
      await supabase.from('cbt_participants')
        .update({ progress_percentage: progress })
        .eq('id', participant.id);

    } catch (err) {
      console.error('Gagal menyimpan jawaban', err);
    }
  };

  const handleFinish = async () => {
    if (!window.confirm('Yakin ingin menyelesaikan ujian?')) return;
    
    try {
      // Update status to finished
      await supabase.from('cbt_participants')
        .update({ status: 'Selesai', progress_percentage: 100, finished_at: new Date().toISOString() })
        .eq('id', participant.id);
        
      alert('Ujian berhasil diselesaikan!');
      navigate('/nearschool/login');
    } catch (err) {
      alert('Gagal menyelesaikan ujian.');
    }
  };

  // --- PRE-LOGIN SCREEN ---
  if (!session) {
    return (
      <div style={{ minHeight: '100vh', background: '#f1f5f9', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ background: 'white', padding: '40px', borderRadius: '16px', width: '100%', maxWidth: '400px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <Monitor size={48} color="#3b82f6" style={{ marginBottom: '16px' }} />
            <h1 style={{ margin: '0 0 8px', fontSize: '1.5rem', color: '#1e293b' }}>Portal Ujian Siswa (CBT)</h1>
            <p style={{ margin: 0, color: '#64748b' }}>Masukkan Token Ujian dari Pengawas</p>
          </div>
          
          {error && (
            <div style={{ padding: '12px', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '24px', fontSize: '0.9rem', textAlign: 'center' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleJoin}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Nama Lengkap</label>
              <input required value={studentName} onChange={e => setStudentName(e.target.value)} placeholder="Contoh: Budi Doremi" style={{ width: '100%', padding: '12px 16px', border: '1px solid #cbd5e1', borderRadius: '8px', boxSizing: 'border-box' }} />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Token Ujian</label>
              <div style={{ position: 'relative' }}>
                <Key size={18} color="#94a3b8" style={{ position: 'absolute', left: '16px', top: '14px' }} />
                <input required value={token} onChange={e => setToken(e.target.value.toUpperCase())} placeholder="Masukkan 6 Digit Token" style={{ width: '100%', padding: '12px 16px 12px 48px', border: '1px solid #cbd5e1', borderRadius: '8px', boxSizing: 'border-box', letterSpacing: '2px', fontWeight: 'bold' }} maxLength={6} />
              </div>
            </div>
            <button type="submit" disabled={loading} style={{ width: '100%', padding: '14px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              {loading ? <Loader2 className="spin" size={20} /> : 'Mulai Ujian Sekarang'}
            </button>
          </form>
          <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  // --- EXAM SCREEN ---
  const currentQuestion = questions[currentNumber - 1];
  const totalQuestions = questions.length;

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', flexDirection: 'column', fontFamily: "'Inter', sans-serif" }}>
      {/* Top Navigation Bar */}
      <div style={{ background: '#1e293b', color: 'white', padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: '#3b82f6', padding: '8px', borderRadius: '8px', display: 'flex' }}>
            <Monitor size={24} color="white" />
          </div>
          <div>
            <h1 style={{ margin: '0 0 4px', fontSize: '1.2rem', fontWeight: '600' }}>{session.cbt_exams?.subject}</h1>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#94a3b8' }}>Token: {session.token}</p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', padding: '8px 16px', borderRadius: '8px', color: '#fca5a5' }}>
            <Clock size={20} />
            <span style={{ fontSize: '1.2rem', fontWeight: '700', letterSpacing: '1px' }}>01:14:23</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <img src={`https://ui-avatars.com/api/?name=${participant.student_name}&background=2563eb&color=fff`} alt="Siswa" style={{ width: '40px', height: '40px', borderRadius: '50%' }} />
            <div style={{ textAlign: 'right' }}>
              <p style={{ margin: '0 0 2px', fontWeight: '600', fontSize: '0.9rem' }}>{participant.student_name}</p>
              <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>Peserta CBT</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ display: 'flex', flex: 1, padding: '24px', gap: '24px', maxWidth: '1400px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        
        {/* Left Panel: Question Area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ background: 'white', borderRadius: '12px', padding: '32px', border: '1px solid #e2e8f0', boxShadow: '0 2px 10px rgba(0,0,0,0.02)', flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid #f1f5f9', paddingBottom: '16px' }}>
              <h2 style={{ margin: 0, color: '#1e293b', fontSize: '1.4rem' }}>Soal No. {currentNumber}</h2>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', color: '#64748b', fontSize: '0.9rem' }}>
                <AlertTriangle size={16} /> Laporkan Soal
              </div>
            </div>

            <div style={{ fontSize: '1.1rem', color: '#334155', lineHeight: '1.7', marginBottom: '32px', whiteSpace: 'pre-wrap' }}>
              {currentQuestion.question_text}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {currentQuestion.options && Array.isArray(currentQuestion.options) ? currentQuestion.options.map((opt) => {
                const isSelected = answers[currentNumber] === opt.key;
                return (
                  <div 
                    key={opt.key}
                    onClick={() => handleSelectAnswer(opt.key)}
                    style={{ 
                      display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 24px', 
                      border: `2px solid ${isSelected ? '#3b82f6' : '#e2e8f0'}`, 
                      background: isSelected ? '#eff6ff' : 'white',
                      borderRadius: '12px', cursor: 'pointer', transition: 'all 0.2s'
                    }}
                  >
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: isSelected ? '#3b82f6' : '#f1f5f9', color: isSelected ? 'white' : '#64748b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                      {opt.key}
                    </div>
                    <span style={{ fontSize: '1.05rem', color: isSelected ? '#1e293b' : '#475569', fontWeight: isSelected ? '500' : 'normal' }}>
                      {opt.text}
                    </span>
                  </div>
                );
              }) : (
                <div style={{ color: '#94a3b8' }}>Opsi pilihan ganda tidak tersedia.</div>
              )}
            </div>
          </div>

          {/* Navigation Buttons */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <button 
              onClick={() => setCurrentNumber(Math.max(1, currentNumber - 1))}
              disabled={currentNumber === 1}
              style={{ padding: '12px 24px', background: currentNumber === 1 ? '#e2e8f0' : 'white', color: currentNumber === 1 ? '#94a3b8' : '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: currentNumber === 1 ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', fontSize: '1rem' }}
            >
              <ChevronLeft size={20} /> Soal Sebelumnya
            </button>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button style={{ padding: '12px 24px', background: '#f59e0b', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '1rem' }}>
                Ragu-ragu
              </button>
              {currentNumber === totalQuestions ? (
                <button 
                  onClick={handleFinish}
                  style={{ padding: '12px 32px', background: '#10b981', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', fontSize: '1rem' }}
                >
                  Selesai Ujian <CheckCircle2 size={20} />
                </button>
              ) : (
                <button 
                  onClick={() => setCurrentNumber(Math.min(totalQuestions, currentNumber + 1))}
                  style={{ padding: '12px 24px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600', fontSize: '1rem' }}
                >
                  Selanjutnya <ChevronRight size={20} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Right Panel: Question Grid */}
        <div style={{ width: '320px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ background: 'white', borderRadius: '12px', padding: '24px', border: '1px solid #e2e8f0', boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
            <h3 style={{ margin: '0 0 16px', color: '#1e293b', fontSize: '1.1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>Navigasi Soal</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '10px' }}>
              {Array.from({ length: totalQuestions }, (_, i) => i + 1).map((num) => {
                const isAnswered = answers[num];
                const isCurrent = currentNumber === num;
                return (
                  <button
                    key={num}
                    onClick={() => setCurrentNumber(num)}
                    style={{
                      aspectRatio: '1',
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: isCurrent ? '#3b82f6' : isAnswered ? '#10b981' : 'white',
                      color: isCurrent || isAnswered ? 'white' : '#64748b',
                      border: `1px solid ${isCurrent ? '#3b82f6' : isAnswered ? '#10b981' : '#cbd5e1'}`,
                      borderRadius: '6px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      fontSize: '0.9rem',
                      boxShadow: isCurrent ? '0 0 0 3px rgba(59, 130, 246, 0.3)' : 'none'
                    }}
                  >
                    {num}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
