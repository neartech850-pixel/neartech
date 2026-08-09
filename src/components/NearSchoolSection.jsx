import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Check, Globe, FileText, UserCheck, BookOpen, CreditCard, 
  Award, GraduationCap, Users, Sparkles, ArrowRight, ShieldCheck, Smartphone,
  Lock, TrendingUp, Radio, SmartphoneCharging
} from 'lucide-react';
import { nearSchoolAdvantages, nearSchoolModules } from '../data/companyData';
import { useElementParallax } from '../hooks/useParallax';
import ParallaxTiltCard from './ParallaxTiltCard';

export default function NearSchoolSection({ onOpenDemo }) {
  const [deviceRef, deviceOffsetY] = useElementParallax(0.08);

  const getModuleIcon = (id) => {
    switch (id) {
      case 1: return <Globe size={22} />;
      case 2: return <FileText size={22} />;
      case 3: return <UserCheck size={22} />;
      case 4: return <BookOpen size={22} />;
      case 5: return <CreditCard size={22} />;
      case 6: return <Award size={22} />;
      case 7: return <GraduationCap size={22} />;
      case 8: return <Users size={22} />;
      default: return <Sparkles size={22} />;
    }
  };

  return (
    <section 
      className="section-wrapper nearschool-section-wrapper" 
      id="nearschool"
    >
      <div className="section-container">
        {/* Section Header with Blue Badge */}
        <div className="section-badge-header">
          <div className="badge-number">03</div>
          <div className="badge-title-group">
            <h2 className="badge-title">NEARSCHOOL SUITE</h2>
            <span className="badge-subtitle">Sistem Informasi Manajemen Sekolah Terintegrasi (SIMS Modern)</span>
          </div>
        </div>

        {/* Description Paragraph */}
        <p className="nearschool-intro-desc">
          NearSchool Suite adalah platform digital all-in-one yang membantu sekolah dalam mengelola seluruh proses administrasi, akademik, presensi RFID, keuangan SPP, hingga portal wali murid secara transparan dan real-time.
        </p>

        {/* Main 2-Column Desktop Grid: Checklist & Realistic 3D Dual-Device Mockup */}
        <div className="nearschool-content-row">
          {/* Left Column: Keunggulan Checklist */}
          <div className="nearschool-features-col">
            <h3 className="features-subhead">Keunggulan Utama NearSchool Suite</h3>
            <ul className="advantages-list">
              {nearSchoolAdvantages.map((item, idx) => (
                <li key={idx} className="advantage-item">
                  <span className="check-icon-box">
                    <Check size={16} strokeWidth={3} />
                  </span>
                  <span className="advantage-text">{item}</span>
                </li>
              ))}
            </ul>

            <div className="nearschool-cta-box" style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <Link to="/nearschool/login" style={{ textDecoration: 'none' }}>
                <button 
                  className="nearschool-demo-btn"
                  type="button"
                >
                  <Sparkles size={16} />
                  <span>Jadwalkan Demo</span>
                </button>
              </Link>
              <Link to="/nearschool/login" style={{ textDecoration: 'none' }}>
                <button 
                  className="nearschool-demo-btn"
                  style={{ background: '#fff', color: '#0066FF', border: '1px solid #0066FF' }}
                  type="button"
                >
                  <span>Buka Aplikasi NearSchool</span>
                  <ArrowRight size={16} />
                </button>
              </Link>
            </div>
          </div>

          {/* Right Column: Ultra-Realistic 3D Dual-Device Parallax Showcase */}
          <div className="nearschool-mockup-col" ref={deviceRef}>
            <div 
              className="devices-stage-showcase"
              style={{ transform: `translate3d(0, ${deviceOffsetY}px, 0)` }}
            >
              <ParallaxTiltCard className="devices-3d-tilt-card" maxTilt={7} perspective={1100}>
                <div className="devices-ambient-glow"></div>
                
                {/* 3D Realistic MacBook + iPhone Mockup Image */}
                <div className="devices-img-wrapper">
                  <img
                    src="/images/nearschool_dual_mockup_3d.png"
                    alt="NearSchool Suite MacBook and Smartphone 3D Mockup"
                    className="devices-mockup-main-img"
                  />
                </div>

                {/* Floating 3D Interactive Badges */}
                <div className="floating-device-badge badge-top-right">
                  <div className="f-badge-icon blue"><Radio size={14} /></div>
                  <div className="f-badge-content">
                    <span className="f-badge-title">Presensi RFID &amp; QR</span>
                    <span className="f-badge-sub">Real-time Cloud Sync</span>
                  </div>
                </div>

                <div className="floating-device-badge badge-bottom-left">
                  <div className="f-badge-icon green"><SmartphoneCharging size={14} /></div>
                  <div className="f-badge-content">
                    <span className="f-badge-title">Portal Mobile Wali</span>
                    <span className="f-badge-sub">Notifikasi WhatsApp Otomatis</span>
                  </div>
                </div>
              </ParallaxTiltCard>
            </div>
          </div>
        </div>

        {/* Modul NearSchool Suite (8 Badges Grid with 3D Tilt Cards) */}
        <div className="nearschool-modules-section">
          <h3 className="modules-section-title">Modul Lengkap NearSchool Suite</h3>
          <div className="modules-badges-grid">
            {nearSchoolModules.map((mod) => (
              <ParallaxTiltCard 
                key={mod.id} 
                className="module-badge-card" 
                maxTilt={10}
                title={mod.desc}
              >
                <div className="module-icon-circle">
                  {getModuleIcon(mod.id)}
                </div>
                <span className="module-badge-name">{mod.name}</span>
              </ParallaxTiltCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
