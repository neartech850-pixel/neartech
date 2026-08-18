import React, { useState, useEffect } from 'react';
import NearClinicLayout from '../../components/layout/NearClinicLayout';
import { Bell, Info, CheckCircle, AlertTriangle, Clock, Loader2 } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';

export default function NearClinicNotifikasi() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRealNotifications = async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const generatedNotifications = [];
      let notifIdCounter = 1;

      // 1. Cek Stok Obat Menipis (Farmasi)
      const { data: lowStockItems, error: stockError } = await supabase
        .from('nc_pharmacy_items')
        .select('*')
        .lte('current_stock', 10); // Menipis

      if (!stockError && lowStockItems) {
        lowStockItems.forEach(item => {
          if (item.current_stock <= item.min_stock_alert) {
            generatedNotifications.push({
              id: notifIdCounter++,
              type: 'warning',
              title: 'Stok Item Menipis',
              message: `Stok ${item.name} tersisa ${item.current_stock} ${item.unit}. Segera lakukan restock.`,
              time: 'Sistem Farmasi',
              isRead: false
            });
          }
        });
      }

      // 2. Cek Antrean Menunggu Hari Ini (Resepsionis / Dokter)
      const today = new Date().toISOString().split('T')[0];
      const { data: waitingAppointments, error: appError } = await supabase
        .from('nc_appointments')
        .select('*, nc_patients(full_name)')
        .eq('appointment_date', today)
        .in('status', ['Terdaftar', 'Menunggu']);

      if (!appError && waitingAppointments && waitingAppointments.length > 0) {
        generatedNotifications.push({
          id: notifIdCounter++,
          type: 'info',
          title: 'Antrean Pasien Hari Ini',
          message: `Terdapat ${waitingAppointments.length} pasien yang sedang menunggu giliran pemeriksaan hari ini.`,
          time: 'Sistem Poliklinik',
          isRead: false
        });
      }

      // 3. Cek Tagihan Belum Lunas (Keuangan)
      const { data: unpaidInvoices, error: invError } = await supabase
        .from('nc_invoices')
        .select('invoice_number, total_amount')
        .eq('status', 'Belum Lunas');

      if (!invError && unpaidInvoices && unpaidInvoices.length > 0) {
        generatedNotifications.push({
          id: notifIdCounter++,
          type: 'alert',
          title: 'Tagihan Belum Lunas',
          message: `Terdapat ${unpaidInvoices.length} tagihan pasien yang belum diselesaikan di kasir.`,
          time: 'Sistem Keuangan',
          isRead: false
        });
      }

      setNotifications(generatedNotifications);
    } catch (err) {
      console.error('Gagal mengambil notifikasi:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRealNotifications();
  }, []);

  const markAsRead = (id) => {
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, isRead: true } : n
    ));
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, isRead: true })));
  };

  const getIcon = (type) => {
    switch (type) {
      case 'info': return <Info size={24} color="#3b82f6" />;
      case 'warning': return <AlertTriangle size={24} color="#f59e0b" />;
      case 'success': return <CheckCircle size={24} color="#10b981" />;
      case 'alert': return <Bell size={24} color="#ef4444" />;
      default: return <Bell size={24} color="#6b7280" />;
    }
  };

  const getBgColor = (type) => {
    switch (type) {
      case 'info': return '#eff6ff';
      case 'warning': return '#fffbeb';
      case 'success': return '#ecfdf5';
      case 'alert': return '#fef2f2';
      default: return '#f9fafb';
    }
  };

  return (
    <NearClinicLayout>
      <div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h1 style={{ fontSize: '1.8rem', color: '#111827', margin: '0 0 8px' }}>Notifikasi Sistem</h1>
            <p style={{ color: '#6b7280', margin: 0 }}>Pusat pemberitahuan dan aktivitas klinik Anda.</p>
          </div>
          <button 
            onClick={markAllAsRead}
            style={{ 
              padding: '8px 16px', 
              background: '#f3f4f6', 
              color: '#374151', 
              border: 'none', 
              borderRadius: '8px', 
              fontWeight: '500', 
              cursor: 'pointer',
              transition: 'background 0.2s'
            }}
            onMouseOver={(e) => e.target.style.background = '#e5e7eb'}
            onMouseOut={(e) => e.target.style.background = '#f3f4f6'}
          >
            Tandai Semua Dibaca
          </button>
        </div>

        <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)', overflow: 'hidden' }}>
          {loading ? (
            <div style={{ padding: '60px', textAlign: 'center', color: '#6b7280' }}>
              <Loader2 size={40} className="spin" style={{ margin: '0 auto 16px', opacity: 0.5, animation: 'spin 1s linear infinite' }} />
              <p style={{ margin: 0 }}>Memuat notifikasi sistem...</p>
              <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
            </div>
          ) : notifications.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {notifications.map((notif) => (
                <div 
                  key={notif.id} 
                  onClick={() => markAsRead(notif.id)}
                  style={{ 
                    display: 'flex', 
                    gap: '16px', 
                    padding: '20px', 
                    borderBottom: '1px solid #f3f4f6', 
                    background: notif.isRead ? 'white' : getBgColor(notif.type),
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                  onMouseOver={(e) => !notif.isRead && (e.currentTarget.style.filter = 'brightness(0.98)')}
                  onMouseOut={(e) => !notif.isRead && (e.currentTarget.style.filter = 'none')}
                >
                  <div style={{ 
                    background: 'white', 
                    padding: '12px', 
                    borderRadius: '50%', 
                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: 'max-content'
                  }}>
                    {getIcon(notif.type)}
                  </div>
                  
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                      <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#111827', fontWeight: notif.isRead ? '500' : '700' }}>
                        {notif.title}
                      </h3>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.85rem', color: '#6b7280' }}>
                        <Clock size={14} /> {notif.time}
                      </span>
                    </div>
                    <p style={{ margin: 0, color: '#4b5563', lineHeight: '1.5', fontWeight: notif.isRead ? '400' : '500' }}>
                      {notif.message}
                    </p>
                  </div>
                  
                  {!notif.isRead && (
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#3b82f6' }}></div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ padding: '40px', textAlign: 'center', color: '#6b7280' }}>
              <Bell size={48} style={{ opacity: 0.2, marginBottom: '16px' }} />
              <p style={{ fontSize: '1.1rem', margin: 0 }}>Belum ada notifikasi baru.</p>
            </div>
          )}
        </div>
      </div>
    </NearClinicLayout>
  );
}
