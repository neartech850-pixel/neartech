import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Utensils, Receipt, ClipboardList, 
  Wallet, Users, Bell, Settings, 
  LogOut, Menu, X, UserCog, ArrowLeft
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import useMobileDrawer from '../../hooks/useMobileDrawer';
import './SuiteLayout.css';
import SuiteBrand from './SuiteBrand';

export default function NearRestoLayout({ children, role: propRole = "Admin", userName = "Guest" }) {
  const location = useLocation();
  const { mobileMenuOpen, setMobileMenuOpen, isMobile, sidebarRef, toggleRef } = useMobileDrawer(location.pathname);
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  // Read role from localStorage for demo purposes, fallback to prop
  const role = localStorage.getItem('nearresto_role') || propRole;

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session && role !== 'Pelanggan') {
        navigate('/nearresto/login');
      } else if (session) {
        setUser(session.user);
      }
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session && role !== 'Pelanggan') {
        navigate('/nearresto/login');
      } else if (session) {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate, role]);

  const handleLogout = async () => {
    if (!isSupabaseConfigured) {
      navigate('/nearresto/login');
      return;
    }
    await supabase.auth.signOut();
    navigate('/nearresto/login');
  };

  const getNavItems = () => {
    const allItems = [
      { name: 'Dashboard', path: '/nearresto/dashboard', icon: <LayoutDashboard /> },
      { name: 'Data Pesanan', path: '/nearresto/pesanan', icon: <Receipt /> },
      { name: 'Menu Makanan', path: '/nearresto/menu', icon: <Utensils /> },
      { name: 'Stok Bahan', path: '/nearresto/stok', icon: <ClipboardList /> },
      { name: 'Pegawai', path: '/nearresto/pegawai', icon: <UserCog /> },
      { name: 'Pelanggan', path: '/nearresto/pelanggan', icon: <Users /> },
      { name: 'Keuangan', path: '/nearresto/keuangan', icon: <Wallet /> },
      { name: 'Notifikasi', path: '/nearresto/notifikasi', icon: <Bell /> },
      { name: 'Pengaturan', path: '/nearresto/pengaturan', icon: <Settings /> },
    ];

    if (role === 'Kasir') {
      return allItems.filter(item => 
        ['Dashboard', 'Data Pesanan', 'Keuangan', 'Notifikasi'].includes(item.name)
      );
    }
    
    if (role === 'Koki') {
      return allItems.filter(item => 
        ['Dashboard', 'Data Pesanan', 'Menu Makanan', 'Stok Bahan', 'Notifikasi'].includes(item.name)
      );
    }

    if (role === 'Pelayan') {
      return allItems.filter(item => 
        ['Dashboard', 'Data Pesanan', 'Menu Makanan', 'Notifikasi'].includes(item.name)
      );
    }

    // Default to Admin / Manajer Resto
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
      {isMobile && mobileMenuOpen && (
        <div className="suite-mobile-overlay" onClick={() => setMobileMenuOpen(false)}></div>
      )}

      {/* Sidebar */}
      <aside id="suite-mobile-navigation" ref={sidebarRef} tabIndex={-1} className={`suite-sidebar ${mobileMenuOpen ? 'open' : ''}`} inert={isMobile && !mobileMenuOpen} role={isMobile && mobileMenuOpen ? 'dialog' : undefined} aria-modal={isMobile && mobileMenuOpen ? true : undefined} aria-label="Menu aplikasi">
        <div className="suite-sidebar-header">
          <SuiteBrand suite="nearresto" />
          <button aria-label="Tutup menu" className="suite-sidebar-close" onClick={() => setMobileMenuOpen(false)}>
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
      <div className="suite-main-wrapper" inert={isMobile && mobileMenuOpen}>
        {/* Topbar */}
        <header className="suite-topbar">
          <div className="suite-topbar-left">
            <button ref={toggleRef} aria-label="Buka menu" aria-controls="suite-mobile-navigation" aria-expanded={mobileMenuOpen} className="suite-mobile-toggle" onClick={() => setMobileMenuOpen(true)}>
              <Menu size={24} />
            </button>
            <Link className="suite-topbar-home-link" to="/" aria-label="Kembali ke halaman awal" title="Kembali ke halaman awal">
              <ArrowLeft size={18} aria-hidden="true" />
            </Link>
            <div className="suite-topbar-welcome">
              <h1>Selamat datang, {user?.email || userName}</h1>
              <p>Berikut ringkasan operasional resto hari ini.</p>
            </div>
          </div>
          
          <div className="suite-topbar-actions">
            <div className="suite-topbar-date">
              {currentDate}
            </div>
            <button className="suite-notification-btn" aria-label="Notifikasi">
              <Bell size={20} />
              <span className="suite-notification-badge"></span>
            </button>
            <button onClick={handleLogout} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', fontWeight: '500' }} title="Keluar">
              <LogOut size={20} />
              <span style={{ fontSize: '0.9rem' }}>Keluar</span>
            </button>
            <div className="suite-user-profile">
              <img 
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.email || userName)}&background=d97706&color=fff`} 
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
