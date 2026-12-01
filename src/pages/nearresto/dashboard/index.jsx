import React, { useEffect, useState } from 'react';
import NearRestoLayout from '../../../components/layout/NearRestoLayout';
import { Receipt, Utensils, Users, Wallet } from 'lucide-react';
import { supabase } from '../../../lib/supabaseClient';

export default function NearRestoDashboard() {
  const [userName, setUserName] = useState('Manajer Resto');
  const [userRole, setUserRole] = useState('Admin');
  
  // States for real-time dashboard data
  const [pesananHariIni, setPesananHariIni] = useState(0);
  const [menuTerjual, setMenuTerjual] = useState(0);
  const [pengunjung, setPengunjung] = useState(0);
  const [omsetHariIni, setOmsetHariIni] = useState(0);
  const [activeOrders, setActiveOrders] = useState([]);

  useEffect(() => {
    const storedName = localStorage.getItem('nearresto_name');
    const storedRole = localStorage.getItem('nearresto_role');
    if (storedName) setUserName(storedName);
    if (storedRole) setUserRole(storedRole);

    const fetchDashboardData = async () => {
      try {
        const { data: orders, error } = await supabase
          .from('nr_orders')
          .select(`
            *,
            nr_order_items (
              quantity
            )
          `);

        if (error) throw error;

        if (orders) {
          // Hanya hitung pesanan hari ini (asumsi data belum dibersihkan per hari, untuk testing hitung semua)
          setPesananHariIni(orders.length);

          const totalMenus = orders.reduce((sum, order) => {
            if (!order.nr_order_items) return sum;
            return sum + order.nr_order_items.reduce((itemSum, item) => itemSum + item.quantity, 0);
          }, 0);
          setMenuTerjual(totalMenus);

          setPengunjung(orders.length * 2);

          const totalOmset = orders
            .filter(o => o.status === 'Lunas')
            .reduce((sum, order) => sum + (order.paid_amount || order.total_amount || 0), 0);
          setOmsetHariIni(totalOmset);

          const active = orders.filter(o => o.status === 'Menunggu' || o.status === 'Diproses Dapur');
          setActiveOrders(active.map(o => ({
            id: o.id,
            table: o.table_number,
            status: o.status,
            timestamp: o.order_time
          })));
        }
      } catch (err) {
        console.error("Gagal load Dashboard data dari Supabase:", err);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <NearRestoLayout role={userRole} userName={userName}>
      <div className="dashboard-grid">
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#e0e7ff', color: '#4f46e5' }}>
            <Receipt size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Pesanan Hari Ini</h3>
            <p className="stat-value">{pesananHariIni}</p>
            <p className="stat-change positive">Tercatat di sistem</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#fef3c7', color: '#d97706' }}>
            <Utensils size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Menu Terjual</h3>
            <p className="stat-value">{menuTerjual}</p>
            <p className="stat-change">Porsi disajikan</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#dcfce7', color: '#16a34a' }}>
            <Users size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Pengunjung (Est)</h3>
            <p className="stat-value">{pengunjung}</p>
            <p className="stat-change positive">Pelanggan datang</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#e0f2fe', color: '#0284c7' }}>
            <Wallet size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Omset Lunas</h3>
            <p className="stat-value">Rp {omsetHariIni.toLocaleString()}</p>
            <p className="stat-change positive">Telah dibayar kasir</p>
          </div>
        </div>
      </div>

      <div className="dashboard-row" style={{ marginTop: '24px' }}>
        <div className="dashboard-card" style={{ flex: 1 }}>
          <div className="dashboard-card-header">
            <h3>Daftar Pesanan Aktif (Dapur)</h3>
          </div>
          <div style={{ padding: '16px', color: '#1e293b' }}>
            {activeOrders.length === 0 ? (
              <p style={{ color: '#64748b' }}>Semua pesanan telah disajikan. Dapur saat ini kosong.</p>
            ) : (
              <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <th style={{ padding: '12px 8px', color: '#64748b' }}>Meja</th>
                    <th style={{ padding: '12px 8px', color: '#64748b' }}>Waktu</th>
                    <th style={{ padding: '12px 8px', color: '#64748b' }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {activeOrders.map(order => (
                    <tr key={order.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '12px 8px', fontWeight: 'bold' }}>{order.table}</td>
                      <td style={{ padding: '12px 8px' }}>{new Date(order.timestamp).toLocaleTimeString()}</td>
                      <td style={{ padding: '12px 8px' }}>
                        <span style={{ 
                          background: order.status === 'Menunggu' ? '#fee2e2' : '#fef3c7',
                          color: order.status === 'Menunggu' ? '#b91c1c' : '#b45309',
                          padding: '4px 8px', 
                          borderRadius: '4px',
                          fontSize: '0.85rem',
                          fontWeight: 'bold'
                        }}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </NearRestoLayout>
  );
}
