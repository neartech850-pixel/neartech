import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { BookOpen, Calendar, Clock, BarChart2, Loader2, Plus, X, Edit, Trash2, UserPlus, Crown } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';

export default function Akademik() {
  const [classesList, setClassesList] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState(null);
  const [newClass, setNewClass] = useState({
    name: '',
    grade: '',
    homeroom_teacher_id: '',
    jurusan: ''
  });

  // Modal Tambah Murid ke Kelas
  const [isAddStudentModalOpen, setIsAddStudentModalOpen] = useState(false);
  const [selectedRombelName, setSelectedRombelName] = useState('');
  const [studentToAddId, setStudentToAddId] = useState('');

  // Modal Pengurus Kelas
  const [isOfficerModalOpen, setIsOfficerModalOpen] = useState(false);
  const [selectedRombelForOfficers, setSelectedRombelForOfficers] = useState(null);
  const [officersForm, setOfficersForm] = useState({
    ketua_kelas: '',
    wakil_ketua: '',
    sekretaris: '',
    bendahara: ''
  });

  useEffect(() => {
    fetchClasses();
    fetchTeachers();
    fetchStudents();
  }, []);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      if (!isSupabaseConfigured) {
        throw new Error('Supabase belum dikonfigurasi. Silakan lengkapi file .env');
      }

      const { data, error } = await supabase
        .from('classes')
        .select(`
          *,
          teachers:homeroom_teacher_id (
            full_name
          )
        `)
        .order('grade', { ascending: true })
        .order('name', { ascending: true });

      if (error) throw error;
      setClassesList(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      if (!isSupabaseConfigured) return;
      const { data, error } = await supabase
        .from('teachers')
        .select('id, full_name')
        .order('full_name', { ascending: true });
      if (error) throw error;
      setTeachers(data || []);
    } catch (err) {
      console.error('Failed to fetch teachers', err);
    }
  };

  const fetchStudents = async () => {
    try {
      if (!isSupabaseConfigured) return;
      const { data, error } = await supabase
        .from('students')
        .select('id, full_name, class_name')
        .order('full_name', { ascending: true });
      if (error) throw error;
      setStudents(data || []);
    } catch (err) {
      console.error('Failed to fetch students', err);
    }
  };

  const handleSaveClass = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      
      const classData = {
        name: newClass.name,
        grade: newClass.grade,
        homeroom_teacher_id: newClass.homeroom_teacher_id || null,
        description: newClass.jurusan || ''
      };

      let error;
      if (isEditing) {
        const { error: updateError } = await supabase
          .from('classes')
          .update(classData)
          .eq('id', editId);
        error = updateError;
      } else {
        const { error: insertError } = await supabase
          .from('classes')
          .insert([classData]);
        error = insertError;
      }

      if (error) throw error;
      
      setIsModalOpen(false);
      setNewClass({ name: '', grade: '', homeroom_teacher_id: '', jurusan: '' });
      setIsEditing(false);
      setEditId(null);
      fetchClasses();
      
    } catch (err) {
      alert(`Gagal menyimpan kelas: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveOfficers = async (e) => {
    e.preventDefault();
    if (!selectedRombelForOfficers) return;

    setIsSubmitting(true);
    try {
      const { error: updateError } = await supabase
        .from('classes')
        .update({
          ketua_kelas: officersForm.ketua_kelas,
          wakil_ketua: officersForm.wakil_ketua,
          sekretaris: officersForm.sekretaris,
          bendahara: officersForm.bendahara
        })
        .eq('id', selectedRombelForOfficers.id);

      if (updateError) throw updateError;
      
      await fetchClasses();
      setIsOfficerModalOpen(false);
    } catch (err) {
      alert("Gagal menyimpan pengurus kelas: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddStudentToClass = async (e) => {
    e.preventDefault();
    if (!studentToAddId || !selectedRombelName) return;

    setIsSubmitting(true);
    try {
      const { error: updateError } = await supabase
        .from('students')
        .update({ class_name: selectedRombelName })
        .eq('id', studentToAddId);

      if (updateError) throw updateError;
      
      await fetchStudents();
      setIsAddStudentModalOpen(false);
      setStudentToAddId('');
    } catch (err) {
      alert("Gagal menambahkan murid: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (kbm) => {
    setNewClass({
      name: kbm.name,
      grade: kbm.grade,
      homeroom_teacher_id: kbm.homeroom_teacher_id || '',
      jurusan: kbm.grade && kbm.grade.includes('SMK') ? kbm.description || '' : ''
    });
    setEditId(kbm.id);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleDeleteClass = async (id, name) => {
    if (!window.confirm(`Yakin ingin menghapus kelas ${name}?`)) return;
    try {
      const { error } = await supabase.from('classes').delete().eq('id', id);
      if (error) throw error;
      fetchClasses();
    } catch (err) {
      alert(`Gagal menghapus kelas: ${err.message}`);
    }
  };

  const handleDeleteStudent = async (id, name) => {
    if (!window.confirm(`Yakin ingin menghapus murid ${name} secara permanen?`)) return;
    try {
      const { error } = await supabase.from('students').delete().eq('id', id);
      if (error) throw error;
      setSelectedStudents(prev => prev.filter(sId => sId !== id));
      fetchStudents();
    } catch (err) {
      alert(`Gagal menghapus murid: ${err.message}`);
    }
  };

  const handleBulkDeleteStudents = async (studentIds) => {
    if (!window.confirm(`Yakin ingin menghapus ${studentIds.length} murid yang dipilih secara permanen?`)) return;
    try {
      const chunkSize = 50;
      for (let i = 0; i < studentIds.length; i += chunkSize) {
        const chunk = studentIds.slice(i, i + chunkSize);
        const { error } = await supabase.from('students').delete().in('id', chunk);
        if (error) throw error;
      }
      setSelectedStudents(prev => prev.filter(sId => !studentIds.includes(sId)));
      fetchStudents();
    } catch (err) {
      alert(`Gagal menghapus murid: ${err.message}`);
    }
  };

  const toggleStudentSelection = (id) => {
    setSelectedStudents(prev => 
      prev.includes(id) ? prev.filter(sId => sId !== id) : [...prev, id]
    );
  };

  const handleSelectAllInClass = (classStudentIds, isChecked) => {
    if (isChecked) {
      setSelectedStudents(prev => [...new Set([...prev, ...classStudentIds])]);
    } else {
      setSelectedStudents(prev => prev.filter(id => !classStudentIds.includes(id)));
    }
  };

  return (
    <SuiteLayout role="Admin / Tata Usaha" userName="Admin NearSchool">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', gap: '24px', marginBottom: '24px' }}>
        {[
          { title: 'Total Rombel', value: loading ? '-' : `${classesList.length} Kelas`, icon: <BookOpen size={24} color="#3b82f6" />, bg: '#eff6ff' },
          { title: 'Tahun Ajaran', value: '2025/2026', icon: <Calendar size={24} color="#10b981" />, bg: '#ecfdf5' },
          { title: 'Rata-rata Nilai', value: '82.5', icon: <BarChart2 size={24} color="#8b5cf6" />, bg: '#f5f3ff' }
        ].map((stat, i) => (
          <div key={i} className="stat-card" style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ background: stat.bg, padding: '16px', borderRadius: '12px' }}>{stat.icon}</div>
            <div>
              <h3 style={{ margin: '0 0 4px', fontSize: '0.9rem', color: '#64748b' }}>{stat.title}</h3>
              <p style={{ margin: 0, fontSize: '1.4rem', fontWeight: '700', color: '#1e293b' }}>{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-card" style={{ padding: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ margin: 0, color: '#1e293b' }}>Daftar Rombongan Belajar (Rombel)</h2>
          <button 
            onClick={() => {
              setIsEditing(false);
              setNewClass({ name: '', grade: '', homeroom_teacher_id: '', jurusan: '' });
              setIsModalOpen(true);
            }}
            style={{ 
              background: '#3b82f6', color: 'white', border: 'none', padding: '10px 16px', 
              borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '500'
            }}
          >
            <Plus size={18} /> Tambah Rombel
          </button>
        </div>
        
        {error && (
          <div style={{ padding: '16px', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '24px' }}>
            Error: {error}
          </div>
        )}

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
             <Loader2 size={32} color="#3b82f6" style={{ animation: 'spin 1s linear infinite' }} />
             <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
          </div>
        ) : classesList.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#64748b', border: '1px dashed #cbd5e1', borderRadius: '8px' }}>
            Belum ada data kelas / rombel di Supabase. Silakan tambah kelas.
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 280px), 1fr))', gap: '20px' }}>
            {classesList.map((kbm) => {
              const rombelName = kbm.name || (kbm.description ? `${kbm.grade} ${kbm.description}` : (kbm.grade || ''));
              const classStudents = students.filter(s => s.class_name === rombelName);
              const selectedInThisClass = classStudents.filter(s => selectedStudents.includes(s.id));
              
              return (
              <div key={kbm.id} style={{ border: '1px solid #e2e8f0', borderRadius: '12px', padding: '20px', position: 'relative' }}>
                <div style={{ position: 'absolute', top: '16px', right: '16px', display: 'flex', gap: '8px' }}>
                  <button onClick={() => handleEditClick(kbm)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: '4px' }} title="Edit Kelas">
                    <Edit size={16} />
                  </button>
                  <button onClick={() => handleDeleteClass(kbm.id, kbm.name)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: '4px' }} title="Hapus Kelas">
                    <Trash2 size={16} />
                  </button>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', paddingRight: '60px' }}>
                  <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#1e293b' }}>Kelas {rombelName}</h3>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <p style={{ margin: '0 0 4px', color: '#64748b', fontSize: '0.9rem' }}>
                    Wali Kelas: <strong>{kbm.teachers ? kbm.teachers.full_name : 'Belum Ditentukan'}</strong>
                  </p>
                  <button 
                    onClick={() => {
                      setSelectedRombelForOfficers(kbm);
                      setOfficersForm({
                        ketua_kelas: kbm.ketua_kelas || '',
                        wakil_ketua: kbm.wakil_ketua || '',
                        sekretaris: kbm.sekretaris || '',
                        bendahara: kbm.bendahara || ''
                      });
                      setIsOfficerModalOpen(true);
                    }}
                    style={{ background: '#fef3c7', color: '#d97706', border: 'none', padding: '6px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Crown size={14} /> Atur Pengurus
                  </button>
                </div>
                
                <div style={{ margin: '12px 0 16px', background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #f1f5f9' }}>
                  <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.8rem', color: '#475569' }}>
                    <div><span style={{color: '#94a3b8', display: 'block', fontSize: '0.7rem'}}>Ketua:</span> <strong>{kbm.ketua_kelas || '-'}</strong></div>
                    <div><span style={{color: '#94a3b8', display: 'block', fontSize: '0.7rem'}}>Wakil:</span> <strong>{kbm.wakil_ketua || '-'}</strong></div>
                    <div><span style={{color: '#94a3b8', display: 'block', fontSize: '0.7rem'}}>Sekretaris:</span> <strong>{kbm.sekretaris || '-'}</strong></div>
                    <div><span style={{color: '#94a3b8', display: 'block', fontSize: '0.7rem'}}>Bendahara:</span> <strong>{kbm.bendahara || '-'}</strong></div>
                  </div>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <h4 style={{ margin: '0 0 8px', fontSize: '0.9rem', color: '#475569', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {classStudents.length > 0 && (
                        <input 
                          type="checkbox" 
                          title="Pilih Semua di Kelas Ini"
                          checked={selectedInThisClass.length === classStudents.length}
                          onChange={(e) => handleSelectAllInClass(classStudents.map(s => s.id), e.target.checked)}
                        />
                      )}
                      <span>Daftar Murid <span style={{ background: '#e2e8f0', padding: '2px 8px', borderRadius: '12px', fontSize: '0.75rem', marginLeft: '4px' }}>{classStudents.length}</span></span>
                    </div>
                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                      {selectedInThisClass.length > 0 && (
                        <button 
                          onClick={() => handleBulkDeleteStudents(selectedInThisClass.map(s => s.id))} 
                          style={{ background: '#fee2e2', color: '#ef4444', border: 'none', padding: '4px 8px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '600', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                          title="Hapus Murid Terpilih"
                        >
                          <Trash2 size={12} /> Hapus ({selectedInThisClass.length})
                        </button>
                      )}
                      <button 
                        onClick={() => {
                          setSelectedRombelName(rombelName);
                          setIsAddStudentModalOpen(true);
                        }} 
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#3b82f6', display: 'flex', alignItems: 'center' }} 
                        title="Tambah Murid ke Kelas ini"
                      >
                        <UserPlus size={16} />
                      </button>
                    </div>
                  </h4>
                  {classStudents.length > 0 ? (
                    <ul style={{ margin: 0, padding: 0, listStyle: 'none', maxHeight: '150px', overflowY: 'auto', border: '1px solid #f1f5f9', borderRadius: '8px' }}>
                      {classStudents.map((murid, idx) => (
                        <li key={murid.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderBottom: idx === classStudents.length - 1 ? 'none' : '1px solid #f1f5f9', fontSize: '0.85rem', color: '#1e293b' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <input 
                              type="checkbox" 
                              checked={selectedStudents.includes(murid.id)}
                              onChange={() => toggleStudentSelection(murid.id)}
                            />
                            <span>{idx + 1}. {murid.full_name}</span>
                          </div>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <Link to={`/nearschool/data-murid/update/${murid.id}`} style={{ color: '#64748b', display: 'flex' }} title="Edit Murid">
                              <Edit size={14} />
                            </Link>
                            <button onClick={() => handleDeleteStudent(murid.id, murid.full_name)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: 0, display: 'flex' }} title="Hapus Murid">
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div style={{ padding: '12px', background: '#f8fafc', borderRadius: '8px', fontSize: '0.85rem', color: '#94a3b8', textAlign: 'center' }}>
                      Belum ada murid di kelas ini
                    </div>
                  )}
                </div>

                <button style={{ width: '100%', padding: '10px', background: 'transparent', border: '1px solid #3b82f6', color: '#3b82f6', borderRadius: '8px', cursor: 'pointer', fontWeight: '500', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
                  <Clock size={16} /> Lihat Jadwal
                </button>
              </div>
            )})}
          </div>
        )}
      </div>

      {/* Modal Tambah Rombel */}
      {isModalOpen && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="suite-modal-panel" style={{ background: 'white', padding: '32px', borderRadius: '16px', width: '100%', maxWidth: '400px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{isEditing ? 'Edit Rombel' : 'Tambah Rombel Baru'}</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={24} color="#64748b" />
              </button>
            </div>
            
            <form onSubmit={handleSaveClass}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Nama Rombel</label>
                <input 
                  type="text" 
                  required
                  placeholder="Contoh: XI IPA 1, X-A, dll"
                  value={newClass.name}
                  onChange={(e) => setNewClass({...newClass, name: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>
              
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Tingkat (Grade)</label>
                <select 
                  required
                  onInvalid={(e) => e.target.setCustomValidity('Tingkat kelas wajib dipilih!')}
                  onInput={(e) => e.target.setCustomValidity('')}
                  value={newClass.grade}
                  onChange={(e) => setNewClass({...newClass, grade: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                >
                  <option value="">Pilih Tingkat</option>
                  <optgroup label="SMP">
                    <option value="VII">VII (Kelas 7)</option>
                    <option value="VIII">VIII (Kelas 8)</option>
                    <option value="IX">IX (Kelas 9)</option>
                  </optgroup>
                  <optgroup label="SMA">
                    <option value="X">X (Kelas 10 SMA)</option>
                    <option value="XI">XI (Kelas 11 SMA)</option>
                    <option value="XII">XII (Kelas 12 SMA)</option>
                  </optgroup>
                  <optgroup label="SMK">
                    <option value="X-SMK">X (Kelas 10 SMK)</option>
                    <option value="XI-SMK">XI (Kelas 11 SMK)</option>
                    <option value="XII-SMK">XII (Kelas 12 SMK)</option>
                  </optgroup>
                </select>
              </div>

              {newClass.grade && (newClass.grade.includes('SMK') || ['XI', 'XII'].includes(newClass.grade)) && (
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Jurusan / Peminatan</label>
                  <select 
                    required
                    onInvalid={(e) => e.target.setCustomValidity('Jurusan/Peminatan wajib dipilih!')}
                    onInput={(e) => e.target.setCustomValidity('')}
                    value={newClass.jurusan}
                    onChange={(e) => setNewClass({...newClass, jurusan: e.target.value})}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  >
                    <option value="">Pilih Jurusan / Peminatan</option>
                    {newClass.grade.includes('SMK') ? (
                      <>
                        <option value="RPL">RPL (Rekayasa Perangkat Lunak)</option>
                        <option value="BR">BR (Bisnis Ritel)</option>
                        <option value="TKJ">TKJ (Teknik Komputer Jaringan)</option>
                        <option value="MP">MP (Manajemen Perkantoran)</option>
                      </>
                    ) : (
                      <>
                        <option value="IPA">IPA (Ilmu Pengetahuan Alam)</option>
                        <option value="IPS">IPS (Ilmu Pengetahuan Sosial)</option>
                        <option value="Bahasa">Bahasa</option>
                      </>
                    )}
                  </select>
                </div>
              )}

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Wali Kelas</label>
                <select 
                  required
                  onInvalid={(e) => e.target.setCustomValidity('Wali kelas wajib dipilih!')}
                  onInput={(e) => e.target.setCustomValidity('')}
                  value={newClass.homeroom_teacher_id}
                  onChange={(e) => setNewClass({...newClass, homeroom_teacher_id: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                >
                  <option value="">-- Belum Ditentukan --</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.full_name}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}>
                  Batal
                </button>
                <button type="submit" disabled={isSubmitting} style={{ flex: 1, padding: '12px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: isSubmitting ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', gap: '8px' }}>
                  {isSubmitting ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : 'Simpan Kelas'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tambah Murid ke Kelas */}
      {isAddStudentModalOpen && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div className="suite-modal-panel" style={{ background: 'white', padding: '24px', borderRadius: '12px', width: '90%', maxWidth: '400px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#1e293b' }}>Tambah Murid</h2>
              <button onClick={() => setIsAddStudentModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={24} color="#64748b" />
              </button>
            </div>
            
            <form onSubmit={handleAddStudentToClass}>
              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Pilih Murid untuk Kelas {selectedRombelName}</label>
                <select 
                  required
                  value={studentToAddId}
                  onChange={(e) => setStudentToAddId(e.target.value)}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: 'white' }}
                >
                  <option value="">-- Pilih Murid --</option>
                  {students.filter(s => s.class_name !== selectedRombelName).map(murid => (
                    <option key={murid.id} value={murid.id}>{murid.full_name}</option>
                  ))}
                </select>
              </div>
              
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setIsAddStudentModalOpen(false)} style={{ padding: '10px 16px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' }}>
                  Batal
                </button>
                <button type="submit" disabled={isSubmitting} style={{ padding: '10px 16px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: isSubmitting ? 'not-allowed' : 'pointer', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px', opacity: isSubmitting ? 0.7 : 1 }}>
                  {isSubmitting ? <Loader2 size={16} className="spin" /> : <Plus size={16} />}
                  Tambahkan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Atur Pengurus Kelas */}
      {isOfficerModalOpen && selectedRombelForOfficers && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <div className="suite-modal-panel" style={{ background: 'white', padding: '24px', borderRadius: '12px', width: '90%', maxWidth: '500px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ margin: 0, fontSize: '1.25rem', color: '#1e293b' }}>
                Atur Pengurus Kelas <span style={{ color: '#3b82f6' }}>{selectedRombelForOfficers.name || (selectedRombelForOfficers.description ? `${selectedRombelForOfficers.grade} ${selectedRombelForOfficers.description}` : selectedRombelForOfficers.grade)}</span>
              </h2>
              <button onClick={() => setIsOfficerModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={24} color="#64748b" />
              </button>
            </div>
            
            <form onSubmit={handleSaveOfficers}>
              <div className="responsive-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                {/* Ketua Kelas */}
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Ketua Kelas</label>
                  <select 
                    value={officersForm.ketua_kelas}
                    onChange={(e) => setOfficersForm({...officersForm, ketua_kelas: e.target.value})}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: 'white' }}
                  >
                    <option value="">-- Kosong --</option>
                    {students.filter(s => s.class_name === (selectedRombelForOfficers.name || (selectedRombelForOfficers.description ? `${selectedRombelForOfficers.grade} ${selectedRombelForOfficers.description}` : selectedRombelForOfficers.grade))).map(murid => (
                      <option key={murid.id} value={murid.full_name}>{murid.full_name}</option>
                    ))}
                  </select>
                </div>

                {/* Wakil Ketua Kelas */}
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Wakil Ketua</label>
                  <select 
                    value={officersForm.wakil_ketua}
                    onChange={(e) => setOfficersForm({...officersForm, wakil_ketua: e.target.value})}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: 'white' }}
                  >
                    <option value="">-- Kosong --</option>
                    {students.filter(s => s.class_name === (selectedRombelForOfficers.name || (selectedRombelForOfficers.description ? `${selectedRombelForOfficers.grade} ${selectedRombelForOfficers.description}` : selectedRombelForOfficers.grade))).map(murid => (
                      <option key={murid.id} value={murid.full_name}>{murid.full_name}</option>
                    ))}
                  </select>
                </div>

                {/* Sekretaris */}
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Sekretaris</label>
                  <select 
                    value={officersForm.sekretaris}
                    onChange={(e) => setOfficersForm({...officersForm, sekretaris: e.target.value})}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: 'white' }}
                  >
                    <option value="">-- Kosong --</option>
                    {students.filter(s => s.class_name === (selectedRombelForOfficers.name || (selectedRombelForOfficers.description ? `${selectedRombelForOfficers.grade} ${selectedRombelForOfficers.description}` : selectedRombelForOfficers.grade))).map(murid => (
                      <option key={murid.id} value={murid.full_name}>{murid.full_name}</option>
                    ))}
                  </select>
                </div>

                {/* Bendahara */}
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Bendahara</label>
                  <select 
                    value={officersForm.bendahara}
                    onChange={(e) => setOfficersForm({...officersForm, bendahara: e.target.value})}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: 'white' }}
                  >
                    <option value="">-- Kosong --</option>
                    {students.filter(s => s.class_name === (selectedRombelForOfficers.name || (selectedRombelForOfficers.description ? `${selectedRombelForOfficers.grade} ${selectedRombelForOfficers.description}` : selectedRombelForOfficers.grade))).map(murid => (
                      <option key={murid.id} value={murid.full_name}>{murid.full_name}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button type="button" onClick={() => setIsOfficerModalOpen(false)} style={{ padding: '10px 16px', background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' }}>
                  Batal
                </button>
                <button type="submit" disabled={isSubmitting} style={{ padding: '10px 16px', background: '#d97706', color: 'white', border: 'none', borderRadius: '8px', cursor: isSubmitting ? 'not-allowed' : 'pointer', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '8px', opacity: isSubmitting ? 0.7 : 1 }}>
                  {isSubmitting ? <Loader2 size={16} className="spin" /> : <Crown size={16} />}
                  Simpan Pengurus
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </SuiteLayout>
  );
}
