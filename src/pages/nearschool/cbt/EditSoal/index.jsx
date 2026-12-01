import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import SuiteLayout from '../../../../components/layout/SuiteLayout';
import { ArrowLeft, Plus, Upload, Save, Trash2, Edit2, Loader2, FileSpreadsheet, X } from 'lucide-react';
import { supabase } from '../../../../lib/supabaseClient';
import * as XLSX from 'xlsx';

export default function EditSoal() {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [exam, setExam] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modal states
  const [showManualModal, setShowManualModal] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    question_text: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    optionE: '',
    correct_answer: 'A'
  });

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      // Fetch Exam details
      const { data: examData, error: examError } = await supabase
        .from('cbt_exams')
        .select('*')
        .eq('id', id)
        .single();
      if (examError) throw examError;
      setExam(examData);

      // Fetch Questions
      const { data: qData, error: qError } = await supabase
        .from('cbt_questions')
        .select('*')
        .eq('exam_id', id)
        .order('question_number', { ascending: true });
      if (qError) throw qError;
      
      setQuestions(qData || []);
    } catch (err) {
      console.error(err);
      alert('Gagal memuat data ujian');
    } finally {
      setLoading(false);
    }
  };

  const handleManualSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const nextNumber = questions.length > 0 
        ? Math.max(...questions.map(q => q.question_number)) + 1 
        : 1;

      const options = [
        { key: 'A', text: formData.optionA },
        { key: 'B', text: formData.optionB },
        { key: 'C', text: formData.optionC },
        { key: 'D', text: formData.optionD },
        { key: 'E', text: formData.optionE }
      ].filter(opt => opt.text.trim() !== ''); // Hanya ambil opsi yang diisi

      const { error } = await supabase.from('cbt_questions').insert([{
        exam_id: id,
        question_number: nextNumber,
        question_text: formData.question_text,
        options: options,
        correct_answer: formData.correct_answer
      }]);

      if (error) throw error;
      
      // Update count
      await supabase.from('cbt_exams').update({ question_count: questions.length + 1 }).eq('id', id);

      setShowManualModal(false);
      setFormData({
        question_text: '', optionA: '', optionB: '', optionC: '', optionD: '', optionE: '', correct_answer: 'A'
      });
      fetchData();
    } catch (err) {
      alert('Gagal menyimpan soal: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        let nextNumber = questions.length > 0 
          ? Math.max(...questions.map(q => q.question_number)) + 1 
          : 1;

        const newQuestions = data.map(row => {
          const options = [
            { key: 'A', text: String(row['Opsi A'] || '') },
            { key: 'B', text: String(row['Opsi B'] || '') },
            { key: 'C', text: String(row['Opsi C'] || '') },
            { key: 'D', text: String(row['Opsi D'] || '') },
            { key: 'E', text: String(row['Opsi E'] || '') }
          ].filter(opt => opt.text.trim() !== '');

          const q = {
            exam_id: id,
            question_number: nextNumber++,
            question_text: row['Pertanyaan'] || '',
            options: options,
            correct_answer: String(row['Jawaban Benar'] || 'A').toUpperCase().trim()
          };
          return q;
        }).filter(q => q.question_text.trim() !== '');

        if (newQuestions.length === 0) {
          throw new Error("Tidak ada soal yang valid ditemukan di Excel. Pastikan header kolom sesuai: 'Pertanyaan', 'Opsi A', 'Jawaban Benar'");
        }

        const { error } = await supabase.from('cbt_questions').insert(newQuestions);
        if (error) throw error;
        
        await supabase.from('cbt_exams').update({ question_count: questions.length + newQuestions.length }).eq('id', id);

        alert(`${newQuestions.length} Soal berhasil diunggah!`);
        fetchData();
      } catch (err) {
        console.error(err);
        alert('Gagal memproses Excel: ' + err.message);
      } finally {
        setLoading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsBinaryString(file);
  };

  const handleDelete = async (qId) => {
    if (!window.confirm('Yakin hapus soal ini?')) return;
    try {
      await supabase.from('cbt_questions').delete().eq('id', qId);
      await supabase.from('cbt_exams').update({ question_count: questions.length - 1 }).eq('id', id);
      fetchData();
    } catch (err) {
      alert('Gagal menghapus soal.');
    }
  };

  if (loading && !exam) {
    return (
      <SuiteLayout role="Kepala Sekolah" userName="Bpk. Budi Santoso">
        <div style={{ display: 'flex', justifyContent: 'center', padding: '64px', color: '#3b82f6' }}>
          <Loader2 size={32} style={{ animation: 'spin 1s linear infinite' }} />
        </div>
      </SuiteLayout>
    );
  }

  return (
    <SuiteLayout role="Kepala Sekolah" userName="Bpk. Budi Santoso">
      <div className="dashboard-card" style={{ padding: '32px' }}>
        
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px', borderBottom: '1px solid #e2e8f0', paddingBottom: '24px' }}>
          <div>
            <button onClick={() => navigate('/nearschool/cbt/bank-soal')} style={{ background: 'none', border: 'none', color: '#64748b', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', marginBottom: '12px', padding: 0 }}>
              <ArrowLeft size={16} /> Kembali ke Bank Soal
            </button>
            <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Editor Soal: {exam?.subject}</h2>
            <div style={{ display: 'flex', gap: '12px', fontSize: '0.85rem' }}>
              <span style={{ background: '#f1f5f9', color: '#475569', padding: '4px 12px', borderRadius: '20px', fontWeight: '600' }}>Kode: {exam?.code}</span>
              <span style={{ background: '#eff6ff', color: '#2563eb', padding: '4px 12px', borderRadius: '20px', fontWeight: '600' }}>Tipe: {exam?.type}</span>
              <span style={{ background: '#ecfdf5', color: '#10b981', padding: '4px 12px', borderRadius: '20px', fontWeight: '600' }}>Total: {questions.length} Soal</span>
            </div>
          </div>
          
          <div style={{ display: 'flex', gap: '12px' }}>
            <input 
              type="file" 
              accept=".xlsx, .xls" 
              style={{ display: 'none' }} 
              ref={fileInputRef}
              onChange={handleFileUpload}
            />
            <button 
              onClick={() => fileInputRef.current.click()}
              style={{ padding: '10px 16px', background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <FileSpreadsheet size={18} color="#10b981" /> Upload Excel
            </button>
            <button 
              onClick={() => setShowManualModal(true)}
              style={{ padding: '10px 16px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Plus size={18} /> Tambah Soal Manual
            </button>
          </div>
        </div>

        {/* List of Questions */}
        {loading ? (
           <div style={{ textAlign: 'center', padding: '32px', color: '#3b82f6' }}><Loader2 size={24} style={{ animation: 'spin 1s linear infinite' }} /></div>
        ) : questions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 0', border: '2px dashed #e2e8f0', borderRadius: '12px', color: '#94a3b8' }}>
            Belum ada soal. Silakan tambah manual atau upload via Excel.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {questions.map((q, index) => (
              <div key={q.id} style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '24px', display: 'flex', gap: '16px' }}>
                <div style={{ width: '40px', height: '40px', background: '#eff6ff', color: '#3b82f6', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center', fontWeight: '700', fontSize: '1.2rem', flexShrink: 0 }}>
                  {index + 1}
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: '0 0 16px', color: '#1e293b', fontSize: '1.05rem', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                    {q.question_text}
                  </p>
                  
                  {q.options && q.options.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                      {q.options.map(opt => (
                        <div key={opt.key} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '8px 12px', background: q.correct_answer === opt.key ? '#ecfdf5' : '#f8fafc', border: `1px solid ${q.correct_answer === opt.key ? '#10b981' : '#e2e8f0'}`, borderRadius: '8px' }}>
                          <span style={{ fontWeight: '600', color: q.correct_answer === opt.key ? '#10b981' : '#64748b' }}>{opt.key}.</span>
                          <span style={{ color: q.correct_answer === opt.key ? '#065f46' : '#475569' }}>{opt.text}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
                    <button style={{ padding: '6px 12px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: '500' }}>
                      <Edit2 size={14} /> Edit
                    </button>
                    <button onClick={() => handleDelete(q.id)} style={{ padding: '6px 12px', background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', fontWeight: '500' }}>
                      <Trash2 size={14} /> Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal Manual Input */}
        {showManualModal && (
          <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 100 }}>
            <div className="suite-modal-panel" style={{ background: 'white', padding: '32px', borderRadius: '16px', width: '100%', maxWidth: '700px', maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ margin: 0, fontSize: '1.4rem' }}>Tambah Soal Pilihan Ganda</h3>
                <button onClick={() => setShowManualModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}><X size={24} color="#64748b" /></button>
              </div>
              <form onSubmit={handleManualSave}>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500', fontSize: '0.9rem' }}>Pertanyaan</label>
                  <textarea required rows="4" value={formData.question_text} onChange={e => setFormData({...formData, question_text: e.target.value})} placeholder="Ketik pertanyaan di sini..." style={{ width: '100%', padding: '12px', border: '1px solid #cbd5e1', borderRadius: '8px', boxSizing: 'border-box', fontFamily: 'inherit', resize: 'vertical' }} />
                </div>
                
                <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                  {['A', 'B', 'C', 'D', 'E'].map(opt => (
                    <div key={opt} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontWeight: '600', color: '#475569', width: '20px' }}>{opt}.</span>
                      <input 
                        value={formData[`option${opt}`]} 
                        onChange={e => setFormData({...formData, [`option${opt}`]: e.target.value})} 
                        placeholder={`Opsi ${opt}`} 
                        style={{ flex: 1, padding: '10px 12px', border: '1px solid #cbd5e1', borderRadius: '8px' }} 
                      />
                    </div>
                  ))}
                </div>

                <div style={{ marginBottom: '32px', background: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <label style={{ display: 'block', marginBottom: '12px', fontWeight: '600', fontSize: '0.9rem', color: '#1e293b' }}>Pilih Kunci Jawaban Benar</label>
                  <div style={{ display: 'flex', gap: '16px' }}>
                    {['A', 'B', 'C', 'D', 'E'].map(opt => (
                      <label key={opt} style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                        <input 
                          type="radio" 
                          name="correct_answer" 
                          value={opt} 
                          checked={formData.correct_answer === opt}
                          onChange={e => setFormData({...formData, correct_answer: e.target.value})}
                          style={{ width: '18px', height: '18px', accentColor: '#10b981' }}
                        />
                        <span style={{ fontWeight: formData.correct_answer === opt ? '600' : 'normal', color: formData.correct_answer === opt ? '#10b981' : '#475569' }}>{opt}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <button type="button" onClick={() => setShowManualModal(false)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', border: 'none', borderRadius: '8px', fontWeight: '600', color: '#475569', cursor: 'pointer' }}>Batal</button>
                  <button type="submit" disabled={saving} style={{ flex: 1, padding: '12px', background: '#3b82f6', border: 'none', borderRadius: '8px', fontWeight: '600', color: 'white', cursor: saving ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                    {saving ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : <Save size={18} />} 
                    Simpan Soal
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </SuiteLayout>
  );
}
