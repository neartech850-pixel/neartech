import React, { useState, useEffect, useRef } from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Trash2, Search, Loader2, Upload, Download, X } from 'lucide-react';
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

function DataMuridReadContent() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [isImporting, setIsImporting] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState([]);
  
  // Bulk Edit State
  const [isBulkEditOpen, setIsBulkEditOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bulkEditData, setBulkEditData] = useState({
    class_name: '',
    password: '',
    status: '',
    photo_url: ''
  });
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchStudents();
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.from('classes').select('name').order('name');
        if (!error && data) {
          setClasses(data);
        }
      }
    } catch (err) {
      console.error('Gagal memuat kelas:', err);
    }
  };

  const fetchStudents = async () => {
    try {
      setLoading(true);
      if (!isSupabaseConfigured) {
        throw new Error('Supabase belum dikonfigurasi. Silakan lengkapi file .env');
      }

      const { data, error } = await supabase
        .from('students')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setStudents(data || []);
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
      let headers = [];
      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) {
          row.eachCell((cell, colNumber) => {
            headers[colNumber] = cell.value ? String(cell.value).trim().toUpperCase() : '';
          });
          return;
        }

        const rowObj = {};
        row.eachCell((cell, colNumber) => {
          rowObj[headers[colNumber]] = cell.value;
        });

        const rowIdx = rowNumber - 1;
        const photoUrl = imageMap[rowIdx] || (rowObj['URL FOTO'] || rowObj['URL FOTO'] ? String(rowObj['URL FOTO'] || rowObj['URL FOTO']) : null);

        rowsData.push({
          nis: String(rowObj['NIS'] || ''),
          nisn: rowObj['NISN'] ? String(rowObj['NISN']) : '',
          full_name: String(rowObj['NAMA LENGKAP'] || rowObj['NAMA'] || ''),
          class_name: String(rowObj['KELAS'] || ''),
          password: String(rowObj['PASSWORD'] || '123456'),
          photo_url: photoUrl,
          status: String(rowObj['STATUS'] || 'Aktif')
        });
      });

      const insertData = rowsData.filter(row => row.full_name && row.nis);

      if (insertData.length === 0) {
        throw new Error('Format kolom Excel tidak sesuai atau data kosong. Pastikan ada kolom "NIS" dan "Nama Lengkap".');
      }

      const { error } = await supabase.from('students').insert(insertData);
      if (error) throw error;

      alert(`Berhasil mengimpor ${insertData.length} data murid`);
      fetchStudents();
    } catch (err) {
      alert(`Gagal mengimpor Excel: ${err.message}`);
    } finally {
      setIsImporting(false);
      e.target.value = null; // Reset input
    }
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedStudents(students.map(s => s.id));
    } else {
      setSelectedStudents([]);
    }
  };

  const handleSelectStudent = (id) => {
    if (selectedStudents.includes(id)) {
      setSelectedStudents(selectedStudents.filter(sId => sId !== id));
    } else {
      setSelectedStudents([...selectedStudents, id]);
    }
  };

  const handleBulkDelete = async () => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus ${selectedStudents.length} murid terpilih?`)) {
      try {
        const chunkSize = 50;
        for (let i = 0; i < selectedStudents.length; i += chunkSize) {
          const chunk = selectedStudents.slice(i, i + chunkSize);
          const { error } = await supabase.from('students').delete().in('id', chunk);
          if (error) throw error;
        }
        setSelectedStudents([]);
        fetchStudents();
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
      if (bulkEditData.class_name) updateData.class_name = bulkEditData.class_name;
      if (bulkEditData.password) updateData.password = bulkEditData.password;
      if (bulkEditData.status) updateData.status = bulkEditData.status;
      if (bulkEditData.photo_url) updateData.photo_url = bulkEditData.photo_url;

      if (Object.keys(updateData).length === 0) {
        alert('Tidak ada data yang diisi untuk diubah.');
        return;
      }

      const chunkSize = 50;
      for (let i = 0; i < selectedStudents.length; i += chunkSize) {
        const chunk = selectedStudents.slice(i, i + chunkSize);
        const { error } = await supabase.from('students').update(updateData).in('id', chunk);
        if (error) throw error;
      }

      setIsBulkEditOpen(false);
      setSelectedStudents([]);
      setBulkEditData({ class_name: '', password: '', status: '', photo_url: '' });
      fetchStudents();
      alert(`Berhasil memperbarui ${selectedStudents.length} murid.`);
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

  const handleDelete = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus murid ini?')) {
      try {
        const { error } = await supabase.from('students').delete().eq('id', id);
        if (error) throw error;
        setSelectedStudents(selectedStudents.filter(sId => sId !== id));
        fetchStudents();
      } catch (err) {
        alert(`Gagal menghapus: ${err.message}`);
      }
    }
  };

  const handleDownloadTemplate = async () => {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Template_Murid');
    
    worksheet.columns = [
      { header: 'NIS', key: 'nis', width: 15 },
      { header: 'Nama Lengkap', key: 'full_name', width: 25 },
      { header: 'NISN', key: 'nisn', width: 15 },
      { header: 'Kelas', key: 'class_name', width: 15 },
      { header: 'Password', key: 'password', width: 15 },
      { header: 'Status', key: 'status', width: 15 }
    ];

    worksheet.addRow({
      nis: '2023001',
      full_name: 'Contoh Murid',
      nisn: '0012345678',
      class_name: 'X-SMK RPL',
      password: 'password123',
      status: 'Aktif'
    });

    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Template_Data_Murid.xlsx';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <SuiteLayout role="Tata Usaha" userName="Pak Rudi">
      <div className="dashboard-card" style={{ padding: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Data Murid</h2>
            <p style={{ margin: 0, color: '#64748b' }}>Kelola data induk murid di sekolah Anda (Terhubung ke Supabase).</p>
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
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
            <Link to="/nearschool/data-murid/create" style={{ textDecoration: 'none' }}>
              <button style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '500' }}>
                <Plus size={18} /> Tambah Murid
              </button>
            </Link>
          </div>
        </div>

        <div style={{ display: 'flex', marginBottom: '20px', gap: '12px', alignItems: 'center' }}>
          <div style={{ display: 'flex', flex: 1, background: '#f8fafc', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0', alignItems: 'center', gap: '12px' }}>
            <Search size={20} color="#94a3b8" />
            <input 
              type="text" 
              placeholder="Cari nama atau NIS murid..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ border: 'none', background: 'transparent', outline: 'none', width: '100%', fontSize: '0.95rem' }} 
            />
          </div>
          {selectedStudents.length > 0 && (
            <div style={{ display: 'flex', gap: '8px' }}>
              <button 
                onClick={() => setIsBulkEditOpen(true)}
                style={{ padding: '10px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Edit2 size={18} /> Edit Terpilih ({selectedStudents.length})
              </button>
              <button 
                onClick={handleBulkDelete}
                style={{ padding: '10px 20px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Trash2 size={18} /> Hapus Terpilih ({selectedStudents.length})
              </button>
            </div>
          )}
        </div>

        {error && (
          <div style={{ padding: '16px', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', marginBottom: '24px' }}>
            Error: {error}
          </div>
        )}

        <div style={{ overflowX: 'auto' }}>
          <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
          <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', color: '#64748b' }}>
                <th style={{ padding: '16px', width: '40px' }}>
                  <input 
                    type="checkbox" 
                    onChange={handleSelectAll} 
                    checked={students.length > 0 && selectedStudents.length === students.length} 
                  />
                </th>
                <th style={{ padding: '16px', fontWeight: '600' }}>NIS</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Nama Lengkap</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Kelas</th>
                <th style={{ padding: '16px', fontWeight: '600' }}>Status</th>
                <th style={{ padding: '16px', fontWeight: '600', textAlign: 'right' }}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>
                    <Loader2 size={32} color="#3b82f6" className="spin" style={{ animation: 'spin 1s linear infinite' }} />
                    <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
                    Belum ada data murid.
                  </td>
                </tr>
              ) : (
                students.filter(student => 
                  (student.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                  (student.nis || '').toLowerCase().includes(searchTerm.toLowerCase())
                ).map((student) => (
                  <tr key={student.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '16px' }}>
                      <input 
                        type="checkbox" 
                        checked={selectedStudents.includes(student.id)}
                        onChange={() => handleSelectStudent(student.id)}
                      />
                    </td>
                    <td style={{ padding: '16px', color: '#1e293b', fontWeight: '500' }}>{student.nis}</td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <img 
                          src={student.photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(student.full_name || 'Murid')}&background=random`} 
                          alt={student.full_name} 
                          style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '1px solid #e2e8f0' }}
                        />
                        <span style={{ color: '#1e293b' }}>{student.full_name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '16px', color: '#475569' }}>{student.class_name}</td>
                    <td style={{ padding: '16px' }}>
                      <span style={{ 
                        padding: '4px 12px', 
                        borderRadius: '20px', 
                        fontSize: '0.8rem', 
                        fontWeight: '600',
                        background: student.status === 'Aktif' ? '#dcfce7' : '#fee2e2',
                        color: student.status === 'Aktif' ? '#16a34a' : '#ef4444'
                      }}>
                        {student.status}
                      </span>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <Link to={`/nearschool/data-murid/update/${student.id}`} style={{ color: '#64748b', padding: '8px', borderRadius: '4px' }}>
                          <Edit2 size={18} />
                        </Link>
                        <button 
                          onClick={() => handleDelete(student.id)}
                          style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '8px', borderRadius: '4px' }}
                          title="Hapus"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          </div>
        </div>
      </div>

      {/* Modal Edit Massal Murid */}
      {isBulkEditOpen && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div className="suite-modal-panel" style={{ background: 'white', padding: '32px', borderRadius: '16px', width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Edit Massal Murid</h3>
                <p style={{ margin: '4px 0 0', fontSize: '0.85rem', color: '#64748b' }}>Mengubah {selectedStudents.length} data murid sekaligus.</p>
              </div>
              <button onClick={() => setIsBulkEditOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={24} color="#64748b" />
              </button>
            </div>
            
            <form onSubmit={handleBulkEditSubmit}>
              <div style={{ background: '#f8fafc', padding: '16px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.85rem', color: '#475569', border: '1px solid #e2e8f0' }}>
                <strong>Petunjuk:</strong> Kosongkan kolom yang tidak ingin diubah. Hanya kolom yang diisi yang akan diterapkan ke {selectedStudents.length} murid terpilih.
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Pindahkan ke Kelas Baru</label>
                <select 
                  value={bulkEditData.class_name}
                  onChange={(e) => setBulkEditData({...bulkEditData, class_name: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: 'white' }}
                >
                  <option value="">Biarkan kosong jika tidak diubah</option>
                  {classes.map((cls, idx) => (
                    <option key={idx} value={cls.name}>{cls.name}</option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Ubah Status</label>
                <select 
                  value={bulkEditData.status}
                  onChange={(e) => setBulkEditData({...bulkEditData, status: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                >
                  <option value="">Biarkan kosong jika tidak diubah</option>
                  <option value="Aktif">Aktif</option>
                  <option value="Lulus">Lulus</option>
                  <option value="Pindah">Pindah</option>
                  <option value="Keluar">Keluar</option>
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
                  {isSubmitting ? 'Menyimpan...' : 'Terapkan ke ' + selectedStudents.length + ' Murid'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </SuiteLayout>
  );
}

export default function DataMuridRead() {
  return (
    <ErrorBoundary FallbackComponent={Fallback}>
      <DataMuridReadContent />
    </ErrorBoundary>
  );
}
