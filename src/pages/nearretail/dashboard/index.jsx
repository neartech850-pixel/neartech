import React, { useState, useEffect } from 'react';
import NearRetailLayout from '../../../components/layout/NearRetailLayout';
import { supabase, isSupabaseConfigured } from '../../../lib/supabaseClient';
import { ShoppingBag, Package, Users, Wallet, AlertTriangle } from 'lucide-react';

export default function NearRetailDashboard() {
  const [metrics, setMetrics] = useState({
    todayTransactions: 0,
    itemsSold: 0,
    newCustomers: 0,
    grossRevenue: 0
  });
  const [lowStockItems, setLowStockItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    try {
      // Get today's start date
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayIso = today.toISOString();

      // Fetch transactions today
      const { data: trxData } = await supabase
        .from('nret_transactions')
        .select('total_amount, id')
        .gte('created_at', todayIso);

      const todayTransactionsCount = trxData?.length || 0;
      const totalGross = trxData?.reduce((sum, t) => sum + Number(t.total_amount), 0) || 0;

      // Fetch items sold today
      let totalItemsSold = 0;
      if (todayTransactionsCount > 0) {
        const trxIds = trxData.map(t => t.id);
        const { data: itemsData } = await supabase
          .from('nret_transaction_items')
          .select('quantity')
          .in('transaction_id', trxIds);
        
        totalItemsSold = itemsData?.reduce((sum, item) => sum + item.quantity, 0) || 0;
      }

      // Fetch new customers this month (simulated as today for demo)
      const { data: custData } = await supabase
        .from('nret_customers')
        .select('id')
        .gte('created_at', todayIso);
      
      const newCustCount = custData?.length || 0;

      // Fetch low stock items
      const { data: lowStock } = await supabase
        .from('nret_products')
        .select('*')
        .lte('current_stock', 5) // Simplified for dashboard, assuming default min_stock_alert=5
        .order('current_stock', { ascending: true })
        .limit(5);

      setMetrics({
        todayTransactions: todayTransactionsCount,
        itemsSold: totalItemsSold,
        newCustomers: newCustCount,
        grossRevenue: totalGross
      });
      
      setLowStockItems(lowStock || []);

    } catch (err) {
      console.error("Dashboard error", err);
    } finally {
      setLoading(false);
    }
  };

  const formatRupiah = (number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(number);
  };

  return (
    <NearRetailLayout role="Admin" userName="Manajer Toko">
      <div className="dashboard-grid">
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#e0e7ff', color: '#4f46e5' }}>
            <ShoppingBag size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Transaksi Hari Ini</h3>
            <p className="stat-value">{loading ? '...' : metrics.todayTransactions}</p>
            <p className="stat-change positive">Faktual Real-time</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#fef3c7', color: '#d97706' }}>
            <Package size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Barang Terjual</h3>
            <p className="stat-value">{loading ? '...' : metrics.itemsSold}</p>
            <p className="stat-change">Hari Ini</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#dcfce7', color: '#16a34a' }}>
            <Users size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Pelanggan Baru</h3>
            <p className="stat-value">{loading ? '...' : metrics.newCustomers}</p>
            <p className="stat-change positive">Hari Ini</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#e0f2fe', color: '#0284c7' }}>
            <Wallet size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Pendapatan Kotor</h3>
            <p className="stat-value">{loading ? '...' : formatRupiah(metrics.grossRevenue)}</p>
            <p className="stat-change positive">Hari Ini</p>
          </div>
        </div>
      </div>

      <div className="dashboard-row" style={{ marginTop: '24px' }}>
        <div className="dashboard-card" style={{ flex: 1 }}>
          <div className="dashboard-card-header" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={20} color="#ef4444" />
            <h3 style={{ margin: 0, color: '#0f172a' }}>Peringatan Stok Tipis</h3>
          </div>
          <div style={{ padding: '16px' }}>
            {loading ? (
              <p style={{ color: '#64748b' }}>Memuat data stok...</p>
            ) : lowStockItems.length === 0 ? (
              <p style={{ color: '#16a34a', fontWeight: '500' }}>Stok aman! Tidak ada barang yang stoknya kritis saat ini.</p>
            ) : (
              <div className="table-scroll" role="region" aria-label="Tabel data, dapat digeser horizontal" tabIndex={0}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '0.9rem' }}>
                    <th style={{ paddingBottom: '8px' }}>SKU</th>
                    <th style={{ paddingBottom: '8px' }}>Nama Barang</th>
                    <th style={{ paddingBottom: '8px' }}>Sisa Stok</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockItems.map(item => (
                    <tr key={item.id} style={{ borderBottom: '1px dashed #f1f5f9' }}>
                      <td style={{ padding: '12px 0', fontFamily: 'monospace', color: '#64748b' }}>{item.sku}</td>
                      <td style={{ padding: '12px 0', fontWeight: 'bold' }}>{item.name}</td>
                      <td style={{ padding: '12px 0', fontWeight: 'bold', color: '#ef4444' }}>{item.current_stock} {item.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </NearRetailLayout>
  );
}
