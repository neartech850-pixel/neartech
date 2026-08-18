import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, ShoppingBag, Package, Tags, 
  Wallet, Users, Bell, Settings, 
  LogOut, Menu, X, UserCog
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import './SuiteLayout.css';

export default function NearRetailLayout({ children, role: propRole = "Admin", userName = "Guest" }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  // Read role from localStorage for demo purposes, fallback to prop
  const role = localStorage.getItem('nearretail_role') || propRole;

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session && role !== 'Pelanggan') {
        navigate('/nearretail/login');
      } else if (session) {
        setUser(session.user);
      }
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session && role !== 'Pelanggan') {
        navigate('/nearretail/login');
      } else if (session) {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate, role]);

  const handleLogout = async () => {
    if (!isSupabaseConfigured) {
      navigate('/nearretail/login');
      return;
    }
    await supabase.auth.signOut();
    navigate('/nearretail/login');
  };

  const getNavItems = () => {
    const allItems = [
      { name: 'Dashboard', path: '/nearretail/dashboard', icon: <LayoutDashboard /> },
      { name: 'Transaksi', path: '/nearretail/transaksi', icon: <ShoppingBag /> },
      { name: 'Data Barang', path: '/nearretail/barang', icon: <Package /> },
      { name: 'Promo & Diskon', path: '/nearretail/promo', icon: <Tags /> },
      { name: 'Pegawai', path: '/nearretail/pegawai', icon: <UserCog /> },
      { name: 'Pelanggan', path: '/nearretail/pelanggan', icon: <Users /> },
      { name: 'Keuangan', path: '/nearretail/keuangan', icon: <Wallet /> },
      { name: 'Notifikasi', path: '/nearretail/notifikasi', icon: <Bell /> },
      { name: 'Pengaturan', path: '/nearretail/pengaturan', icon: <Settings /> },
    ];

    if (role === 'Kasir') {
      return allItems.filter(item => 
        ['Dashboard', 'Transaksi', 'Keuangan', 'Notifikasi'].includes(item.name)
      );
    }
    
    if (role === 'Gudang') {
      return allItems.filter(item => 
        ['Dashboard', 'Data Barang', 'Notifikasi'].includes(item.name)
      );
    }

    // Default to Admin / Manajer Toko
    return allItems;
  };

  const navItems = getNavItems();

  const currentDate = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="suite-layout-root">
      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div className="suite-mobile-overlay" onClick={() => setMobileMenuOpen(false)}></div>
      )}

      {/* Sidebar */}
      <aside className={`suite-sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="suite-sidebar-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="suite-sidebar-icon" style={{ background: '#eff6ff', color: '#2563eb' }}>
              <ShoppingBag size={20} />
            </div>
            <h2>NearRetail</h2>
          </div>
          <button className="suite-sidebar-close" onClick={() => setMobileMenuOpen(false)}>
            <X size={24} />
          </button>
        </div>
        
        <nav className="suite-sidebar-nav">
          {navItems.map((item, idx) => {
            const isActive = location.pathname.includes(item.path);
            return (
              <Link 
                key={idx} 
                to={item.path} 
                className={`suite-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.icon}
                {item.name}
              </Link>
            )
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="suite-main-wrapper">
        {/* Topbar */}
        <header className="suite-topbar">
          <div className="suite-topbar-left">
            <button className="suite-mobile-toggle" onClick={() => setMobileMenuOpen(true)}>
              <Menu size={24} />
            </button>
            <div className="suite-topbar-welcome">
              <h1>Selamat datang, {user?.email || userName}</h1>
              <p>Berikut ringkasan performa toko hari ini.</p>
            </div>
          </div>
          
          <div className="suite-topbar-actions">
            <div className="suite-topbar-date">
              {currentDate}
            </div>
            <button className="suite-notification-btn">
              <Bell size={20} />
              <span className="suite-notification-badge"></span>
            </button>
            <button onClick={handleLogout} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', fontWeight: '500' }} title="Keluar">
              <LogOut size={20} />
              <span style={{ fontSize: '0.9rem' }}>Keluar</span>
            </button>
            <div className="suite-user-profile">
              <img 
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.email || userName)}&background=2563eb&color=fff`} 
                alt="Profile" 
                className="suite-user-avatar"
              />
            </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <main className="suite-content-area">
          {children}
        </main>
      </div>
    </div>
  );
}
