import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Star, Award, ChevronRight, Search } from 'lucide-react';

export default function NearRetailCustomerPortal() {
  const [memberCode, setMemberCode] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [memberData, setMemberData] = useState(null);
  const [error, setError] = useState(null);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!memberCode) return;
    
    setIsSearching(true);
    setError(null);
    setMemberData(null);

    // Mock search logic
    setTimeout(() => {
      setIsSearching(false);
      if (memberCode.toUpperCase() === 'MEM-001') {
        setMemberData({
          name: 'Bapak Ahmad',
          code: 'MEM-001',
          points: 1250,
          status: 'VIP',
          lastVisit: '18 Agustus 2026'
        });
      } else if (memberCode.toUpperCase() === 'MEM-002') {
        setMemberData({
          name: 'Ibu Rina',
          code: 'MEM-002',
          points: 450,
          status: 'Member',
          lastVisit: '10 Agustus 2026'
        });
      } else {
        setError('Member tidak ditemukan. Pastikan kode member Anda benar.');
      }
    }, 1000);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* Header */}
      <header style={{ background: 'white', padding: '16px 24px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#2563eb' }}>
          <ShoppingBag size={24} />
          <h1 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 'bold' }}>NearRetail Member</h1>
        </div>
        <Link to="/nearretail/login" style={{ textDecoration: 'none', color: '#64748b', fontSize: '0.9rem', fontWeight: '500' }}>
          Login Staff
        </Link>
      </header>

      {/* Main Content */}
      <main style={{ maxWidth: '600px', margin: '40px auto', padding: '0 20px' }}>
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h2 style={{ fontSize: '2rem', color: '#1e293b', marginBottom: '12px' }}>Cek Poin Loyalitas Anda</h2>
          <p style={{ color: '#64748b', fontSize: '1.1rem' }}>Masukkan kode member Anda untuk melihat sisa poin dan benefit yang tersedia.</p>
        </div>

        {/* Search Card */}
        <div style={{ background: 'white', padding: '32px', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -1px rgba(0,0,0,0.06)', marginBottom: '24px' }}>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '12px' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <div style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                <Search size={20} />
              </div>
              <input 
                type="text" 
                placeholder="Contoh: MEM-001" 
                value={memberCode}
                onChange={e => setMemberCode(e.target.value)}
                style={{ width: '100%', padding: '16px 16px 16px 48px', fontSize: '1.1rem', borderRadius: '12px', border: '2px solid #e2e8f0', outline: 'none', transition: 'border-color 0.2s', boxSizing: 'border-box' }}
                onFocus={e => e.target.style.borderColor = '#2563eb'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
            <button 
              type="submit"
              disabled={isSearching || !memberCode}
              style={{ padding: '0 24px', background: '#2563eb', color: 'white', border: 'none', borderRadius: '12px', fontSize: '1.1rem', fontWeight: 'bold', cursor: isSearching || !memberCode ? 'not-allowed' : 'pointer', opacity: isSearching || !memberCode ? 0.7 : 1, transition: 'background 0.2s' }}
            >
              {isSearching ? 'Mencari...' : 'Cek Poin'}
            </button>
          </form>
          
          {error && (
            <div style={{ marginTop: '16px', padding: '12px', background: '#fee2e2', color: '#ef4444', borderRadius: '8px', fontSize: '0.95rem', textAlign: 'center' }}>
              {error}
            </div>
          )}
        </div>

        {/* Result Card */}
        {memberData && (
          <div style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)', padding: '32px', borderRadius: '16px', color: 'white', boxShadow: '0 10px 15px -3px rgba(59, 130, 246, 0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '32px' }}>
              <div>
                <p style={{ margin: '0 0 4px', opacity: 0.8, fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Halo,</p>
                <h3 style={{ margin: 0, fontSize: '1.8rem' }}>{memberData.name}</h3>
                <p style={{ margin: '4px 0 0', opacity: 0.9, fontFamily: 'monospace', fontSize: '1.1rem' }}>{memberData.code}</p>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.2)', padding: '8px 16px', borderRadius: '20px', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 'bold' }}>
                <Star size={16} fill="currentColor" /> {memberData.status}
              </div>
            </div>
            
            <div style={{ background: 'rgba(255,255,255,0.1)', padding: '24px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '20px' }}>
              <div style={{ background: '#fef08a', color: '#854d0e', padding: '16px', borderRadius: '50%' }}>
                <Award size={32} />
              </div>
              <div>
                <p style={{ margin: '0 0 4px', opacity: 0.9 }}>Total Poin Anda</p>
                <div style={{ fontSize: '2.5rem', fontWeight: 'bold', lineHeight: 1 }}>
                  {memberData.points.toLocaleString('id-ID')} <span style={{ fontSize: '1.2rem', fontWeight: 'normal', opacity: 0.8 }}>Pts</span>
                </div>
              </div>
            </div>
            
            <div style={{ marginTop: '24px', opacity: 0.8, fontSize: '0.9rem', textAlign: 'center' }}>
              Kunjungan Terakhir: {memberData.lastVisit}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
