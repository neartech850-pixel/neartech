import React, { useState, useEffect } from 'react';
import SuiteLayout from '../../../components/layout/SuiteLayout';
import { supabase } from '../../../lib/supabaseClient';
import { 
  Fingerprint, Clock, UserCheck, AlertTriangle, 
  XCircle, CheckCircle2, Download, Search, RefreshCw
} from 'lucide-react';

// Fake Data for initial display
const initialLogs = [
  { id: 1, name: 'Andi Setiawan', role: 'Guru', time: '06:45:12', status: 'In', method: 'ZKTeco Fingerprint', isLate: false },
  { id: 2, name: 'Budi Santoso', role: 'Murid', time: '06:50:05', status: 'In', method: 'ZKTeco Fingerprint', isLate: false },
  { id: 3, name: 'Citra Lestari', role: 'Guru', time: '06:58:30', status: 'In', method: 'WebAuthn', isLate: false },
  { id: 4, name: 'Dewi Anggraeni', role: 'Murid', time: '07:15:22', status: 'In', method: 'ZKTeco Fingerprint', isLate: true },
];

export default function Absensi() {
  const [logs, setLogs] = useState(initialLogs);
  const [searchTerm, setSearchTerm] = useState('');
  const userRole = localStorage.getItem('nearschool_role') || 'Tata Usaha';
  const [activeTab, setActiveTab] = useState(userRole === 'Guru' ? 'Guru' : 'Murid');
  const [isSimulating, setIsSimulating] = useState(false);
  const isAdmin = userRole === 'Tata Usaha' || userRole === 'Kepala Sekolah';
  const [loggedInName, setLoggedInName] = useState('');

  useEffect(() => {
    async function fetchName() {
      if (isAdmin) return;
      
      if (userRole === 'Murid') {
        const studentId = localStorage.getItem('nearschool_student_id');
        if (studentId) {
          const { data } = await supabase.from('students').select('full_name').eq('id', studentId).single();
          if (data) setLoggedInName(data.full_name);
        }
      } else if (userRole === 'Guru') {
        const teacherId = localStorage.getItem('nearschool_teacher_id');
        if (teacherId) {
          const { data } = await supabase.from('teachers').select('full_name').eq('id', teacherId).single();
          if (data) setLoggedInName(data.full_name);
        }
      }
    }
    fetchName();
  }, [userRole, isAdmin]);

  // Inject a dummy log for non-admins so their table isn't empty in this mockup
  useEffect(() => {
    if (loggedInName && !isAdmin) {
      setLogs(prev => {
        if (prev.some(l => l.name === loggedInName)) return prev;
        return [{
          id: Date.now(),
          name: loggedInName,
          role: userRole,
          time: '06:40:00',
          status: 'In',
          method: 'Data Mockup Awal',
          isLate: false
        }, ...prev];
      });
    }
  }, [loggedInName, isAdmin, userRole]);

  const handleSimulateScan = () => {
    setIsSimulating(true);
    setTimeout(() => {
      const now = new Date();
      const timeString = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      
      const newLog = {
        id: Date.now(),
        name: activeTab === 'Guru' ? 'Guru Percobaan (Simulasi)' : 'Siswa Percobaan (Simulasi)',
        role: activeTab === 'Guru' ? 'Guru' : 'Murid',
        time: timeString,
        status: 'In',
        method: 'Mesin Gerbang Utama',
        isLate: now.getHours() >= 7 && now.getMinutes() > 0
      };
      
      setLogs([newLog, ...logs]);
      setIsSimulating(false);
    }, 1500);
  };

  const filteredLogs = logs.filter(log => {
    if (isAdmin) {
      return log.role === activeTab &&
        (log.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
         log.role.toLowerCase().includes(searchTerm.toLowerCase()));
    } else {
      return log.name === loggedInName;
    }
  });

  const totalIn = isAdmin 
    ? logs.filter(l => l.status === 'In' && l.role === activeTab).length
    : logs.filter(l => l.status === 'In' && l.name === loggedInName).length;
    
  const totalLate = isAdmin
    ? logs.filter(l => l.isLate && l.role === activeTab).length
    : logs.filter(l => l.isLate && l.name === loggedInName).length;

  return (
    <SuiteLayout role={userRole} userName="Pengguna Sistem">
      <div className="page-header">
        <div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#1e293b', margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Fingerprint size={28} color="#3b82f6" />
            Live Monitor Absensi Fingerprint
          </h1>
          <p style={{ color: '#64748b', margin: 0 }}>Pantau log kehadiran masuk dan keluar secara real-time dari mesin fingerprint.</p>
        </div>
        {isAdmin && (
          <div className="page-header-actions" style={{ display: 'flex', gap: '12px' }}>
            <button 
              onClick={handleSimulateScan}
              disabled={isSimulating}
              style={{ 
                display: 'flex', alignItems: 'center', gap: '8px', 
                padding: '10px 16px', background: isSimulating ? '#cbd5e1' : '#10b981', 
                color: 'white', border: 'none', borderRadius: '8px', 
                cursor: isSimulating ? 'not-allowed' : 'pointer', fontWeight: '600' 
              }}
            >
              {isSimulating ? <RefreshCw size={18} className="spin" /> : <Fingerprint size={18} />}
              {isSimulating ? 'Membaca Sidik Jari...' : 'Simulasi Tap Mesin'}
            </button>
            <button style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px', background: 'white', color: '#3b82f6', border: '1px solid #3b82f6', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' }}>
              <Download size={18} />
              Export Log (.csv)
            </button>
          </div>
        )}
      </div>

      <style>{`
        .spin { animation: spin 1s linear infinite; }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      `}</style>

      {/* Top Stat Cards */}
      {isAdmin && (
        <div className="dashboard-grid" style={{ marginBottom: '24px' }}>
          <div className="stat-card" style={{ background: 'white' }}>
            <div className="stat-card-icon" style={{ backgroundColor: '#dcfce7', color: '#16a34a' }}>
              <UserCheck size={24} />
            </div>
            <div className="stat-card-info">
              <h3>Total Hadir Hari Ini</h3>
              <p className="stat-value">{totalIn}</p>
              <p className="stat-change positive">Tercatat di sistem</p>
            </div>
          </div>
          
          <div className="stat-card" style={{ background: 'white' }}>
            <div className="stat-card-icon" style={{ backgroundColor: '#fef3c7', color: '#d97706' }}>
              <AlertTriangle size={24} />
            </div>
            <div className="stat-card-info">
              <h3>Total Terlambat</h3>
              <p className="stat-value">{totalLate}</p>
              <p className="stat-change" style={{ color: '#d97706' }}>Diatas jam 07:00</p>
            </div>
          </div>

          <div className="stat-card" style={{ background: 'white' }}>
            <div className="stat-card-icon" style={{ backgroundColor: '#fee2e2', color: '#ef4444' }}>
              <XCircle size={24} />
            </div>
            <div className="stat-card-info">
              <h3>Belum Tap Masuk</h3>
              <p className="stat-value">1.145</p>
              <p className="stat-change negative">Dari total 1.150 warga sekolah</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      {isAdmin && (
        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', borderBottom: '1px solid #e2e8f0', paddingBottom: '0' }}>
          <button 
            onClick={() => setActiveTab('Murid')}
            style={{ 
              background: 'none', border: 'none', padding: '12px 24px', cursor: 'pointer',
              fontSize: '1rem', fontWeight: activeTab === 'Murid' ? 'bold' : '500',
              color: activeTab === 'Murid' ? '#3b82f6' : '#64748b',
              borderBottom: activeTab === 'Murid' ? '3px solid #3b82f6' : '3px solid transparent',
              marginBottom: '-1px'
            }}
          >
            Absensi Murid
          </button>
          <button 
            onClick={() => setActiveTab('Guru')}
            style={{ 
              background: 'none', border: 'none', padding: '12px 24px', cursor: 'pointer',
              fontSize: '1rem', fontWeight: activeTab === 'Guru' ? 'bold' : '500',
              color: activeTab === 'Guru' ? '#3b82f6' : '#64748b',
              borderBottom: activeTab === 'Guru' ? '3px solid #3b82f6' : '3px solid transparent',
              marginBottom: '-1px'
            }}
          >
            Absensi Guru
          </button>
        </div>
      )}

      {/* Live Log Table */}
      <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden', marginTop: !isAdmin ? '24px' : '0' }}>
        <div style={{ padding: '20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#1e293b' }}>Log Real-time {activeTab}</h3>
          <div style={{ position: 'relative', width: '300px' }}>
            <input 
              type="text" 
              placeholder="Cari nama atau role..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '100%', padding: '10px 10px 10px 36px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
            />
            <Search size={18} color="#94a3b8" style={{ position: 'absolute', left: '12px', top: '11px' }} />
          </div>
        </div>
        
        <div style={{ overflowX: 'auto' }}>
          <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
          <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left' }}>
                <th style={{ padding: '16px 20px', color: '#64748b', fontWeight: '600', fontSize: '0.85rem' }}>WAKTU SCAN</th>
                <th style={{ padding: '16px 20px', color: '#64748b', fontWeight: '600', fontSize: '0.85rem' }}>NAMA</th>
                <th style={{ padding: '16px 20px', color: '#64748b', fontWeight: '600', fontSize: '0.85rem' }}>ROLE</th>
                <th style={{ padding: '16px 20px', color: '#64748b', fontWeight: '600', fontSize: '0.85rem' }}>STATUS KEHADIRAN</th>
                <th style={{ padding: '16px 20px', color: '#64748b', fontWeight: '600', fontSize: '0.85rem' }}>SUMBER MESIN</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.map((log) => (
                <tr key={log.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#475569', fontWeight: '500' }}>
                      <Clock size={16} color="#64748b" /> {log.time}
                    </div>
                  </td>
                  <td style={{ padding: '16px 20px', fontWeight: '500', color: '#1e293b' }}>
                    {log.name}
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <span style={{ 
                      padding: '4px 12px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: '600',
                      background: log.role === 'Guru' ? '#dbeafe' : '#fef3c7',
                      color: log.role === 'Guru' ? '#2563eb' : '#d97706'
                    }}>
                      {log.role}
                    </span>
                  </td>
                  <td style={{ padding: '16px 20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      {log.isLate ? (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#ef4444', fontWeight: '600', fontSize: '0.85rem' }}>
                          <AlertTriangle size={14} /> Terlambat
                        </span>
                      ) : (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#10b981', fontWeight: '600', fontSize: '0.85rem' }}>
                          <CheckCircle2 size={14} /> Tepat Waktu
                        </span>
                      )}
                    </div>
                  </td>
                  <td style={{ padding: '16px 20px', color: '#64748b', fontSize: '0.85rem' }}>
                    {log.method}
                  </td>
                </tr>
              ))}
              
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan="5" style={{ padding: '40px', textAlign: 'center', color: '#94a3b8' }}>
                    Tidak ada log absensi yang cocok.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
        </div>
      </div>
    </SuiteLayout>
  );
}
