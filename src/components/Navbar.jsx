import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';
import './NavbarDropdown.css';

const sections = [
  { label: 'Tentang Kami', href: '#tentang-kami' },
  { label: 'Solusi', href: '#solusi' },
  { label: 'Proses', href: '#proses' },
  { label: 'Roadmap', href: '#roadmap' },
];

const products = [
  { label: 'NearSchool Suite', href: '#nearschool' },
  { label: 'NearClinic Suite', href: '#nearclinic' },
  { label: 'NearResto Suite', href: '#nearresto' },
  { label: 'NearRetail Suite', href: '#nearretail' },
];

const applications = [
  { label: 'NearSchool', path: '/nearschool/login' },
  { label: 'NearClinic', path: '/nearclinic/login' },
  { label: 'NearResto', path: '/nearresto/login' },
  { label: 'NearRetail', path: '/nearretail/login' },
];

const groups = [
  { id: 'jelajahi', label: 'Jelajahi', items: sections },
  { id: 'produk', label: 'Produk Kami', items: products },
  { id: 'aplikasi', label: 'Buka Aplikasi', items: applications },
];

export default function Navbar({ onOpenConsultation }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState(null);
  const navRef = useRef(null);
  const toggleRef = useRef(null);

  useEffect(() => {
    if (!menuOpen && !openGroup) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setOpenGroup(null);
        if (menuOpen) toggleRef.current?.focus();
      }
    };
    const onPointerDown = (event) => {
      if (!navRef.current?.contains(event.target)) {
        setMenuOpen(false);
        setOpenGroup(null);
      }
    };
    const onScroll = () => {
      setMenuOpen(false);
      setOpenGroup(null);
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('scroll', onScroll);
    };
  }, [menuOpen, openGroup]);

  const goToSection = (event, href) => {
    event.preventDefault();
    setMenuOpen(false);
    setOpenGroup(null);
    document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="cover-nav" ref={navRef}>
      <div className="cover-nav-inner">
        <a className="cover-nav-brand" href="#hero" onClick={(event) => goToSection(event, '#hero')} aria-label="Neartech, kembali ke awal">
          <BrandLogo variant="dark" size="large" />
          <span className="cover-nav-tagline">Empowering Businesses Through Technology</span>
        </a>

        <nav className={`cover-nav-menu${menuOpen ? ' is-open' : ''}`} id="cover-nav-menu" aria-label="Navigasi utama">
          {groups.map(({ id, label, items }) => (
            <div className="cover-nav-group" key={id}>
              <button
                className="cover-nav-group-toggle"
                type="button"
                aria-expanded={openGroup === id}
                aria-controls={`cover-nav-${id}`}
                onClick={() => setOpenGroup((current) => current === id ? null : id)}
              >
                {label}<ChevronDown size={16} aria-hidden="true" />
              </button>
              <div className="cover-nav-dropdown" id={`cover-nav-${id}`} hidden={openGroup !== id}>
                {items.map(({ label: itemLabel, href, path }) => path ? (
                  <Link key={path} to={path} onClick={() => { setMenuOpen(false); setOpenGroup(null); }}>{itemLabel}</Link>
                ) : (
                  <a key={href} href={href} onClick={(event) => goToSection(event, href)}>{itemLabel}</a>
                ))}
              </div>
            </div>
          ))}
          <button className="cover-nav-cta" type="button" onClick={() => { setMenuOpen(false); setOpenGroup(null); onOpenConsultation(); }}>
            Konsultasi Gratis
          </button>
        </nav>

        <button
          className="cover-nav-toggle"
          ref={toggleRef}
          type="button"
          aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          aria-controls="cover-nav-menu"
          aria-expanded={menuOpen}
          onClick={() => { setMenuOpen((open) => !open); setOpenGroup(null); }}
        >
          {menuOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>
    </header>
  );
}
