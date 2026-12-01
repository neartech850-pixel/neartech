import React, { useState, useEffect, useRef } from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { Users, Search, MoreVertical, Plus, Loader2, X, Edit2, Trash2, Upload, Download } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';
import ExcelJS from 'exceljs';
import { ErrorBoundary } from 'react-error-boundary';

function Fallback({ error }) {
  return (
    <div style={{ padding: '40px', color: '#ef4444', textAlign: 'center', fontFamily: 'sans-serif' }}>
      <h2 style={{ fontSize: '24px', marginBottom: '16px' }}>Terjadi Kesalahan (Halaman Kosong)</h2>
      <p style={{ marginBottom: '16px' }}>Mohon kirimkan pesan error di bawah ini kepada tim teknis:</p>
      <pre style={{ background: '#fee2e2', padding: '16px', borderRadius: '8px', overflowX: 'auto', textAlign: 'left', display: 'inline-block', maxWidth: '100%' }}>
        {error.message}
        <br />
        {error.stack}
      </pre>
    </div>
  );
}

function arrayBufferToBase64(buffer) {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

function DataGuruContent() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTeachers, setSelectedTeachers] = useState([]);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingTeacherId, setEditingTeacherId] = useState(null);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [newTeacher, setNewTeacher] = useState({
    full_name: '',
    nip: '',
    specialization: '',
    unique_code: '',
    password: ''
  });
  
  // Bulk Edit State
  const [isBulkEditOpen, setIsBulkEditOpen] = useState(false);
  const [bulkEditData, setBulkEditData] = useState({
    specialization: '',
    password: '',
    status: '',
    photo_url: ''
  });

  const fileInputRef = useRef(null);
  const [isImporting, setIsImporting] = useState(false);

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      if (!isSupabaseConfigured) {
        throw new Error('Supabase belum dikonfigurasi. Silakan lengkapi file .env');
      }

      const { data, error } = await supabase
        .from('teachers')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTeachers(data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleImportExcel = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsImporting(true);
    try {
      const data = await file.arrayBuffer();
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.load(data);
      const worksheet = workbook.worksheets[0];

      if (!worksheet) {
        throw new Error('File Excel kosong');
      }

      // Map images by row index
      const imageMap = {};
      const images = worksheet.getImages();
      for (const image of images) {
        const imgData = workbook.model.media.find(m => m.index === image.imageId);
        if (imgData && imgData.buffer) {
          const rowIdx = image.range.tl.nativeRow; // 0-indexed row
          const base64 = `data:image/${imgData.extension};base64,${arrayBufferToBase64(imgData.buffer)}`;
          imageMap[rowIdx] = base64;
        }
      }

      const rowsData = [];
      // Read headers to map correctly
      let headers = [];
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) {
          row.eachCell((cell, colNumber) => {
            headers[colNumber] = cell.value ? String(cell.value).trim().toUpperCase() : '';
          });
          return; // Skip header row
        }

        const rowObj = {};
        row.eachCell((cell, colNumber) => {
          rowObj[headers[colNumber]] = cell.value;
        });

        const rowIdx = rowNumber - 1; // Native row is 0-indexed
        // Gunakan Base64 dari gambar jika ada, jika tidak, cek dari kolom teks (URL Foto)
        const photoUrl = imageMap[rowIdx] || (rowObj['URL FOTO'] || rowObj['URL FOTO'] ? String(rowObj['URL FOTO'] || rowObj['URL FOTO']) : null);

        rowsData.push({
          full_name: String(rowObj['NAMA LENGKAP'] || rowObj['NAMA'] || ''),
          nip: rowObj['NIP'] || rowObj['NIP / NUPTK'] ? String(rowObj['NIP'] || rowObj['NIP / NUPTK']) : null,
          specialization: rowObj['MATA PELAJARAN'] ? String(rowObj['MATA PELAJARAN']) : null,
          unique_code: String(rowObj['KODE UNIK'] || rowObj['KODE LOGIN'] || ''),
          password: String(rowObj['PASSWORD'] || '123456'),
          photo_url: photoUrl,
          status: 'active'
        });
      });

      const insertData = rowsData.filter(row => row.full_name && row.unique_code);

      if (insertData.length === 0) {
        throw new Error('Format kolom tidak sesuai. Pastikan ada kolom "Nama Lengkap" dan "Kode Login".');
      }

      const { error } = await supabase.from('teachers').insert(insertData);
      if (error) throw error;

      alert(`Berhasil mengimpor ${insertData.length} data guru`);
      fetchTeachers();
    } catch (err) {
      alert(`Gagal mengimpor Excel: ${err.message}`);
    } finally {
      setIsImporting(false);
      e.target.value = null;
    }
  };

  const handleDownloadTemplate = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Template_Guru');
    
    worksheet.columns = [
      { header: 'Nama Lengkap', key: 'full_name', width: 25 },
      { header: 'Kode Login', key: 'unique_code', width: 15 },
      { header: 'NIP', key: 'nip', width: 20 },
      { header: 'Mata Pelajaran', key: 'specialization', width: 20 },
      { header: 'Password', key: 'password', width: 15 }
    ];

    worksheet.addRow({
      full_name: 'Contoh Guru',
      unique_code: 'G-001',
      nip: '198001012005011003',
      specialization: 'Matematika',
      password: 'password123'
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Template_Data_Guru.xlsx';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddTeacher = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const insertData = {
        full_name: newTeacher.full_name,
        nip: newTeacher.nip || null,
        specialization: newTeacher.specialization || null,
        unique_code: newTeacher.unique_code,
        password: newTeacher.password,
        status: 'active'
      };

      if (editingTeacherId) {
        const { error } = await supabase.from('teachers').update(insertData).eq('id', editingTeacherId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('teachers').insert([insertData]);
        if (error) throw error;
      }

      setIsModalOpen(false);
      setEditingTeacherId(null);
      setNewTeacher({ full_name: '', nip: '', specialization: '', unique_code: '', password: '' });
      fetchTeachers();
    } catch (err) {
      alert(`Gagal menyimpan guru: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (teacher) => {
    setEditingTeacherId(teacher.id);
    setNewTeacher({
      full_name: teacher.full_name,
      nip: teacher.nip || '',
      specialization: teacher.specialization || '',
      unique_code: teacher.unique_code || '',
      password: teacher.password || ''
    });
    setIsModalOpen(true);
    setActiveDropdown(null);
  };

  const handleDeleteTeacher = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus data guru ini?')) {
      try {
        const { error } = await supabase.from('teachers').delete().eq('id', id);
        if (error) throw error;
        setSelectedTeachers(selectedTeachers.filter(tId => tId !== id));
        fetchTeachers();
      } catch (err) {
        alert(`Gagal menghapus: ${err.message}`);
      }
    }
    setActiveDropdown(null);
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedTeachers(teachers.map(t => t.id));
    } else {
      setSelectedTeachers([]);
    }
  };

  const handleSelectTeacher = (id) => {
    if (selectedTeachers.includes(id)) {
      setSelectedTeachers(selectedTeachers.filter(tId => tId !== id));
    } else {
      setSelectedTeachers([...selectedTeachers, id]);
    }
  };

  const handleBulkDelete = async () => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus ${selectedTeachers.length} guru terpilih?`)) {
      try {
        const { error } = await supabase.from('teachers').delete().in('id', selectedTeachers);
        if (error) throw error;
        setSelectedTeachers([]);
        fetchTeachers();
      } catch (err) {
        alert(`Gagal menghapus: ${err.message}`);
      }
    }
  };

  const handleBulkEditSubmit = async (e) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const updateData = {};
      if (bulkEditData.specialization) updateData.specialization = bulkEditData.specialization;
      if (bulkEditData.password) updateData.password = bulkEditData.password;
      if (bulkEditData.status) updateData.status = bulkEditData.status;
      if (bulkEditData.photo_url) updateData.photo_url = bulkEditData.photo_url;

      if (Object.keys(updateData).length === 0) {
        alert('Tidak ada data yang diisi untuk diubah.');
        return;
      }

      const { error } = await supabase.from('teachers').update(updateData).in('id', selectedTeachers);
      if (error) throw error;

      setIsBulkEditOpen(false);
      setSelectedTeachers([]);
      setBulkEditData({ specialization: '', password: '', status: '', photo_url: '' });
      fetchTeachers();
      alert(`Berhasil memperbarui ${selectedTeachers.length} guru.`);
    } catch (err) {
      alert(`Gagal memperbarui: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBulkPhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBulkEditData({ ...bulkEditData, photo_url: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <SuiteLayout role="Kepala Sekolah" userName="Bpk. Budi Santoso">
      <div className="dashboard-card" style={{ padding: '32px' }}>
        <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Data Guru & Staf</h2>
            <p style={{ margin: 0, color: '#64748b' }}>Kelola daftar pegawai dan absensi harian (Terhubung ke Supabase).</p>
          </div>
          <div className="page-header-actions" style={{ display: 'flex', gap: '12px' }}>
            <input 
              type="file" 
              accept=".xlsx, .xls, .csv" 
              style={{ display: 'none' }} 
              ref={fileInputRef}
              onChange={handleImportExcel}
            />
            <button 
              onClick={handleDownloadTemplate}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: 'white', color: '#64748b', border: '1px solid #cbd5e1', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}
              title="Download Format Excel"
            >
              <Download size={18} /> Template
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={isImporting}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: 'white', color: '#10b981', border: '1px solid #10b981', borderRadius: '8px', fontWeight: '500', cursor: isImporting ? 'not-allowed' : 'pointer' }}
            >
              {isImporting ? <Loader2 size={18} className="spin" /> : <Upload size={18} />} 
              {isImporting ? 'Mengimpor...' : 'Import Excel'}
            </button>
            <button 
              onClick={() => {
                setEditingTeacherId(null);
                setNewTeacher({ full_name: '', nip: '', specialization: '', unique_code: '', password: '' });
                setIsModalOpen(true);
              }}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}
            >
              <Plus size={18} /> Tambah Guru
            </button>
          </div>
        </div>

        <div className="search-filter-row" style={{ display: 'flex', marginBottom: '20px', gap: '12px', alignItems: 'center' }}>
          <div className="search-input-container" style={{ display: 'flex', flex: 1, background: '#f8fafc', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', alignItems: 'center', gap: '12px' }}>
            <Search size={20} color="#94a3b8" />
            <input type="text" placeholder="Cari nama guru atau mata pelajaran..." style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.95rem' }} />
          </div>
          {selectedTeachers.length > 0 && (
            <div className="bulk-actions" style={{ display: 'flex', gap: '8px' }}>
              <button 
                onClick={() => setIsBulkEditOpen(true)}
                style={{ padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Edit2 size={18} /> Edit Terpilih ({selectedTeachers.length})
              </button>
              <button 
                onClick={handleBulkDelete}
                style={{ padding: '10px 20px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Trash2 size={18} /> Hapus Terpilih ({selectedTeachers.length})
              </button>
            </div>
          )}
        </div>

        {error && (
          <div style={{ padding: '16px', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '24px' }}>
            Error: {error}
          </div>
        )}

        <div style={{ overflowX: 'auto', paddingBottom: '120px' }}>
          <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
          <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                <th style={{ padding: '16px', width: '40px' }}>
                  <input 
                    type="checkbox" 
                    onChange={handleSelectAll} 
                    checked={teachers.length > 0 && selectedTeachers.length === teachers.length} 
                  />
                </th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Profil</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Kode Login</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>NIP / NUPTK</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Mata Pelajaran</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Status Sistem</th>
                <th style={{ padding: '16px', fontWeight: '600', textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px' }}>
                    <Loader2 size={32} color="#3b82f6" className="spin" style={{ animation: 'spin 1s linear infinite' }} />
                    <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
                  </td>
                </tr>
              ) : teachers.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    Belum ada data guru.
                  </td>
                </tr>
              ) : (
                teachers.map((teacher) => (
                  <tr key={teacher.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '16px' }}>
                      <input 
                        type="checkbox" 
                        checked={selectedTeachers.includes(teacher.id)}
                        onChange={() => handleSelectTeacher(teacher.id)}
                      />
                    </td>
                    <td style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <img 
                        src={teacher.photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(teacher.full_name)}&background=random`} 
                        alt={teacher.full_name} 
                        style={{ width: '40px', height: '40px', borderRadius: '50%' }} 
                      />
                      <span style={{ fontWeight: '500', color: '#1e293b' }}>{teacher.full_name}</span>
                    </td>
                    <td style={{ padding: '16px', color: '#1e293b', fontWeight: '500' }}>
                      {teacher.unique_code || '-'}
                    </td>
                    <td style={{ padding: '16px', color: '#475569' }}>
                      {teacher.nip || teacher.nuptk || '-'}
                    </td>
                    <td style={{ padding: '16px', color: '#475569' }}>
                      {teacher.specialization || '-'}
                    </td>
                    <td style={{ padding: '16px' }}>
                      <span style={{ 
                        padding: '4px 12px', 
                        borderRadius: '20px', 
                        fontSize: '0.8rem', 
                        fontWeight: '600',
                        background: teacher.status === 'active' ? '#dcfce7' : '#fee2e2',
                        color: teacher.status === 'active' ? '#16a34a' : '#ef4444'
                      }}>
                        {teacher.status === 'active' ? 'Aktif' : teacher.status}
                      </span>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right', position: 'relative' }}>
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setActiveDropdown(activeDropdown === teacher.id ? null : teacher.id);
                        }}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
                      >
                        <MoreVertical size={20} />
                      </button>
                      
                      {activeDropdown === teacher.id && (
                        <div style={{ position: 'absolute', right: '40px', top: '10px', background: 'white', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)', zIndex: 50, minWidth: '160px', padding: '6px' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 8px 8px 8px', borderBottom: '1px solid #f1f5f9', marginBottom: '4px' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Opsi</span>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveDropdown(null);
                              }} 
                              style={{ background: '#f1f5f9', border: 'none', cursor: 'pointer', color: '#64748b', padding: '4px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                              onMouseOver={(e) => { e.currentTarget.style.background = '#e2e8f0'; e.currentTarget.style.color = '#0f172a'; }}
                              onMouseOut={(e) => { e.currentTarget.style.background = '#f1f5f9'; e.currentTarget.style.color = '#64748b'; }}
                              title="Tutup"
                            >
                              <X size={14} />
                            </button>
                          </div>
                          <button 
                            onClick={() => handleEditClick(teacher)}
                            style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '10px 12px', background: 'transparent', border: 'none', cursor: 'pointer', color: '#334155', textAlign: 'left', borderRadius: '6px', fontSize: '0.9rem', fontWeight: '500' }}
                            onMouseOver={(e) => e.currentTarget.style.background = '#f8fafc'}
                            onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                          >
                            <Edit2 size={16} color="#3b82f6" /> Edit
                          </button>
                          <button 
                            onClick={() => handleDeleteTeacher(teacher.id)}
                            style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '10px 12px', background: 'transparent', border: 'none', cursor: 'pointer', color: '#ef4444', textAlign: 'left', borderRadius: '6px', fontSize: '0.9rem', fontWeight: '500', marginTop: '2px' }}
                            onMouseOver={(e) => e.currentTarget.style.background = '#fef2f2'}
                            onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                          >
                            <Trash2 size={16} /> Hapus
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          </div>
        </div>
      </div>

      {/* Modal Edit Massal */}
      {isBulkEditOpen && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="suite-modal-panel" style={{ background: 'white', padding: '32px', borderRadius: '16px', width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Edit Massal Guru</h3>
                <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#64748b' }}>Mengubah {selectedTeachers.length} data guru sekaligus.</p>
              </div>
              <button onClick={() => setIsBulkEditOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={24} color="#64748b" />
              </button>
            </div>
            
            <form onSubmit={handleBulkEditSubmit}>
              <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.85rem', color: '#475569', border: '1px solid #e2e8f0' }}>
                <strong>Petunjuk:</strong> Kosongkan kolom yang tidak ingin diubah. Hanya kolom yang diisi yang akan diterapkan ke {selectedTeachers.length} guru terpilih.
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Ubah Mata Pelajaran</label>
                <input 
                  type="text" 
                  value={bulkEditData.specialization}
                  onChange={(e) => setBulkEditData({...bulkEditData, specialization: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  placeholder="Biarkan kosong jika tidak diubah"
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Ubah Status</label>
                <select 
                  value={bulkEditData.status}
                  onChange={(e) => setBulkEditData({...bulkEditData, status: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                >
                  <option value="">Biarkan kosong jika tidak diubah</option>
                  <option value="active">Aktif</option>
                  <option value="inactive">Nonaktif / Keluar</option>
                </select>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Ubah Password Massal</label>
                <input 
                  type="password"
                  autoComplete="new-password"
                  value={bulkEditData.password}
                  onChange={(e) => setBulkEditData({...bulkEditData, password: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  placeholder="Biarkan kosong jika tidak diubah"
                />
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Ubah Foto Profil Massal</label>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  {bulkEditData.photo_url && (
                    <img src={bulkEditData.photo_url} alt="Preview" style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover' }} />
                  )}
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handleBulkPhotoUpload}
                    style={{ flex: 1, padding: '8px', fontSize: '0.85rem' }}
                  />
                </div>
                <div style={{ marginTop: '8px', fontSize: '0.8rem', color: '#94a3b8' }}>
                  Atau masukkan URL Foto:
                  <input 
                    type="url" 
                    value={bulkEditData.photo_url && bulkEditData.photo_url.startsWith('http') ? bulkEditData.photo_url : ''}
                    onChange={(e) => setBulkEditData({...bulkEditData, photo_url: e.target.value})}
                    style={{ width: '100%', padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', marginTop: '4px' }}
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
                <button type="button" onClick={() => setIsBulkEditOpen(false)} style={{ padding: '10px 20px', background: 'white', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer' }}>Batal</button>
                <button type="submit" disabled={isSubmitting} style={{ padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: isSubmitting ? 'not-allowed' : 'pointer', fontWeight: '500' }}>
                  {isSubmitting ? 'Menyimpan...' : 'Terapkan ke ' + selectedTeachers.length + ' Guru'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tambah Guru */}
      {isModalOpen && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="suite-modal-panel" style={{ background: 'white', padding: '32px', borderRadius: '16px', width: '100%', maxWidth: '400px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{editingTeacherId ? 'Edit Data Guru' : 'Tambah Guru Baru'}</h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={24} color="#64748b" />
              </button>
            </div>
            
            <form onSubmit={handleAddTeacher}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Nama Lengkap</label>
                <input 
                  type="text" 
                  required
                  onInvalid={(e) => e.target.setCustomValidity('Nama guru wajib diisi!')}
                  onInput={(e) => e.target.setCustomValidity('')}
                  value={newTeacher.full_name}
                  onChange={(e) => setNewTeacher({...newTeacher, full_name: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  placeholder="Nama beserta gelar"
                />
              </div>
              
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>NIP / NUPTK (Opsional)</label>
                <input 
                  type="text" 
                  value={newTeacher.nip}
                  onChange={(e) => setNewTeacher({...newTeacher, nip: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  placeholder="Nomor identitas pegawai"
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Mata Pelajaran (Opsional)</label>
                <input 
                  type="text" 
                  value={newTeacher.specialization}
                  onChange={(e) => setNewTeacher({...newTeacher, specialization: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  placeholder="Misal: Matematika, B. Inggris"
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Kode Unik Login</label>
                <input 
                  type="text" 
                  required
                  value={newTeacher.unique_code}
                  onChange={(e) => setNewTeacher({...newTeacher, unique_code: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  placeholder="Misal: GRU001"
                />
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Password</label>
                <input 
                  type="password"
                  autoComplete="new-password"
                  required
                  value={newTeacher.password}
                  onChange={(e) => setNewTeacher({...newTeacher, password: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                  placeholder="Buat password login"
                />
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer' }}>
                  Batal
                </button>
                <button type="submit" disabled={isSubmitting} style={{ flex: 1, padding: '12px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: isSubmitting ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'center', gap: '8px' }}>
                  {isSubmitting ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : (editingTeacherId ? 'Simpan Perubahan' : 'Simpan Guru')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </SuiteLayout>
  );
}

export default function DataGuru() {
  return (
    <ErrorBoundary FallbackComponent={Fallback}>
      <DataGuruContent />
    </ErrorBoundary>
  );
}
