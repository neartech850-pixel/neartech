import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, Activity, CalendarClock, 
  Wallet, FileText, Bell, Settings, 
  LogOut, Menu, X, UserCog, Stethoscope, ArrowLeft
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import './SuiteLayout.css';

export default function NearClinicLayout({ children, role: propRole = "Admin", userName = "Guest" }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  // Read role from localStorage for demo purposes, fallback to prop
  const role = localStorage.getItem('nearclinic_role') || propRole;

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session && role !== 'Pasien') {
        navigate('/nearclinic/login');
      } else if (session) {
        setUser(session.user);
      }
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session && role !== 'Pasien') {
        navigate('/nearclinic/login');
      } else if (session) {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate, role]);

  const handleLogout = async () => {
    if (!isSupabaseConfigured) {
      navigate('/nearclinic/login');
      return;
    }
    await supabase.auth.signOut();
    navigate('/nearclinic/login');
  };

  const getNavItems = () => {
    const allItems = [
      { name: 'Dashboard', path: '/nearclinic/dashboard', icon: <LayoutDashboard /> },
      { name: 'Data Pasien', path: '/nearclinic/data-pasien', icon: <Users /> },
      { name: 'Jadwal Temu', path: '/nearclinic/jadwal', icon: <CalendarClock /> },
      { name: 'Pemeriksaan Awal', path: '/nearclinic/triage', icon: <Stethoscope /> },
      { name: 'Rekam Medis', path: '/nearclinic/rekam-medis', icon: <FileText /> },
      { name: 'Farmasi & Lab', path: '/nearclinic/farmasi', icon: <Activity /> },
      { name: 'Data Dokter', path: '/nearclinic/data-dokter', icon: <UserCog /> },
      { name: 'Keuangan', path: '/nearclinic/keuangan', icon: <Wallet /> },
      { name: 'Notifikasi', path: '/nearclinic/notifikasi', icon: <Bell /> },
      { name: 'Pengaturan', path: '/nearclinic/pengaturan', icon: <Settings /> },
    ];

    if (role === 'Dokter') {
      return allItems.filter(item => 
        ['Dashboard', 'Data Pasien', 'Jadwal Temu', 'Rekam Medis', 'Farmasi & Lab', 'Notifikasi'].includes(item.name)
      );
    }
    
    if (role === 'Resepsionis') {
      return allItems.filter(item => 
        ['Dashboard', 'Data Pasien', 'Jadwal Temu', 'Keuangan', 'Notifikasi'].includes(item.name)
      );
    }

    if (role === 'Perawat') {
      return allItems.filter(item => 
        ['Dashboard', 'Pemeriksaan Awal', 'Data Pasien', 'Jadwal Temu', 'Notifikasi'].includes(item.name)
      );
    }

    if (role === 'Apoteker') {
      return allItems.filter(item => 
        ['Dashboard', 'Farmasi & Lab', 'Notifikasi'].includes(item.name)
      );
    }

    // Default to Admin / Manajer Klinik
    return allItems;
  };

  const navItems = getNavItems();

  const currentDate = new Date().toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  
  const storedName = localStorage.getItem('nearclinic_name');
  const displayUserName = storedName || user?.email || userName;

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
            <div className="suite-sidebar-icon" style={{ background: '#ecfdf5', color: '#10b981' }}>
              <Activity size={20} />
            </div>
            <h2>NearClinic</h2>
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
            <Link className="suite-topbar-home-link" to="/" aria-label="Kembali ke halaman awal" title="Kembali ke halaman awal">
              <ArrowLeft size={18} aria-hidden="true" />
            </Link>
            <div className="suite-topbar-welcome">
              <h1>Selamat datang, {displayUserName}</h1>
              <p>Berikut ringkasan data klinik hari ini.</p>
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
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(displayUserName)}&background=10b981&color=fff`} 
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
