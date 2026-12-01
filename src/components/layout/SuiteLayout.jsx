import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, School, GraduationCap, 
  Wallet, FileText, Bell, Settings,
  LogOut, Menu, X, UserCog, Fingerprint, ArrowLeft,
  Database, CalendarClock, MonitorCheck
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import NearSchoolChatbot from '../chat/NearSchoolChatbot';
import useMobileDrawer from '../../hooks/useMobileDrawer';
import './SuiteLayout.css';
import SuiteBrand from './SuiteBrand';

export default function SuiteLayout({ children, role: propRole = "User", userName = "Guest" }) {
  const location = useLocation();
  const { mobileMenuOpen, setMobileMenuOpen, isMobile, sidebarRef, toggleRef } = useMobileDrawer(location.pathname);
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  const storedRole = localStorage.getItem('nearschool_role');
  const role = storedRole || propRole;

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    let cancelled = false;

    // Guru menggunakan kredensial di tabel teachers, bukan Supabase Auth.
    if (storedRole === 'Guru') {
      const teacherId = localStorage.getItem('nearschool_teacher_id');
      if (!teacherId) {
        navigate('/nearschool/login', { replace: true });
        return;
      }

      supabase.from('teachers').select('id, full_name, status').eq('id', teacherId).maybeSingle()
        .then(({ data, error }) => {
          if (cancelled) return;
          if (error || !data || data.status !== 'active') {
            localStorage.removeItem('nearschool_teacher_id');
            localStorage.removeItem('nearschool_role');
            navigate('/nearschool/login', { replace: true });
          } else {
            setUser({ full_name: data.full_name });
          }
        });

      return () => { cancelled = true; };
    }

    if (storedRole === 'Murid') return;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (cancelled) return;
      if (!session) {
        navigate('/nearschool/login', { replace: true });
      } else {
        setUser(session.user);
      }
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        navigate('/nearschool/login');
      } else if (session) {
        setUser(session.user);
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [navigate, storedRole]);

  const handleLogout = async () => {
    localStorage.removeItem('nearschool_role');
    localStorage.removeItem('nearschool_teacher_id');
    localStorage.removeItem('nearschool_student_id');
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    navigate('/nearschool/login');
  };

  const getNavItems = () => {
    const allItems = [
      { name: 'Dashboard', path: role === 'Guru' ? '/nearschool/dashboard/guru' : '/nearschool/dashboard', icon: <LayoutDashboard /> },
      { name: 'Data Sekolah', path: '/nearschool/data-sekolah', icon: <School /> },
      { name: 'Data Murid', path: '/nearschool/data-murid', icon: <Users /> },
      { name: 'Data Guru', path: '/nearschool/data-guru', icon: <UserCog /> },
      { name: 'Absensi', path: '/nearschool/absensi', icon: <Fingerprint /> },
      { name: 'Akademik', path: '/nearschool/akademik', icon: <GraduationCap /> },
      { name: 'Keuangan', path: '/nearschool/keuangan', icon: <Wallet /> },
      { name: 'Bank Soal (CBT)', path: '/nearschool/cbt/bank-soal', icon: <Database /> },
      { name: 'Jadwal Ujian', path: '/nearschool/cbt/jadwal', icon: <CalendarClock /> },
      { name: 'Monitor Ujian', path: '/nearschool/cbt/hasil', icon: <MonitorCheck /> },
      { name: 'Laporan', path: '/nearschool/laporan', icon: <FileText /> },
      { name: 'Pengumuman', path: '/nearschool/pengumuman', icon: <Bell /> },
      { name: 'Pengaturan', path: '/nearschool/pengaturan', icon: <Settings /> },
    ];

    if (role === 'Guru') {
      return allItems.filter(item => 
        ['Dashboard', 'Data Murid', 'Absensi', 'Akademik', 'Bank Soal (CBT)', 'Jadwal Ujian', 'Monitor Ujian', 'Pengumuman'].includes(item.name)
      );
    }
    
    if (role === 'Tata Usaha') {
      return allItems.filter(item => 
        ['Dashboard', 'Data Sekolah', 'Data Murid', 'Data Guru', 'Absensi', 'Keuangan', 'Laporan', 'Pengumuman'].includes(item.name)
      );
    }

    if (role === 'Orang Tua' || role === 'Murid') {
      return allItems.filter(item => 
        ['Dashboard', 'Absensi', 'Akademik', 'Keuangan', 'Pengumuman'].includes(item.name)
      );
    }

    // Default to Kepala Sekolah (Admin)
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
          <SuiteBrand suite="nearschool" />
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
              <h1>Selamat datang, {user?.full_name || user?.email || userName}</h1>
              <p>Berikut ringkasan data sekolah hari ini.</p>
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
                src={`https://ui-avatars.com/api/?name=${encodeURIComponent(user?.full_name || user?.email || userName)}&background=2563eb&color=fff`}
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

      {/* AI Assistant (Khusus Admin / Kepala Sekolah) */}
      {(role === 'Tata Usaha' || role === 'Kepala Sekolah' || role === 'Admin' || !['Guru', 'Murid', 'Orang Tua'].includes(role)) && (
        <NearSchoolChatbot />
      )}
    </div>
  );
}
