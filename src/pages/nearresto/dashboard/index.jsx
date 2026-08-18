import React from 'react';
import NearRestoLayout from '../../../components/layout/NearRestoLayout';
import { Receipt, Utensils, Users, Wallet } from 'lucide-react';

export default function NearRestoDashboard() {
  return (
    <NearRestoLayout role="Admin" userName="Manajer Resto">
      <div className="dashboard-grid">
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#e0e7ff', color: '#4f46e5' }}>
            <Receipt size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Pesanan Hari Ini</h3>
            <p className="stat-value">128</p>
            <p className="stat-change positive">+14% dari kemarin</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#fef3c7', color: '#d97706' }}>
            <Utensils size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Menu Terjual</h3>
            <p className="stat-value">340</p>
            <p className="stat-change">Paling laku: Nasi Goreng</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#dcfce7', color: '#16a34a' }}>
            <Users size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Pengunjung</h3>
            <p className="stat-value">215</p>
            <p className="stat-change positive">Ramai</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ backgroundColor: '#e0f2fe', color: '#0284c7' }}>
            <Wallet size={24} />
          </div>
          <div className="stat-card-info">
            <h3>Omset Hari Ini</h3>
            <p className="stat-value">Rp 12.4M</p>
            <p className="stat-change positive">+5% dari target</p>
          </div>
        </div>
      </div>

      <div className="dashboard-row" style={{ marginTop: '24px' }}>
        <div className="dashboard-card" style={{ flex: 1 }}>
          <div className="dashboard-card-header">
            <h3>Daftar Pesanan Aktif (Dapur)</h3>
          </div>
          <div style={{ padding: '16px', color: '#64748b' }}>
            <p>Semua pesanan telah disajikan.</p>
          </div>
        </div>
      </div>
    </NearRestoLayout>
  );
}
