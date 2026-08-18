import React from 'react';
import NearRetailLayout from '../../../components/layout/NearRetailLayout';
import { ShoppingBag, Package, Users, Wallet } from 'lucide-react';

export default function NearRetailDashboard() {
  return (
    <NearRetailLayout role="Admin" userName="Manajer Toko">
      <div className="dashboard-grid">
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#e0e7ff', color: '#4f46e5' }}>
            <ShoppingBag size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Transaksi Hari Ini</h3>
            <p className="stat-value">452</p>
            <p className="stat-change positive">+22% dari kemarin</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#fef3c7', color: '#d97706' }}>
            <Package size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Barang Terjual</h3>
            <p className="stat-value">1,205</p>
            <p className="stat-change">Stok aman</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#dcfce7', color: '#16a34a' }}>
            <Users size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Pelanggan Baru</h3>
            <p className="stat-value">45</p>
            <p className="stat-change positive">Member bertambah</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#e0f2fe', color: '#0284c7' }}>
            <Wallet size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Pendapatan Kotor</h3>
            <p className="stat-value">Rp 45.2M</p>
            <p className="stat-change positive">Tercapai</p>
          </div>
        </div>
      </div>

      <div className="dashboard-row" style={{ marginTop: '24px' }}>
        <div className="dashboard-card" style={{ flex: 1 }}>
          <div className="dashboard-card-header">
            <h3>Peringatan Stok Tipis</h3>
          </div>
          <div style={{ padding: '16px', color: '#64748b' }}>
            <p>Tidak ada barang yang stoknya kritis saat ini.</p>
          </div>
        </div>
      </div>
    </NearRetailLayout>
  );
}
