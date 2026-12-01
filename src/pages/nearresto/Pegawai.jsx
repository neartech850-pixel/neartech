import React, { useState, useEffect } from 'react';
import NearRestoLayout from '../../components/layout/NearRestoLayout';
import { UserCog, Plus, Edit, Trash2, Mail, Info } from 'lucide-react';

const DEFAULT_EMPLOYEES = [
  { id: 1, name: 'Budi Santoso', role: 'Manajer Utama', email: 'admin@nearresto.com', status: 'Aktif' },
  { id: 2, name: 'Siti Aminah', role: 'Kasir', email: 'kasir@nearresto.com', status: 'Aktif' },
  { id: 3, name: 'Chef Juna', role: 'Koki', email: 'koki@nearresto.com', status: 'Aktif' },
  { id: 4, name: 'Agus Pelayan', role: 'Pelayan', email: 'pelayan@nearresto.com', status: 'Aktif' },
];

export default function NearRestoPegawai() {
  const [role, setRole] = useState('Admin');
  const [userName, setUserName] = useState('');
  const [employees, setEmployees] = useState([]);
  
  // States for modal
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', role: 'Pelayan', email: '', status: 'Aktif' });

  useEffect(() => {
    const r = localStorage.getItem('nearresto_role') || 'Admin';
    const n = localStorage.getItem('nearresto_name') || r;
    setRole(r);
    setUserName(n);
    
    // Load mock employees
    const saved = localStorage.getItem('nr_mock_employees');
    if (saved) {
      setEmployees(JSON.parse(saved));
    } else {
      setEmployees(DEFAULT_EMPLOYEES);
      localStorage.setItem('nr_mock_employees', JSON.stringify(DEFAULT_EMPLOYEES));
    }
  }, []);

  const saveEmployees = (newEmployees) => {
    setEmployees(newEmployees);
    localStorage.setItem('nr_mock_employees', JSON.stringify(newEmployees));
  };

  const handleAdd = () => {
    setEditingId(null);
    setFormData({ name: '', role: 'Pelayan', email: '', status: 'Aktif' });
    setShowModal(true);
  };

  const handleEdit = (employee) => {
    setEditingId(employee.id);
    setFormData({ ...employee });
    setShowModal(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Hapus akun pegawai ini? Mereka tidak akan bisa login lagi.")) {
      const updated = employees.filter(e => e.id !== id);
      saveEmployees(updated);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;
    
    // Validasi email strict nearresto
    if (!formData.email.endsWith('@nearresto.com')) {
      alert("Email pegawai harus menggunakan domain @nearresto.com");
      return;
    }

    if (editingId) {
      const updated = employees.map(e => e.id === editingId ? { ...formData, id: editingId } : e);
      saveEmployees(updated);
    } else {
      const newEmployee = {
        ...formData,
        id: Date.now()
      };
      saveEmployees([...employees, newEmployee]);
    }
    setShowModal(false);
  };

  if (role !== 'Admin') {
    return (
      <NearRestoLayout role={role} userName={userName}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', color: '#64748b' }}>
          <UserCog size={64} style={{ marginBottom: '24px', opacity: 0.3 }} />
          <h2 style={{ color: '#1e293b' }}>Akses Ditolak</h2>
          <p>Hanya Admin / Manajer Utama yang dapat mengakses halaman manajemen kepegawaian.</p>
        </div>
      </NearRestoLayout>
    );
  }

  return (
    <NearRestoLayout role={role} userName={userName}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Manajemen Pegawai</h2>
          <p style={{ margin: 0, color: '#64748b' }}>Kelola hak akses dan akun staf restoran.</p>
        </div>
        <button 
          onClick={handleAdd}
          style={{ padding: '12px 20px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          <Plus size={20} /> Tambah Pegawai
        </button>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
        <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              <th style={{ padding: '16px', color: '#475569' }}>Nama Pegawai</th>
              <th style={{ padding: '16px', color: '#475569' }}>Jabatan</th>
              <th style={{ padding: '16px', color: '#475569' }}>Email Login</th>
              <th style={{ padding: '16px', color: '#475569' }}>Status</th>
              <th style={{ padding: '16px', color: '#475569', textAlign: 'right' }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {employees.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#94a3b8' }}>Belum ada data pegawai.</td>
              </tr>
            ) : (
              employees.map(emp => (
                <tr key={emp.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '16px', fontWeight: 'bold', color: '#0f172a' }}>{emp.name}</td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ 
                      background: emp.role === 'Admin' ? '#f3e8ff' : '#f1f5f9',
                      color: emp.role === 'Admin' ? '#7e22ce' : '#334155',
                      padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem', fontWeight: 'bold' 
                    }}>
                      {emp.role}
                    </span>
                  </td>
                  <td style={{ padding: '16px', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Mail size={16} /> {emp.email}
                  </td>
                  <td style={{ padding: '16px' }}>
                    <span style={{ color: emp.status === 'Aktif' ? '#16a34a' : '#ef4444', fontWeight: 'bold' }}>
                      {emp.status}
                    </span>
                  </td>
                  <td style={{ padding: '16px', textAlign: 'right' }}>
                    <div style={{ display: 'inline-flex', gap: '8px' }}>
                      <button onClick={() => handleEdit(emp)} style={{ padding: '6px', background: '#f1f5f9', border: 'none', borderRadius: '4px', cursor: 'pointer', color: '#0ea5e9' }}>
                        <Edit size={16} />
                      </button>
                      <button onClick={() => handleDelete(emp.id)} style={{ padding: '6px', background: '#f1f5f9', border: 'none', borderRadius: '4px', cursor: 'pointer', color: '#ef4444' }}>
                        <Trash2 size={16} />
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

      {/* Modal CRUD */}
      {showModal && (
        <div className="suite-modal-layer" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="suite-modal-panel" style={{ background: 'white', width: '400px', borderRadius: '16px', padding: '24px' }}>
            <h3 style={{ margin: '0 0 20px' }}>{editingId ? 'Edit Pegawai' : 'Tambah Pegawai Baru'}</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Nama Lengkap</label>
                <input 
                  type="text" 
                  value={formData.name} 
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  required
                />
              </div>
              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Email (Login)</label>
                <input 
                  type="email" 
                  value={formData.email} 
                  onChange={e => setFormData({...formData, email: e.target.value})}
                  placeholder="nama@nearresto.com"
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Jabatan</label>
                  <select 
                    value={formData.role} 
                    onChange={e => setFormData({...formData, role: e.target.value})}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  >
                    <option value="Admin">Admin / Manajer</option>
                    <option value="Kasir">Kasir</option>
                    <option value="Koki">Koki</option>
                    <option value="Pelayan">Pelayan</option>
                  </select>
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem', color: '#475569' }}>Status</label>
                  <select 
                    value={formData.status} 
                    onChange={e => setFormData({...formData, status: e.target.value})}
                    style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid #cbd5e1', boxSizing: 'border-box' }}
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="button" onClick={() => setShowModal(false)} style={{ flex: 1, padding: '12px', background: '#f1f5f9', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Batal
                </button>
                <button type="submit" style={{ flex: 1, padding: '12px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </NearRestoLayout>
  );
}
