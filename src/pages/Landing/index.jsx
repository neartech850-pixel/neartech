import React, { useState, useEffect } from 'react';
import Navbar from '../../components/Navbar';
import HeroSection from '../../components/HeroSection';
import AboutSection from '../../components/AboutSection';
import SolutionsSection from '../../components/SolutionsSection';
import NearSchoolSection from '../../components/NearSchoolSection';
import DashboardSection from '../../components/DashboardSection';
import ProcessSection from '../../components/ProcessSection';
import WhyUsSection from '../../components/WhyUsSection';
import ParallaxBackground from '../../components/ParallaxBackground';
import LeadModal from '../../components/LeadModal';
import SuiteDetailModal from '../../components/SuiteDetailModal';
import { ArrowUp, MessageCircle } from 'lucide-react';
import { companyInfo } from '../../data/companyData';
import '../../App.css';

export default function Landing() {
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [selectedSuiteForDemo, setSelectedSuiteForDemo] = useState('');
  const [activeSuiteModal, setActiveSuiteModal] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const checkScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', checkScroll);
    return () => window.removeEventListener('scroll', checkScroll);
  }, []);

  const openConsultation = (suiteName = '') => {
    const message = suiteName 
      ? `Halo Tim NearTech, saya tertarik untuk berkonsultasi & melihat demo mengenai ${suiteName}.`
      : 'Halo Tim NearTech, saya ingin berkonsultasi mengenai solusi digital NearTech.';
    const waUrl = `https://wa.me/${companyInfo.phoneRaw}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleSelectSuite = (suite) => {
    setActiveSuiteModal(suite);
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-root is-landing-mode">
      <ParallaxBackground />
      <Navbar onOpenConsultation={() => openConsultation('')} />
      <main className="main-content">
        <div className="landing-page-flow">
          <HeroSection onOpenConsultation={() => openConsultation('')} />
          <AboutSection />
          <SolutionsSection onSelectSuite={handleSelectSuite} />
          <NearSchoolSection onOpenDemo={() => openConsultation('NearSchool Suite')} />
          <DashboardSection />
          <ProcessSection />
          <WhyUsSection onOpenConsultation={() => openConsultation('')} />
        </div>
      </main>

      <footer className="global-site-footer">
        <div className="footer-inner-container">
          <div className="footer-copyright-text">
            © {new Date().getFullYear()} <strong>{companyInfo.legalName}</strong>. All rights reserved.
          </div>
          <div className="footer-badge-links">
            <span className="footer-sub-tag">{companyInfo.slogan}</span>
          </div>
        </div>
      </footer>

      <div className="floating-actions-dock">
        {showScrollTop && (
          <button 
            className="floating-btn scroll-top-btn" 
            onClick={scrollToTop} 
            title="Kembali ke atas"
            aria-label="Scroll ke atas"
          >
            <ArrowUp size={20} />
          </button>
        )}
        <a 
          href={`https://wa.me/${companyInfo.phoneRaw}?text=${encodeURIComponent('Halo Tim NearTech, saya ingin berkonsultasi mengenai solusi digital NearTech.')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="floating-btn whatsapp-float-btn"
          title="Chat WhatsApp dengan Konsultan NearTech"
          aria-label="WhatsApp Kami"
        >
          <MessageCircle size={22} />
          <span className="floating-btn-tooltip">Chat WhatsApp</span>
        </a>
      </div>

      <LeadModal 
        isOpen={isLeadModalOpen} 
        onClose={() => setIsLeadModalOpen(false)}
        preselectedSuite={selectedSuiteForDemo}
      />
      <SuiteDetailModal 
        suite={activeSuiteModal}
        onClose={() => setActiveSuiteModal(null)}
        onBookDemo={(name) => openConsultation(name)}
      />
    </div>
  );
}
