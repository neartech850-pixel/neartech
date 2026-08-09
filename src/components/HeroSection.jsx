import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Shield, Zap, TrendingUp, Layers, ChevronRight, Sparkles } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useMultiLayerParallax } from '../hooks/useCardParallax';
import ParallaxTiltCard from './ParallaxTiltCard';

export default function HeroSection({ onOpenConsultation }) {
  const navigate = useNavigate();
  // Parallax offsets for building, badge 1, badge 2, badge 3
  const [visualRef, offsets] = useMultiLayerParallax([0.06, 0.22, -0.16, 0.28]);
  const [bldgY, badge1Y, badge2Y, badge3Y] = offsets;

  return (
    <section className="hero-section as-landing-hero" id="hero">
      {/* Background layer with Deep Sky Glow & Grid */}
      <div className="hero-background">
        <div className="hero-deep-sky"></div>
        <div className="hero-glow-circle"></div>
        <div className="hero-grid-pattern-overlay"></div>
      </div>

      {/* Decorative Dot Grid */}
      <div className="hero-dot-grid">
        <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="6" cy="6" r="2" fill="#00A3FF" fillOpacity="0.45" />
          <circle cx="18" cy="6" r="2" fill="#00A3FF" fillOpacity="0.45" />
          <circle cx="30" cy="6" r="2" fill="#00A3FF" fillOpacity="0.45" />
          <circle cx="42" cy="6" r="2" fill="#00A3FF" fillOpacity="0.45" />
          
          <circle cx="6" cy="18" r="2" fill="#00A3FF" fillOpacity="0.45" />
          <circle cx="18" cy="18" r="2" fill="#00A3FF" fillOpacity="0.45" />
          <circle cx="30" cy="18" r="2" fill="#00A3FF" fillOpacity="0.45" />
          <circle cx="42" cy="18" r="2" fill="#00A3FF" fillOpacity="0.45" />
          
          <circle cx="6" cy="30" r="2" fill="#00A3FF" fillOpacity="0.45" />
          <circle cx="18" cy="30" r="2" fill="#00A3FF" fillOpacity="0.45" />
          <circle cx="30" cy="30" r="2" fill="#00A3FF" fillOpacity="0.45" />
          <circle cx="42" cy="30" r="2" fill="#00A3FF" fillOpacity="0.45" />

          <circle cx="6" cy="42" r="2" fill="#00A3FF" fillOpacity="0.45" />
          <circle cx="18" cy="42" r="2" fill="#00A3FF" fillOpacity="0.45" />
          <circle cx="30" cy="42" r="2" fill="#00A3FF" fillOpacity="0.45" />
          <circle cx="42" cy="42" r="2" fill="#00A3FF" fillOpacity="0.45" />
        </svg>
      </div>

      <div className="hero-container-inner">
        {/* Left Column: Headline, Description, Actions & Metrics */}
        <div className="hero-content-wrapper">
          {/* Brand & Slogan Header */}
          <div className="hero-brand-block">
            <BrandLogo variant="dark" size="normal" withTagline={true} />
          </div>

          {/* Center Main Heading */}
          <div className="hero-center-titles">
            <h1 className="hero-main-title">
              SOLUSI DIGITAL<br />
              <span className="text-gradient-cyan">TERINTEGRASI</span>
            </h1>
            <p className="hero-tagline">
              Membantu sekolah, klinik, resto, dan bisnis retail bekerja lebih efisien, terorganisir, serta siap berkembang pesat di era kecerdasan digital modern.
            </p>

            {/* Desktop Interactive Call to Action */}
            <div className="hero-interactive-actions">
              <button 
                className="hero-primary-btn" 
                onClick={onOpenConsultation}
                type="button"
              >
                <span>Konsultasi Proyek Gratis</span>
                <ArrowRight size={18} />
              </button>
              <button 
                className="hero-secondary-btn"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/nearschool/login');
                }}
                style={{ background: 'transparent', border: '1px solid rgba(255, 255, 255, 0.2)', color: 'white', cursor: 'pointer', padding: '14px 28px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.95rem', fontWeight: '600' }}
              >
                <span>Eksplor Produk Suite</span>
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Bottom Trust Row */}
          <div className="hero-footer-row">
            <div className="hero-quick-trust-tags">
              <span className="trust-tag">
                <CheckCircle2 size={15} /> Terpercaya &amp; Teruji
              </span>
              <span className="trust-tag">
                <Shield size={15} /> Keamanan Data Terjamin
              </span>
            </div>
          </div>
        </div>

        {/* Right Side: Building Graphic with Multi-Depth Floating Parallax Cards */}
        <div className="hero-visual-col" ref={visualRef}>
          <div 
            className="hero-building-container"
            style={{ transform: `translate3d(0, ${bldgY}px, 0)` }}
          >
            <img 
              src="/images/neartech_building_ultra_hd.png" 
              alt="NearTech Headquarters Building" 
              className="hero-exact-building-img"
            />
            <div className="hero-building-gradient-fade"></div>
          </div>

          <div className="hero-floating-badges-deck">
            {/* Top Left Floating Parallax Card */}
            <div 
              className="floating-hero-card-wrapper card-top-left-wrap"
              style={{ transform: `translate3d(0, ${badge1Y}px, 0)` }}
            >
              <ParallaxTiltCard className="floating-hero-card card-top-left" maxTilt={10}>
                <div className="card-badge-icon blue"><Layers size={16} /></div>
                <div className="card-badge-text">
                  <strong>NearSchool Suite</strong>
                  <span>Sistem Sekolah Terpadu</span>
                </div>
              </ParallaxTiltCard>
            </div>

            {/* Mid Right Floating Parallax Card */}
            <div 
              className="floating-hero-card-wrapper card-mid-right-wrap"
              style={{ transform: `translate3d(0, ${badge2Y}px, 0)` }}
            >
              <ParallaxTiltCard className="floating-hero-card card-mid-right" maxTilt={10}>
                <div className="card-badge-icon green"><Zap size={16} /></div>
                <div className="card-badge-text">
                  <strong>NearClinic RME</strong>
                  <span>Rekam Medis Digital</span>
                </div>
              </ParallaxTiltCard>
            </div>

            {/* Bottom Left Floating Parallax Card */}
            <div 
              className="floating-hero-card-wrapper card-bottom-left-wrap"
              style={{ transform: `translate3d(0, ${badge3Y}px, 0)` }}
            >
              <ParallaxTiltCard className="floating-hero-card card-bottom-left" maxTilt={10}>
                <div className="card-badge-icon orange"><TrendingUp size={16} /></div>
                <div className="card-badge-text">
                  <strong>POS &amp; Resto Kasir</strong>
                  <span>Real-time Cloud Sync</span>
                </div>
              </ParallaxTiltCard>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
