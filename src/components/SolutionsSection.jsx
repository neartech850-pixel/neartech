import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  GraduationCap, Plus, Utensils, Store, 
  Code, Globe, Smartphone, Network, Palette, Headphones,
  ArrowRight, Sparkles, CheckCircle2, ChevronRight, Layers, ShieldCheck, Zap,
  Activity, Users, TrendingUp, Cpu, QrCode, Building2
} from 'lucide-react';
import { suites, services } from '../data/companyData';
import ParallaxCardDeck, { ParallaxDeckCard } from './ParallaxCardDeck';
import ParallaxTiltCard from './ParallaxTiltCard';

export default function SolutionsSection({ onSelectSuite }) {
  const navigate = useNavigate();
  const getSuiteIcon = (id) => {
    switch (id) {
      case 'nearschool': return <GraduationCap size={28} color="#FFFFFF" strokeWidth={2.2} />;
      case 'nearclinic': return <Plus size={30} color="#FFFFFF" strokeWidth={3} />;
      case 'nearresto': return <Utensils size={26} color="#FFFFFF" strokeWidth={2.2} />;
      case 'nearretail': return <Store size={26} color="#FFFFFF" strokeWidth={2.2} />;
      default: return <Sparkles size={26} color="#FFFFFF" />;
    }
  };

  const getCategoryBadge = (id) => {
    switch (id) {
      case 'nearschool': return { label: 'EduTech Suite', gradient: 'linear-gradient(135deg, #0066FF 0%, #00D2FF 100%)', badgeBg: 'rgba(0, 102, 255, 0.12)', color: '#0066FF' };
      case 'nearclinic': return { label: 'HealthTech Suite', gradient: 'linear-gradient(135deg, #10B981 0%, #059669 100%)', badgeBg: 'rgba(16, 185, 129, 0.12)', color: '#10B981' };
      case 'nearresto': return { label: 'FoodTech POS', gradient: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)', badgeBg: 'rgba(249, 115, 22, 0.12)', color: '#F97316' };
      case 'nearretail': return { label: 'Retail Omnichannel', gradient: 'linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%)', badgeBg: 'rgba(139, 92, 246, 0.12)', color: '#8B5CF6' };
      default: return { label: 'Tech Suite', gradient: 'linear-gradient(135deg, #0066FF 0%, #00D2FF 100%)', badgeBg: 'rgba(0, 102, 255, 0.12)', color: '#0066FF' };
    }
  };

  const getSuiteHighlightModules = (id) => {
    switch (id) {
      case 'nearschool':
        return ['PPDB & SPP Online Terpadu', 'Presensi RFID & QR Code Real-time', 'e-Rapor & Portal Mobile Wali Murid', 'CBT Ujian Berbasis Komputer'];
      case 'nearclinic':
        return ['Rekam Medis Elektronik (RME)', 'Integrasi SATUSEHAT Kemenkes', 'Antrean Poliklinik & Farmasi', 'Manajemen Jadwal Dokter & Kasir'];
      case 'nearresto':
        return ['Point of Sales (POS Kasir Cloud)', 'Self-Order Menu Meja QR Code', 'Manajemen Resep & Stok Bahan', 'Kitchen Display System (KDS)'];
      case 'nearretail':
        return ['Kasir Omnichannel Multi-Cabang', 'Sinkronisasi Multi-Gudang Otomatis', 'Laporan Laba/Rugi & Analisis Stok', 'Program Loyalitas & Membership'];
      default:
        return ['Sistem Terpadu Berbasis Cloud', 'Cloud Backup Terenkripsi', 'Analitik Real-time'];
    }
  };

  const getServiceIcon = (id) => {
    switch (id) {
      case 1: return <Code size={22} />;
      case 2: return <Globe size={22} />;
      case 3: return <Smartphone size={22} />;
      case 4: return <Network size={22} />;
      case 5: return <Palette size={22} />;
      case 6: return <Headphones size={22} />;
      default: return <Sparkles size={22} />;
    }
  };

  // Render high-tech live UI card mockup for each suite
  const renderSuitePreviewMockup = (suiteId) => {
    switch (suiteId) {
      case 'nearschool':
        return (
          <div className="suite-preview-mockup-card school-preview">
            <div className="preview-top-status-bar">
              <span className="live-dot-pulse">● Live System</span>
              <span className="status-badge-mini">SIMS Terpadu</span>
            </div>
            <div className="preview-metrics-grid">
              <div className="mini-metric-box">
                <span className="metric-lbl">Total Siswa</span>
                <span className="metric-val text-blue">1.240</span>
                <span className="metric-sub">Aktif Semester Ini</span>
              </div>
              <div className="mini-metric-box">
                <span className="metric-lbl">Presensi Hari Ini</span>
                <span className="metric-val text-green">98.4%</span>
                <span className="metric-sub">RFID Terdata</span>
              </div>
            </div>
            <div className="preview-mini-feature-row">
              <div className="mini-feature-pill">
                <CheckCircle2 size={12} className="text-blue" />
                <span>SPP Gateway Auto-Verified</span>
              </div>
              <div className="mini-feature-pill">
                <QrCode size={12} className="text-cyan" />
                <span>Kartu Pelajar Digital</span>
              </div>
            </div>
            {/* Floating 3D Badge */}
            <div className="preview-floating-3d-badge float-top-right">
              <Sparkles size={14} color="#0066FF" />
              <span>Portal Wali Murid</span>
            </div>
          </div>
        );

      case 'nearclinic':
        return (
          <div className="suite-preview-mockup-card clinic-preview">
            <div className="preview-top-status-bar">
              <span className="live-dot-pulse green">● Terhubung SATUSEHAT</span>
              <span className="status-badge-mini green">RME Standar RI</span>
            </div>
            <div className="preview-metrics-grid">
              <div className="mini-metric-box">
                <span className="metric-lbl">Antrean Poli</span>
                <span className="metric-val text-green">48 Pasien</span>
                <span className="metric-sub">Rata-rata 8 mnt</span>
              </div>
              <div className="mini-metric-box">
                <span className="metric-lbl">Resep e-Farmasi</span>
                <span className="metric-val text-blue">100%</span>
                <span className="metric-sub">Paperless Sync</span>
              </div>
            </div>
            <div className="preview-mini-feature-row">
              <div className="mini-feature-pill">
                <Activity size={12} className="text-green" />
                <span>ICD-10 Auto Coding</span>
              </div>
              <div className="mini-feature-pill">
                <ShieldCheck size={12} className="text-green" />
                <span>Rekam Medis Terenkripsi</span>
              </div>
            </div>
            {/* Floating 3D Badge */}
            <div className="preview-floating-3d-badge float-top-right green">
              <Activity size={14} color="#10B981" />
              <span>Smart E-Prescription</span>
            </div>
          </div>
        );

      case 'nearresto':
        return (
          <div className="suite-preview-mockup-card resto-preview">
            <div className="preview-top-status-bar">
              <span className="live-dot-pulse orange">● Real-time Cloud Kitchen</span>
              <span className="status-badge-mini orange">Smart F&amp;B POS</span>
            </div>
            <div className="preview-metrics-grid">
              <div className="mini-metric-box">
                <span className="metric-lbl">Pesanan Meja QR</span>
                <span className="metric-val text-orange">34 Meja</span>
                <span className="metric-sub">Self-Order Langsung</span>
              </div>
              <div className="mini-metric-box">
                <span className="metric-lbl">Stok Bahan Live</span>
                <span className="metric-val text-blue">Akurat</span>
                <span className="metric-sub">Auto Deduct Recipe</span>
              </div>
            </div>
            <div className="preview-mini-feature-row">
              <div className="mini-feature-pill">
                <TrendingUp size={12} className="text-orange" />
                <span>Laporan Harian Kasir</span>
              </div>
              <div className="mini-feature-pill">
                <QrCode size={12} className="text-orange" />
                <span>QRIS Multi-Bank Instant</span>
              </div>
            </div>
            {/* Floating 3D Badge */}
            <div className="preview-floating-3d-badge float-top-right orange">
              <Zap size={14} color="#F97316" />
              <span>Kitchen Display Sync</span>
            </div>
          </div>
        );

      case 'nearretail':
        return (
          <div className="suite-preview-mockup-card retail-preview">
            <div className="preview-top-status-bar">
              <span className="live-dot-pulse purple">● Multi-Branch Connected</span>
              <span className="status-badge-mini purple">Omnichannel Hub</span>
            </div>
            <div className="preview-metrics-grid">
              <div className="mini-metric-box">
                <span className="metric-lbl">Total Cabang Sync</span>
                <span className="metric-val text-purple">12 Toko</span>
                <span className="metric-sub">Multi-Warehouse</span>
              </div>
              <div className="mini-metric-box">
                <span className="metric-lbl">Perputaran Stok</span>
                <span className="metric-val text-blue">+28.5%</span>
                <span className="metric-sub">Efisiensi Maksimal</span>
              </div>
            </div>
            <div className="preview-mini-feature-row">
              <div className="mini-feature-pill">
                <Building2 size={12} className="text-purple" />
                <span>Transfer Stok Antar-Gudang</span>
              </div>
              <div className="mini-feature-pill">
                <Users size={12} className="text-purple" />
                <span>Poin &amp; Loyalty Member</span>
              </div>
            </div>
            {/* Floating 3D Badge */}
            <div className="preview-floating-3d-badge float-top-right purple">
              <Layers size={14} color="#8B5CF6" />
              <span>Omnichannel Sync</span>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <section 
      className="section-wrapper solutions-section-wrapper" 
      id="solusi"
    >
      <div className="section-container">
        {/* Section Header with Blue Badge */}
        <div className="section-badge-header">
          <div className="badge-number">02</div>
          <div className="badge-title-group">
            <h2 className="badge-title">SOLUSI KAMI</h2>
            <span className="badge-subtitle">Ekosistem Digital Siap Pakai &amp; Layanan Custom Development Terintegrasi</span>
          </div>
        </div>

        {/* Intro Row with Highlights */}
        <div className="solutions-intro-row">
          <p className="solutions-intro-text">
            Kami menghadirkan platform digital cerdas yang dirancang khusus untuk meningkatkan efisiensi operasional, akurasi data finansial, dan skalabilitas di berbagai lini industri modern.
          </p>
          <div className="solutions-tech-chips">
            <span className="tech-chip"><Zap size={14} /> Cepat &amp; Ringan</span>
            <span className="tech-chip"><ShieldCheck size={14} /> Keamanan Terenkripsi</span>
            <span className="tech-chip"><Layers size={14} /> Arsitektur Skalabel</span>
          </div>
        </div>

        {/* 🌟 3D Sticky Stacking Cards Deck (4 Flagship Suites) */}
        <ParallaxCardDeck className="solutions-parallax-deck">
          {suites.map((suite, index) => {
            const category = getCategoryBadge(suite.id);
            const highlights = getSuiteHighlightModules(suite.id);

            return (
              <ParallaxDeckCard
                key={suite.id}
                index={index}
                total={suites.length}
                topOffset={86}
                staggerOffset={22}
                accentColor={suite.color}
                className={`suite-stack-item suite-${suite.id}`}
              >
                <ParallaxTiltCard
                  className="suite-stacked-card-box"
                  maxTilt={6}
                  perspective={1200}
                  onClick={() => onSelectSuite && onSelectSuite(suite)}
                  role="button"
                  tabIndex={0}
                  style={{
                    '--suite-color': suite.color,
                    '--suite-bg-light': suite.bgLight,
                    '--suite-border': suite.borderLight,
                    '--suite-gradient': category.gradient
                  }}
                >
                  {/* Glowing Ambient Top Halo */}
                  <div className="suite-card-glow-halo" style={{ background: category.gradient }} />

                  {/* 2-Column Responsive Card Content */}
                  <div className="stacked-card-main-grid">
                    {/* Left Column: Suite Identity, Features & CTA */}
                    <div className="stacked-card-left-info">
                      <div className="stacked-card-badge-row">
                        <div className="suite-icon-bubble-3d" style={{ background: category.gradient }}>
                          {getSuiteIcon(suite.id)}
                        </div>
                        <div className="stacked-card-tag-group">
                          <span className="suite-category-badge-pill" style={{ background: category.badgeBg, color: category.color }}>
                            {category.label}
                          </span>
                          <span className="suite-order-num">0{index + 1} / 04</span>
                        </div>
                      </div>

                      <h3 className="stacked-card-title">{suite.name}</h3>
                      <span className="stacked-card-subtitle">{suite.subtitle}</span>

                      <p className="stacked-card-desc">
                        {suite.description || suite.desc}
                      </p>

                      {/* Feature Bullet Chips */}
                      <div className="stacked-card-highlights">
                        {highlights.map((feat, fIdx) => (
                          <div key={fIdx} className="stacked-highlight-item">
                            <CheckCircle2 size={15} style={{ color: suite.color, flexShrink: 0 }} />
                            <span>{feat}</span>
                          </div>
                        ))}
                      </div>

                      {/* Target Audience Pill & Action Button */}
                      <div className="stacked-card-action-bar">
                        {suite.target && (
                          <div className="stacked-target-pill">
                            <span className="target-lbl">Target:</span>
                            <span className="target-val">{suite.target}</span>
                          </div>
                        )}
                        <button 
                          className="stacked-card-cta-btn" 
                          style={{ background: category.gradient }}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (suite.id === 'nearschool') {
                              navigate('/nearschool/login');
                            } else {
                              onSelectSuite && onSelectSuite(suite);
                            }
                          }}
                          type="button"
                        >
                          <span>Eksplor Modul &amp; Demo</span>
                          <ArrowRight size={15} />
                        </button>
                      </div>
                    </div>

                    {/* Right Column: High-Tech Live Interactive UI Preview Mockup */}
                    <div className="stacked-card-right-preview">
                      {renderSuitePreviewMockup(suite.id)}
                    </div>
                  </div>
                </ParallaxTiltCard>
              </ParallaxDeckCard>
            );
          })}
        </ParallaxCardDeck>

        {/* Layanan Custom Development & Integrasi with 3D Tilt Cards */}
        <div className="services-custom-section">
          <div className="services-section-header">
            <div className="services-header-title-box">
              <Sparkles size={20} className="sparkle-accent" />
              <h4 className="services-section-title">Layanan Custom Development &amp; Integrasi</h4>
            </div>
            <span className="services-header-note">Disesuaikan 100% dengan alur dan SOP spesifik bisnis Anda</span>
          </div>

          <div className="services-items-grid">
            {services.map((srv) => (
              <ParallaxTiltCard 
                key={srv.id} 
                className="service-capability-card-3d"
                maxTilt={8}
                perspective={900}
              >
                <div className="service-card-icon-halo">
                  <div className="service-card-icon">
                    {getServiceIcon(srv.id)}
                  </div>
                </div>
                <div className="service-card-info">
                  <h5 className="service-card-title">{srv.title || srv.name}</h5>
                  <p className="service-card-desc">{srv.desc || srv.description}</p>
                </div>
                <ChevronRight size={16} className="service-hover-arrow" />
              </ParallaxTiltCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
