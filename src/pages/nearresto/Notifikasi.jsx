import React, { useState, useEffect } from 'react';
import NearRestoLayout from '../../components/layout/NearRestoLayout';
import { Bell, Info, AlertTriangle, CheckCircle, Clock } from 'lucide-react';

const DEFAULT_NOTIFICATIONS = [
  { id: 1, type: 'warning', title: 'Stok Kritis', message: 'Stok Daging Ayam tersisa 3 Kg. Segera lakukan pemesanan ulang (restock).', time: '10 menit yang lalu' },
  { id: 2, type: 'info', title: 'Pesanan Baru', message: 'Meja T-04 baru saja melakukan pesanan sebesar Rp 75.000.', time: '15 menit yang lalu' },
  { id: 3, type: 'success', title: 'Pembayaran Lunas', message: 'Meja T-01 telah menyelesaikan pembayaran via QRIS.', time: '1 jam yang lalu' },
];

export default function NearRestoNotifikasi() {
  const [role, setRole] = useState('Admin');
  const [userName, setUserName] = useState('');
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const r = localStorage.getItem('nearresto_role') || 'Admin';
    const n = localStorage.getItem('nearresto_name') || r;
    setRole(r);
    setUserName(n);
    
    // Load mock notifications
    const saved = localStorage.getItem('nr_mock_notifications');
    if (saved) {
      setNotifications(JSON.parse(saved));
    } else {
      setNotifications(DEFAULT_NOTIFICATIONS);
      localStorage.setItem('nr_mock_notifications', JSON.stringify(DEFAULT_NOTIFICATIONS));
    }
  }, []);

  const clearAll = () => {
    if (window.confirm("Hapus semua notifikasi?")) {
      setNotifications([]);
      localStorage.setItem('nr_mock_notifications', JSON.stringify([]));
    }
  };

  const getIcon = (type) => {
    switch(type) {
      case 'warning': return <AlertTriangle size={24} color="#d97706" />;
      case 'success': return <CheckCircle size={24} color="#16a34a" />;
      case 'info':
      default: return <Info size={24} color="#0284c7" />;
    }
  };

  const getBgColor = (type) => {
    switch(type) {
      case 'warning': return '#fef3c7';
      case 'success': return '#dcfce7';
      case 'info':
      default: return '#e0f2fe';
    }
  };

  return (
    <NearRestoLayout role={role} userName={userName}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ margin: '0 0 8px', color: '#1e293b' }}>Pusat Notifikasi</h2>
          <p style={{ margin: 0, color: '#64748b' }}>Pemberitahuan sistem dan aktivitas operasional restoran.</p>
        </div>
        {notifications.length > 0 && (
          <button 
            onClick={clearAll}
            style={{ padding: '10px 16px', background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            Bersihkan Semua
          </button>
        )}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {notifications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b', background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
            <Bell size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
            <h3>Tidak ada notifikasi baru</h3>
            <p>Anda sudah membaca semua pemberitahuan.</p>
          </div>
        ) : (
          notifications.map(notif => (
            <div key={notif.id} style={{ display: 'flex', gap: '16px', background: 'white', padding: '20px', borderRadius: '12px', border: '1px solid #e2e8f0', alignItems: 'flex-start' }}>
              <div style={{ background: getBgColor(notif.type), padding: '12px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {getIcon(notif.type)}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                  <h3 style={{ margin: 0, color: '#0f172a', fontSize: '1.1rem' }}>{notif.title}</h3>
                  <span style={{ fontSize: '0.85rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={14} /> {notif.time}
                  </span>
                </div>
                <p style={{ margin: 0, color: '#475569', lineHeight: '1.5' }}>{notif.message}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </NearRestoLayout>
  );
}
