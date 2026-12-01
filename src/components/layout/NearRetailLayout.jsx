import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, ShoppingBag, Package, Tags, 
  Wallet, Users, Bell, Settings, 
  LogOut, Menu, X, UserCog, ArrowLeft
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import AdminChatbot from '../chat/AdminChatbot';
import useMobileDrawer from '../../hooks/useMobileDrawer';
import './SuiteLayout.css';
import SuiteBrand from './SuiteBrand';

export default function NearRetailLayout({ children, role: propRole = "Admin", userName = "Guest" }) {
  const location = useLocation();
  const { mobileMenuOpen, setMobileMenuOpen, isMobile, sidebarRef, toggleRef } = useMobileDrawer(location.pathname);
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  const [role, setRole] = useState(localStorage.getItem('nearretail_role') || propRole);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setIsCheckingAuth(false);
      return;
    }

    const verifyRoleAndAccess = async (sessionUser) => {
      if (!sessionUser && role !== 'Pelanggan') {
        navigate('/nearretail/login');
        return;
      }
      
      if (sessionUser) {
        setUser(sessionUser);
        
        // Fetch actual role from DB to prevent localStorage tampering
        const { data: userData } = await supabase
          .from('nret_users')
          .select('role')
          .eq('email', sessionUser.email)
          .single();
          
        const actualRole = userData?.role || role;
        setRole(actualRole);
        localStorage.setItem('nearretail_role', actualRole);

        // RBAC: Route Guarding
        const path = location.pathname;
        let isAllowed = true;

        if (actualRole === 'Kasir') {
          const allowedPaths = ['/dashboard', '/transaksi', '/pelanggan'];
          if (!allowedPaths.some(p => path.includes(p))) isAllowed = false;
        } else if (actualRole === 'Gudang') {
          const allowedPaths = ['/dashboard', '/barang'];
          if (!allowedPaths.some(p => path.includes(p))) isAllowed = false;
        }

        if (!isAllowed) {
          alert(`Akses Ditolak! Role Anda (${actualRole}) tidak memiliki izin mengakses halaman ini.`);
          navigate('/nearretail/dashboard');
        }
      }
      setIsCheckingAuth(false);
    };

    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      verifyRoleAndAccess(session?.user);
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      verifyRoleAndAccess(session?.user);
    });

    return () => subscription.unsubscribe();
  }, [navigate, location.pathname]);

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
        ['Dashboard', 'Transaksi', 'Pelanggan', 'Notifikasi'].includes(item.name)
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

  if (isCheckingAuth) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f8fafc', color: '#64748b' }}>
        Memverifikasi Akses...
      </div>
    );
  }

  return (
    <div className="suite-layout-root">
      {/* Mobile Overlay */}
      {isMobile && mobileMenuOpen && (
        <div className="suite-mobile-overlay" onClick={() => setMobileMenuOpen(false)}></div>
      )}

      {/* Sidebar */}
      <aside id="suite-mobile-navigation" ref={sidebarRef} tabIndex={-1} className={`suite-sidebar ${mobileMenuOpen ? 'open' : ''}`} inert={isMobile && !mobileMenuOpen} role={isMobile && mobileMenuOpen ? 'dialog' : undefined} aria-modal={isMobile && mobileMenuOpen ? true : undefined} aria-label="Menu aplikasi">
        <div className="suite-sidebar-header">
          <SuiteBrand suite="nearretail" />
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
              <p>Berikut ringkasan performa toko hari ini.</p>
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

      {/* Admin Chatbot Floating Widget */}
      {role === 'Admin' && <AdminChatbot />}
    </div>
  );
}
