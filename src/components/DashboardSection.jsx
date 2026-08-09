import React from 'react';
import { 
  LayoutDashboard, Users, BarChart3, Smartphone, 
  TrendingUp, ShieldCheck, Sparkles
} from 'lucide-react';
import { dashboardPillars } from '../data/companyData';
import { useElementParallax } from '../hooks/useParallax';
import ParallaxTiltCard from './ParallaxTiltCard';

export default function DashboardSection() {
  const [laptopRef, laptopOffsetY] = useElementParallax(0.08);

  const getPillarIcon = (id) => {
    switch (id) {
      case 1: return <LayoutDashboard size={22} className="pillar-icon-svg" />;
      case 2: return <Users size={22} className="pillar-icon-svg" />;
      case 3: return <BarChart3 size={22} className="pillar-icon-svg" />;
      case 4: return <Smartphone size={22} className="pillar-icon-svg" />;
      default: return <LayoutDashboard size={22} className="pillar-icon-svg" />;
    }
  };

  const getPillarColor = (id) => {
    switch (id) {
      case 1: return { bg: '#E0F2FE', color: '#0284C7' };
      case 2: return { bg: '#ECFDF5', color: '#059669' };
      case 3: return { bg: '#EFF6FF', color: '#0066FF' };
      case 4: return { bg: '#FFF7ED', color: '#EA580C' };
      default: return { bg: '#E0F2FE', color: '#0284C7' };
    }
  };

  return (
    <section 
      className="section-wrapper dashboard-section-wrapper" 
      id="dashboard"
    >
      <div className="section-container">
        {/* Section Header with Blue Badge */}
        <div className="section-badge-header">
          <div className="badge-number">04</div>
          <div className="badge-title-group">
            <h2 className="badge-title">TAMPILAN DASHBOARD NEARSCHOOL SUITE</h2>
            <span className="badge-subtitle">Antarmuka Modern, Intuitif, dan Responsif untuk Pengambilan Keputusan Cepat</span>
          </div>
        </div>

        <div className="dashboard-layout-grid">
          {/* Left Column: Realistic 3D MacBook Pro Mockup with Scroll Parallax Offset & 3D Tilt */}
          <div className="dashboard-laptop-container" ref={laptopRef}>
            <div 
              className="dashboard-mockup-showcase"
              style={{ transform: `translate3d(0, ${laptopOffsetY}px, 0)` }}
            >
              <ParallaxTiltCard className="dashboard-3d-tilt-card" maxTilt={6} perspective={1200}>
                <div className="dashboard-ambient-glow"></div>
                
                {/* 3D Realistic MacBook Pro Mockup Image */}
                <div className="dashboard-img-wrapper">
                  <img
                    src="/images/dashboard_laptop_mockup_3d.png"
                    alt="NearSchool Suite Principal Dashboard MacBook 3D Mockup"
                    className="dashboard-mockup-main-img"
                  />
                </div>

                {/* Floating Metric Badges */}
                <div className="floating-dash-kpi kpi-top-left">
                  <div className="dash-kpi-icon blue"><TrendingUp size={14} /></div>
                  <div className="dash-kpi-info">
                    <span className="kpi-num">98.4%</span>
                    <span className="kpi-lbl">Presensi Hari Ini</span>
                  </div>
                </div>

                <div className="floating-dash-kpi kpi-bottom-right">
                  <div className="dash-kpi-icon green"><ShieldCheck size={14} /></div>
                  <div className="dash-kpi-info">
                    <span className="kpi-num">100% Enkripsi</span>
                    <span className="kpi-lbl">Data RME &amp; Akademik</span>
                  </div>
                </div>
              </ParallaxTiltCard>
            </div>
          </div>

          {/* Right Column: 4 Key Feature Pillars with 3D Parallax Tilt */}
          <div className="dashboard-pillars-list">
            {dashboardPillars.map((pillar) => {
              const styleProps = getPillarColor(pillar.id);
              return (
                <ParallaxTiltCard 
                  key={pillar.id} 
                  className="dashboard-feature-item"
                  maxTilt={6}
                  perspective={800}
                >
                  <div 
                    className="feature-icon-bubble"
                    style={{ backgroundColor: styleProps.bg, color: styleProps.color }}
                  >
                    {getPillarIcon(pillar.id)}
                  </div>
                  <div className="feature-text-block">
                    <h4 className="feature-item-title">{pillar.title}</h4>
                    <p className="feature-item-desc">{pillar.desc}</p>
                  </div>
                </ParallaxTiltCard>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
