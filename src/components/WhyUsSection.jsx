import React from 'react';
import { Award, UserCheck, Maximize2, ShieldCheck, Clock, CheckCircle } from 'lucide-react';
import { whyChooseUs, companyInfo } from '../data/companyData';
import BrandLogo from './BrandLogo';
import ParallaxTiltCard from './ParallaxTiltCard';

export default function WhyUsSection({ onOpenConsultation }) {
  const getWhyIcon = (id) => {
    switch (id) {
      case 1: return <Award size={24} color="#0066FF" />;
      case 2: return <UserCheck size={24} color="#0066FF" />;
      case 3: return <Maximize2 size={24} color="#0066FF" />;
      case 4: return <ShieldCheck size={24} color="#0066FF" />;
      case 5: return <Clock size={24} color="#0066FF" />;
      default: return <CheckCircle size={24} color="#0066FF" />;
    }
  };

  return (
    <section 
      className="section-wrapper whyus-section-wrapper" 
      id="kontak"
    >
      <div className="section-container">
        {/* Section Header with Blue Badge */}
        <div className="section-badge-header">
          <div className="badge-number">06</div>
          <div className="badge-title-group">
            <h2 className="badge-title">MENGAPA MEMILIH NEARTECH?</h2>
            <span className="badge-subtitle">Nilai Tambah dan Komitmen Layanan Teknologi Terbaik untuk Pertumbuhan Bisnis Anda</span>
          </div>
        </div>

        {/* 5 Value Props 3D Cards Row */}
        <div className="whyus-badges-row">
          {whyChooseUs.map((item) => (
            <ParallaxTiltCard 
              key={item.id} 
              className="whyus-badge-item"
              maxTilt={10}
              perspective={800}
            >
              <div className="whyus-icon-circle">
                {getWhyIcon(item.id)}
              </div>
              <span className="whyus-badge-text">{item.title}</span>
            </ParallaxTiltCard>
          ))}
        </div>

        {/* Bottom Dark Navy VIP Contact Card with Parallax Depth */}
        <ParallaxTiltCard 
          className="contact-banner-card"
          maxTilt={4}
          perspective={1400}
        >
          {/* Abstract Geometric Corner Background */}
          <div className="banner-geometric-decor">
            <div className="geo-poly geo-1"></div>
            <div className="geo-poly geo-2"></div>
          </div>

          <div className="banner-content-grid">
            {/* Left Column: Contact Details */}
            <div className="banner-left-info">
              <h3 className="banner-heading">HUBUNGI KAMI</h3>
              <p className="banner-subheading">Siap mendiskusikan kebutuhan digitalisasi instansi atau bisnis Anda bersama tim ahli kami.</p>

              <div className="contact-items-list single-wa">
                <a 
                  href={`https://wa.me/${companyInfo.phoneRaw}?text=${encodeURIComponent('Halo NearTech, saya ingin konsultasi mengenai solusi digital.')}`} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="contact-row-item contact-wa-prominent"
                >
                  <div className="contact-icon-badge wa-accent-badge">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="c-icon">
                      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
                    </svg>
                  </div>
                  <div className="contact-text-group">
                    <span className="contact-label">WhatsApp Resmi</span>
                    <span className="contact-text-value">{companyInfo.phone}</span>
                  </div>
                  <div className="contact-direct-btn">
                    <span>Chat Sekarang →</span>
                  </div>
                </a>
              </div>
            </div>

            {/* Right Column: CTA Message & Big Logo */}
            <div className="banner-right-cta">
              <p className="banner-cta-message">
                Mari berkolaborasi bersama Neartech untuk mewujudkan transformasi digital yang nyata, aman, dan efisien di bisnis Anda.
              </p>

              <div className="banner-logo-wrapper">
                <BrandLogo variant="dark" size="large" />
              </div>

              <div className="banner-action-buttons">
                <button 
                  className="banner-consult-button" 
                  onClick={onOpenConsultation}
                  type="button"
                >
                  Konsultasi Proyek Gratis
                </button>
                <a 
                  href={`https://wa.me/${companyInfo.phoneRaw}?text=Halo%20Neartech,%20saya%20tertarik%20untuk%20konsultasi%20solusi%20digital`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="banner-wa-button"
                >
                  Chat via WhatsApp
                </a>
              </div>
            </div>
          </div>
        </ParallaxTiltCard>
      </div>
    </section>
  );
}
