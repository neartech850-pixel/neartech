import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, AudioLines, BarChart3,
  Bot, BrainCircuit, Check, ChevronDown, Code2, GraduationCap, HeartPulse,
  Mail, Menu, MessageCircle, MessagesSquare, Network, Settings2,
  ShieldCheck, Sparkles, Store, UtensilsCrossed, X,
} from 'lucide-react';
import LandingLogo from '../../components/LandingLogo';
import SuiteDetailModal from '../../components/SuiteDetailModal';
import NearChatWidget from '../../components/chat/NearChatWidget';
import { companyInfo, suites } from '../../data/companyData';
import useAiProducts from '../../hooks/useAiProducts';
import { solutionDetails } from './solutionDetails';
import '../../App.css';
import './blue-landing.css';

const heroImage = '/images/blue-ai/neartech-ai-hero-v1.webp';
const networkImage = '/images/blue-ai/neartech-ai-network-v1.webp';
const navigation = [
  ['Beranda', '#hero'], ['Tentang', '#tentang-kami'], ['Layanan', '#solusi'],
  ['Produk AI', '#produk-ai'], ['Industri', '#industri'],
];
const applications = [
  { name: 'NearSchool', path: '/nearschool/login', icon: GraduationCap, label: 'Manajemen sekolah' },
  { name: 'NearClinic', path: '/nearclinic/login', icon: HeartPulse, label: 'Operasional klinik' },
  { name: 'NearResto', path: '/nearresto/login', icon: UtensilsCrossed, label: 'Restoran & F&B' },
  { name: 'NearRetail', path: '/nearretail/login', icon: Store, label: 'Toko & retail' },
];
const services = [
  { title: 'AI Solutions', icon: BrainCircuit, description: 'Hadirkan asisten cerdas untuk pelanggan, penjualan, dan produktivitas tim Anda.', detail: solutionDetails.ai, tag: 'Intelligence that works' },
  { title: 'Business Automation', icon: Settings2, description: 'Bebaskan tim dari proses berulang. Hubungkan alur kerja agar bisnis berjalan lebih efisien.', detail: solutionDetails.automation, tag: 'Less manual. More impact.' },
  { title: 'Software Solutions', icon: Code2, description: 'Website, aplikasi, dan sistem digital yang dirancang mengikuti cara bisnis Anda bekerja.', detail: solutionDetails.software, tag: 'Built for your business' },
  { title: 'Data & Intelligence', icon: BarChart3, description: 'Temukan cerita di balik data. Ambil langkah berikutnya dengan informasi yang lebih jelas.', detail: solutionDetails.data, tag: 'From data to decisions' },
];
const productIcons = { 'customer-service': MessagesSquare, 'sales-assistant': BrainCircuit, 'internal-assistant': Bot, 'data-analyst': BarChart3 };
const industries = [
  { suite: suites[0], icon: GraduationCap, image: '/images/blue-ai/neartech-industry-school-v1.webp', label: 'EDUCATION', description: 'Dari penerimaan siswa sampai rapor digital. Satu ekosistem untuk sekolah modern.', tags: ['Akademik', 'LMS', 'Pembayaran'] },
  { suite: suites[2], icon: UtensilsCrossed, image: '/images/blue-ai/neartech-industry-resto-v1.webp', label: 'FOOD & BEVERAGE', description: 'Pesanan, dapur, dan kasir saling terhubung. Fokus menyajikan pengalaman terbaik.', tags: ['POS', 'QR Ordering', 'Kitchen'] },
  { suite: suites[3], icon: Store, image: '/images/blue-ai/neartech-industry-retail-v1.webp', label: 'RETAIL & COMMERCE', description: 'Kelola transaksi, stok, dan performa toko dalam satu sistem yang terintegrasi.', tags: ['Inventory', 'Transaksi', 'Analytics'] },
  { suite: suites[1], icon: HeartPulse, image: '/images/blue-ai/neartech-industry-clinic-v1.webp', label: 'HEALTHCARE', description: 'Operasional klinik lebih tertata, dari antrean pasien hingga rekam medis elektronik.', tags: ['Rekam Medis', 'Antrean', 'Farmasi'] },
];
const process = [
  { name: 'Discover', description: 'Mulai dari memahami tantangan dan tujuan bisnis Anda.' },
  { name: 'Design', description: 'Rancang pengalaman dan solusi yang paling sesuai.' },
  { name: 'Build', description: 'Wujudkan ide menjadi sistem yang siap digunakan.' },
  { name: 'Integrate', description: 'Hubungkan dengan alur kerja dan sistem yang ada.' },
  { name: 'Improve', description: 'Evaluasi dan kembangkan bersama bisnis Anda.' },
];

function Eyebrow({ children, light = false }) {
  return <span className={`nt-eyebrow${light ? ' nt-eyebrow-light' : ''}`}><span aria-hidden="true" />{children}</span>;
}

export default function BlueLanding() {
  const products = useAiProducts();
  const [menuOpen, setMenuOpen] = useState(false);
  const [appsOpen, setAppsOpen] = useState(false);
  const [activeDetail, setActiveDetail] = useState(null);
  const [showTop, setShowTop] = useState(false);
  const appMenuRef = useRef(null);
  const rootRef = useRef(null);
  const appsButtonRef = useRef(null);
  const menuButtonRef = useRef(null);
  const consultationUrl = (topic = '') => `https://wa.me/${companyInfo.phoneRaw}?text=${encodeURIComponent(`Halo Tim Neartech, saya ingin berkonsultasi mengenai ${topic || 'solusi digital untuk bisnis saya'}.`)}`;

  useEffect(() => {
    const onPointer = (event) => {
      if (!appMenuRef.current?.contains(event.target)) setAppsOpen(false);
    };
    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      if (appsOpen) { setAppsOpen(false); appsButtonRef.current?.focus(); }
      else if (menuOpen) { setMenuOpen(false); menuButtonRef.current?.focus(); }
    };
    const onScroll = () => setShowTop(window.scrollY > 700);
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
    };
  }, [appsOpen, menuOpen]);

  useEffect(() => {
    if (!rootRef.current || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const elements = rootRef.current.querySelectorAll('[data-reveal]');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('nt-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    elements.forEach((element) => { element.classList.add('nt-will-reveal'); observer.observe(element); });
    return () => { observer.disconnect(); elements.forEach((element) => element.classList.remove('nt-will-reveal')); };
  }, []);

  const closeNavigation = () => { setMenuOpen(false); setAppsOpen(false); };
  const openDetail = (detail) => setActiveDetail({ ...detail, color: '#1763ef' });
  const scrollTop = () => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });

  return <div className="nt-blue" ref={rootRef}>
    <a className="nt-skip" href="#main-content">Langsung ke konten</a>
    <section className="nt-hero nt-panel" id="hero" aria-labelledby="nt-hero-title">
      <img className="nt-hero-image" src={heroImage} alt="Robot putih dengan detail mekanis dan pencahayaan biru" width="1536" height="1024" fetchPriority="high" />
      <div className="nt-hero-shade" aria-hidden="true" />
      <header className="nt-header nt-container">
        <a className="nt-brand nt-brand-light" href="#hero" aria-label="Neartech, kembali ke beranda"><LandingLogo decorative variant="dark" /></a>
        <nav className={`nt-nav${menuOpen ? ' nt-nav-open' : ''}`} id="nt-navigation" aria-label="Navigasi utama">
          {navigation.map(([label, href], index) => <a className={index === 0 ? 'nt-nav-current' : undefined} key={href} href={href} onClick={closeNavigation}>{label}</a>)}
          <div className="nt-app-menu" ref={appMenuRef}>
            <button className="nt-app-toggle" ref={appsButtonRef} type="button" aria-expanded={appsOpen} aria-controls="nt-applications" onClick={() => setAppsOpen(!appsOpen)}>Aplikasi <ChevronDown size={14} aria-hidden="true" /></button>
            {appsOpen && <div className="nt-app-dropdown" id="nt-applications">
              <span className="nt-dropdown-label">WORK SMARTER WITH NEARTECH</span>
              {applications.map(({ name, path, icon: Icon, label }) => <Link key={path} to={path} onClick={closeNavigation}><span className="nt-app-icon"><Icon size={21} aria-hidden="true" /></span><span><strong>{name}</strong><small>{label}</small></span><ArrowUpRight size={16} aria-hidden="true" /></Link>)}
            </div>}
          </div>
          <a className="nt-nav-contact" href="#kontak" onClick={closeNavigation}>Mari Bicara <ArrowUpRight size={16} aria-hidden="true" /></a>
        </nav>
        <button className="nt-menu-toggle" ref={menuButtonRef} type="button" aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'} aria-controls="nt-navigation" aria-expanded={menuOpen} onClick={() => { setMenuOpen(!menuOpen); setAppsOpen(false); }}>{menuOpen ? <X size={24} /> : <Menu size={24} />}</button>
      </header>
      <div className="nt-container nt-hero-content">
        <Eyebrow light>SMARTER TECH. BETTER BUSINESS.</Eyebrow>
        <h1 id="nt-hero-title">AI untuk bisnis<br />yang terus<br /><span>bertumbuh.</span></h1>
        <p>Kami menghubungkan teknologi, AI, dan ide besar Anda.<br className="nt-desktop-break" /> Untuk cara kerja yang lebih cerdas dan bisnis yang melesat.</p>
        <div className="nt-hero-actions"><a className="nt-button nt-button-blue" href={consultationUrl()} target="_blank" rel="noopener noreferrer">Mulai Konsultasi <ArrowUpRight size={18} aria-hidden="true" /></a><a className="nt-hero-explore" href="#solusi">Jelajahi Solusi <span><ArrowDown size={16} aria-hidden="true" /></span></a></div>
        <div className="nt-hero-note"><div className="nt-industry-bubbles" aria-hidden="true">{applications.map(({ name, icon: Icon }) => <span key={name}><Icon size={17} /></span>)}</div><span>Berbagai industri.<br /><strong>Satu partner teknologi.</strong></span></div>
      </div>
      <div className="nt-hero-bottom nt-container"><a href="#tentang-kami">SCROLL TO EXPLORE <ArrowDown size={13} aria-hidden="true" /></a><span>BUILT FOR PEOPLE. POWERED BY TECHNOLOGY.</span></div>
    </section>

    <main id="main-content" tabIndex={-1}>
      <section className="nt-about nt-section nt-container" id="tentang-kami" aria-labelledby="nt-about-title">
        <div className="nt-about-art" data-reveal>
          <img className="nt-about-main" src={networkImage} alt="Tangan robot putih menyentuh jaringan kecerdasan buatan berwarna biru" width="1122" height="1402" loading="lazy" />
          <div className="nt-art-tag"><Sparkles size={18} aria-hidden="true" /><span>Human ideas.<br /><strong>Intelligent possibilities.</strong></span></div>
          <div className="nt-about-detail"><img src={heroImage} alt="Detail wajah robot AI Neartech" width="1536" height="1024" loading="lazy" /><span><span aria-hidden="true" />THE FUTURE IS NEAR.</span></div>
          <div className="nt-about-cross" aria-hidden="true">+</div>
        </div>
        <div className="nt-about-copy" data-reveal>
          <Eyebrow>TENTANG NEARTECH</Eyebrow>
          <h2 id="nt-about-title">Ubah potensi menjadi<br /><span>kemajuan nyata.</span></h2>
          <p>Teknologi terbaik dimulai dari memahami manusia di balik bisnisnya. Neartech membantu Anda menyederhanakan proses, menghubungkan data, dan membuka peluang baru melalui solusi digital dan AI.</p>
          <ul className="nt-about-features">
            <li><span><Check size={14} strokeWidth={3} aria-hidden="true" /></span><div><strong>Dirancang untuk kebutuhan Anda</strong><p>Solusi yang mengikuti bisnis Anda, dari ide hingga implementasi.</p></div></li>
            <li><span><Check size={14} strokeWidth={3} aria-hidden="true" /></span><div><strong>Terhubung, lebih sederhana</strong><p>Satukan sistem dan alur kerja dalam ekosistem yang terintegrasi.</p></div></li>
            <li><span><Check size={14} strokeWidth={3} aria-hidden="true" /></span><div><strong>Tumbuh bersama, selangkah lebih jauh</strong><p>Pendampingan dan pengembangan seiring kebutuhan bisnis.</p></div></li>
          </ul>
          <a className="nt-button nt-button-blue" href="#proses">Kenali Cara Kerja Kami <ArrowUpRight size={18} aria-hidden="true" /></a>
        </div>
      </section>

      <section className="nt-services nt-panel nt-section" id="solusi" aria-labelledby="nt-services-title">
        <div className="nt-container">
          <div className="nt-centered-heading" data-reveal><Eyebrow light>LAYANAN KAMI</Eyebrow><h2 id="nt-services-title">Solusi yang tepat.<br /><span>Dampak yang nyata.</span></h2><p>Dari tantangan sehari-hari hingga langkah besar berikutnya.</p></div>
          <div className="nt-services-grid">{services.map(({ title, icon: Icon, description, detail, tag }, index) => <article className={`nt-service-card${index === 0 ? ' nt-service-featured' : ''}`} key={title} data-reveal>
            <div className="nt-service-top"><span>0{index + 1}</span><ArrowUpRight size={19} aria-hidden="true" /></div>
            <p>{description}</p><div className="nt-service-icon"><Icon size={42} strokeWidth={1.15} aria-hidden="true" /></div>
            <span className="nt-service-tag">{tag}</span><h3>{title}</h3>
            <button type="button" onClick={() => openDetail(detail)} aria-label={`Pelajari ${title}`}>Pelajari solusi <ArrowRight size={16} aria-hidden="true" /></button>
          </article>)}</div>
          <div className="nt-services-foot"><span><Network size={17} aria-hidden="true" />Satu ekosistem. Kemungkinan tanpa batas.</span><a href="#kontak">Temukan solusi Anda <ArrowUpRight size={16} aria-hidden="true" /></a></div>
        </div>
      </section>

      <section className="nt-ai nt-section nt-container" id="produk-ai" aria-labelledby="nt-ai-title">
        <div className="nt-ai-intro" data-reveal><Eyebrow>NEAR AI SUITE</Eyebrow><h2 id="nt-ai-title">Kenalkan partner<br /><span>cerdas tim Anda.</span></h2><p>Empat asisten AI. Satu tujuan: memberi tim Anda lebih banyak ruang untuk hal yang berarti.</p><Link className="nt-button nt-button-blue" to="/ai">Jelajahi NEAR AI <ArrowUpRight size={18} aria-hidden="true" /></Link><div className="nt-ai-signature" aria-hidden="true"><AudioLines size={38} strokeWidth={1.4} /><span>Intelligence, made practical.</span></div></div>
        <div className="nt-ai-grid">{products.map((product, index) => { const Icon = productIcons[product.slug] || Bot; return <Link className="nt-product-card" to={product.route_path} key={product.slug} data-reveal><div className="nt-product-top"><span className="nt-product-icon"><Icon size={25} strokeWidth={1.6} aria-hidden="true" /></span><span>0{index + 1}</span></div><h3>{product.name}</h3><p>{product.card_description}</p><span className="nt-product-link">Kenali asisten Anda <ArrowUpRight size={18} aria-hidden="true" /></span></Link>; })}</div>
      </section>

      <section className="nt-industries nt-section" id="industri" aria-labelledby="nt-industries-title"><div className="nt-container">
        <div className="nt-split-heading" data-reveal><div><Eyebrow>SOLUSI INDUSTRI</Eyebrow><h2 id="nt-industries-title">Beda industri.<br /><span>Semangat inovasi yang sama.</span></h2></div><p>Ekosistem digital yang memahami kebutuhan spesifik bisnis Anda. Temukan solusi yang paling dekat dengan cara Anda bekerja.</p></div>
        <div className="nt-industry-grid">{industries.map(({ suite, icon: Icon, image, label, description, tags }) => <article className="nt-industry-card" key={suite.id} id={suite.id} data-reveal><div className="nt-industry-image"><img src={image} alt={`Ilustrasi solusi ${suite.name}`} width="1024" height="1024" loading="lazy" /><span className="nt-industry-label">{label}</span><span className="nt-industry-symbol"><Icon size={24} strokeWidth={1.6} aria-hidden="true" /></span></div><div className="nt-industry-copy"><h3>{suite.name}</h3><p>{description}</p><div className="nt-industry-tags">{tags.map((tag) => <span key={tag}>{tag}</span>)}</div><div className="nt-industry-actions"><button type="button" onClick={() => openDetail(suite)}>Detail solusi <ArrowUpRight size={16} aria-hidden="true" /></button><Link to={`/${suite.id}/login`} aria-label={`Coba demo ${suite.name}`}>Coba Demo <ArrowRight size={15} aria-hidden="true" /></Link></div></div></article>)}</div>
        <p className="nt-demo-caption">Demo produk untuk menjelajahi fitur dan alur kerja. Implementasi disesuaikan dengan kebutuhan Anda.</p>
      </div></section>

      <section className="nt-process nt-section nt-container" id="proses" aria-labelledby="nt-process-title"><div className="nt-split-heading" data-reveal><div><Eyebrow>CARA KAMI BEKERJA</Eyebrow><h2 id="nt-process-title">Ide besar Anda.<br /><span>Langkah nyata bersama.</span></h2></div><p>Kolaborasi yang terbuka dari percakapan pertama hingga solusi bekerja dan terus berkembang.</p></div><div className="nt-process-grid">{process.map((step, index) => <article key={step.name} className="nt-process-step" data-reveal><div className="nt-process-line"><span>0{index + 1}</span><ArrowRight size={18} aria-hidden="true" /></div><h3>{step.name}</h3><p>{step.description}</p></article>)}</div></section>

      <section className="nt-contact nt-panel" id="kontak" aria-labelledby="nt-contact-title"><div className="nt-contact-orbit" aria-hidden="true"><span /><span /><span /><Sparkles /></div><div className="nt-container nt-contact-content" data-reveal><Eyebrow light>YOUR NEXT CHAPTER STARTS HERE</Eyebrow><h2 id="nt-contact-title">Masa depan bisnis Anda<br />dimulai dari <span>percakapan.</span></h2><p>Ceritakan tantangan Anda. Mari temukan kemungkinan barunya bersama.</p><div className="nt-contact-actions"><a className="nt-button nt-button-white" href={consultationUrl()} target="_blank" rel="noopener noreferrer">Konsultasi Gratis <ArrowUpRight size={19} aria-hidden="true" /></a><a className="nt-contact-email" href={`mailto:${companyInfo.email}`}><Mail size={17} aria-hidden="true" />Kirim Email</a></div><span className="nt-contact-note"><ShieldCheck size={15} aria-hidden="true" />Mulai dengan diskusi kebutuhan bisnis Anda.</span></div></section>
    </main>

    <footer className="nt-footer nt-container"><div className="nt-footer-main"><div className="nt-footer-brand"><a className="nt-brand" href="#hero" aria-label="Neartech, kembali ke beranda"><LandingLogo decorative variant="light" /></a><p>Lebih dekat dengan teknologi.<br />Lebih jauh membawa bisnis Anda.</p><div className="nt-socials"><a href={consultationUrl()} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Neartech"><MessageCircle size={18} /></a><a href={`mailto:${companyInfo.email}`} aria-label="Email Neartech"><Mail size={18} /></a></div></div><div><h3>Solusi</h3>{services.map((service) => <a key={service.title} href="#solusi">{service.title}</a>)}<Link to="/ai">NEAR AI Suite <ArrowUpRight size={13} aria-hidden="true" /></Link></div><div><h3>Ekosistem</h3>{applications.map((app) => <Link key={app.name} to={app.path}>{app.name}</Link>)}</div><div><h3>Mari Terhubung</h3><a href="#tentang-kami">Tentang Neartech</a><a href="#proses">Cara Kami Bekerja</a><a href={`mailto:${companyInfo.email}`}>{companyInfo.email}</a><a href={`tel:+${companyInfo.phoneRaw}`}>{companyInfo.phone}</a></div></div><div className="nt-footer-bottom"><span>© {new Date().getFullYear()} {companyInfo.legalName}. All rights reserved.</span><span>Made for a smarter tomorrow. <span aria-hidden="true">↗</span></span></div></footer>
    {showTop && <button className="nt-scroll-top" type="button" aria-label="Kembali ke atas" onClick={scrollTop}><ArrowUp size={19} /></button>}
    <NearChatWidget />
    <SuiteDetailModal suite={activeDetail} onClose={() => setActiveDetail(null)} onBookDemo={(topic) => window.open(consultationUrl(topic), '_blank', 'noopener,noreferrer')} />
  </div>;
}
