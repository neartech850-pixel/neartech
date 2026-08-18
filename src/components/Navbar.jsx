import React, { useState, useEffect } from 'react';
import BrandLogo from './BrandLogo';
import { Menu, X, Sparkles, MessageCircle, ChevronDown } from 'lucide-react';
import { useParallax } from '../hooks/useParallax';
import { Link } from 'react-router-dom';

export default function Navbar({ onOpenConsultation }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const { scrollProgress } = useParallax();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Tentang Kami', href: '#tentang-kami' },
    { label: 'Solusi', href: '#solusi' },
    { label: 'Proses', href: '#proses' }
  ];

  const handleNavClick = (e, href) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const element = document.querySelector(href);
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className={`navbar-header ${scrolled ? 'is-scrolled' : ''}`}>
      {/* Scroll Parallax Reading Progress Indicator */}
      <div 
        className="navbar-scroll-progress-bar"
        style={{ transform: `scaleX(${scrollProgress})` }}
      ></div>
      <div className="navbar-container">
        {/* Logo */}
        <a href="#" className="navbar-logo-link" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
          <BrandLogo variant="light" size="small" withTagline={false} />
        </a>

        {/* Desktop Nav Links */}
        <nav className="navbar-desktop-nav">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="navbar-nav-item"
              onClick={(e) => handleNavClick(e, link.href)}
            >
              {link.label}
            </a>
          ))}
          
          <div className="navbar-dropdown-wrapper" style={{ position: 'relative' }} onMouseEnter={() => setDropdownOpen(true)} onMouseLeave={() => setDropdownOpen(false)}>
            <span className="navbar-nav-item" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
              Produk Kami <ChevronDown size={16} />
            </span>
            {dropdownOpen && (
              <div style={{ position: 'absolute', top: '100%', left: '0', background: 'white', borderRadius: '8px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)', minWidth: '220px', padding: '12px', zIndex: 100 }}>
                <Link to="/nearschool/login" style={{ display: 'block', padding: '12px', textDecoration: 'none', color: '#1e293b', fontWeight: '500', borderRadius: '6px', transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  NearSchool Suite
                  <span style={{ display: 'block', fontSize: '0.8rem', color: '#64748b', marginTop: '4px', fontWeight: 'normal' }}>Aplikasi Manajemen Sekolah</span>
                </Link>
                <Link to="/nearclinic/login" style={{ display: 'block', padding: '12px', textDecoration: 'none', color: '#1e293b', fontWeight: '500', borderRadius: '6px', transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  NearClinic Suite
                  <span style={{ display: 'block', fontSize: '0.8rem', color: '#64748b', marginTop: '4px', fontWeight: 'normal' }}>Aplikasi Manajemen Klinik</span>
                </Link>
                <Link to="/nearresto/login" style={{ display: 'block', padding: '12px', textDecoration: 'none', color: '#1e293b', fontWeight: '500', borderRadius: '6px', transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  NearResto Suite
                  <span style={{ display: 'block', fontSize: '0.8rem', color: '#64748b', marginTop: '4px', fontWeight: 'normal' }}>Aplikasi Manajemen Restoran</span>
                </Link>
                <Link to="/nearretail/login" style={{ display: 'block', padding: '12px', textDecoration: 'none', color: '#1e293b', fontWeight: '500', borderRadius: '6px', transition: 'background 0.2s' }} onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f8fafc'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                  NearRetail Suite
                  <span style={{ display: 'block', fontSize: '0.8rem', color: '#64748b', marginTop: '4px', fontWeight: 'normal' }}>Aplikasi Manajemen Retail</span>
                </Link>
              </div>
            )}
          </div>
        </nav>

        {/* Action Controls */}
        <div className="navbar-actions">
          {/* CTA Button */}
          <button
            className="navbar-cta-btn"
            onClick={onOpenConsultation}
            type="button"
          >
            <Sparkles size={18} />
            <span>Konsultasi Gratis</span>
          </button>

          {/* Mobile Menu Button */}
          <button
            className="navbar-mobile-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="navbar-mobile-drawer">
          <div className="mobile-links-list">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="mobile-link-item"
                onClick={(e) => handleNavClick(e, link.href)}
              >
                {link.label}
              </a>
            ))}
            <div style={{ padding: '16px 20px', color: '#64748b', fontSize: '0.85rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '1px', marginTop: '8px' }}>Produk Kami</div>
            <Link 
              to="/nearschool/login"
              className="mobile-link-item"
              style={{ paddingLeft: '32px' }}
              onClick={() => setMobileMenuOpen(false)}
            >
              NearSchool Suite
            </Link>
            <Link 
              to="/nearclinic/login"
              className="mobile-link-item"
              style={{ paddingLeft: '32px' }}
              onClick={() => setMobileMenuOpen(false)}
            >
              NearClinic Suite
            </Link>
            <Link 
              to="/nearresto/login"
              className="mobile-link-item"
              style={{ paddingLeft: '32px' }}
              onClick={() => setMobileMenuOpen(false)}
            >
              NearResto Suite
            </Link>
            <Link 
              to="/nearretail/login"
              className="mobile-link-item"
              style={{ paddingLeft: '32px' }}
              onClick={() => setMobileMenuOpen(false)}
            >
              NearRetail Suite
            </Link>
          </div>
          <button
            className="mobile-cta-btn"
            onClick={() => { setMobileMenuOpen(false); onOpenConsultation(); }}
          >
            <MessageCircle size={20} /> Hubungi Konsultan NearTech
          </button>
        </div>
      )}
    </header>
  );
}
