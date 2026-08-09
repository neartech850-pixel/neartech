import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, UserCog, GraduationCap, 
  Wallet, FileText, Bell, Settings, School, BookOpen, LogOut,
  Menu, X
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import './SuiteLayout.css';

export default function SuiteLayout({ children, role = 'Kepala Sekolah', userName = 'Pak Kepala Sekolah' }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    // Check initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate('/nearschool/login');
      } else {
        setUser(session.user);
      }
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        navigate('/nearschool/login');
      } else {
        setUser(session.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleLogout = async () => {
    if (!isSupabaseConfigured) {
      navigate('/nearschool/login');
      return;
    }
    await supabase.auth.signOut();
    navigate('/nearschool/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/nearschool/dashboard', icon: <LayoutDashboard /> },
    { name: 'Data Sekolah', path: '/nearschool/data-sekolah', icon: <School /> },
    { name: 'Data Siswa', path: '/nearschool/data-siswa', icon: <Users /> },
    { name: 'Data Guru', path: '/nearschool/data-guru', icon: <UserCog /> },
    { name: 'Akademik', path: '/nearschool/akademik', icon: <GraduationCap /> },
    { name: 'Keuangan', path: '/nearschool/keuangan', icon: <Wallet /> },
    { name: 'PPDB', path: '/nearschool/ppdb', icon: <BookOpen /> },
    { name: 'Laporan', path: '/nearschool/laporan', icon: <FileText /> },
    { name: 'Pengumuman', path: '/nearschool/pengumuman', icon: <Bell /> },
    { name: 'Pengaturan', path: '/nearschool/pengaturan', icon: <Settings /> },
  ];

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
            <div className="suite-sidebar-icon">
              <School size={20} />
            </div>
            <h2>NearSchool</h2>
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
              <p>Berikut ringkasan data sekolah hari ini.</p>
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
