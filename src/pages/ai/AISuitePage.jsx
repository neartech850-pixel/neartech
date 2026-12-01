import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, AudioLines, BarChart3,
  Bot, BrainCircuit, Database, FileText, GitBranch, GraduationCap,
  LockKeyhole, Mail, Menu, MessageCircle, MessagesSquare, PlugZap,
  ShieldCheck, Sparkles, Store, UtensilsCrossed, X,
} from 'lucide-react';
import LandingLogo from '../../components/LandingLogo';
import { companyInfo } from '../../data/companyData';
import { aiProductDemos, aiSuiteCapabilities, aiSuiteFlow, aiSuiteIndustries } from '../../data/aiSuite';
import useAiProducts from '../../hooks/useAiProducts';
import '../../App.css';
import '../Landing/blue-landing.css';
import './AISuitePage.css';

const productIcons = {
  'customer-service': MessagesSquare,
  'sales-assistant': BrainCircuit,
  'internal-assistant': Bot,
  'data-analyst': BarChart3,
};
const industryIcons = { retail: Store, school: GraduationCap, resto: UtensilsCrossed };
const capabilityIcons = [GitBranch, FileText, Database, ShieldCheck];
const heroImage = '/images/blue-ai/neartech-ai-hero-v1.webp';
const consultationUrl = 'https://wa.me/' + companyInfo.phoneRaw + '?text=' + encodeURIComponent('Halo Tim Neartech, saya ingin berkonsultasi mengenai NEAR AI Suite.');
const navigation = [
  ['Solusi AI', '#near-ai-solutions'],
  ['Demo Interaktif', '#near-ai-demo'],
  ['Industri', '#near-ai-industries'],
  ['Cara Kerja', '#near-ai-flow'],
];

function Eyebrow({ children, light = false }) {
  return <span className={'nt-eyebrow' + (light ? ' nt-eyebrow-light' : '')}><span aria-hidden="true" />{children}</span>;
}

export default function AISuitePage() {
  const products = useAiProducts();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState('customer-service');
  const [activePrompt, setActivePrompt] = useState(0);
  const [activeIndustry, setActiveIndustry] = useState('retail');
  const headerRef = useRef(null);
  const menuButtonRef = useRef(null);
  const selectedProduct = products.find((product) => product.slug === activeProduct) || products[0];
  const selectedIndustry = aiSuiteIndustries.find((industry) => industry.id === activeIndustry) || aiSuiteIndustries[0];
  const examples = aiProductDemos[selectedProduct?.slug] || aiProductDemos['customer-service'];
  const demo = examples[activePrompt] || examples[0];
  const SelectedProductIcon = productIcons[selectedProduct?.slug] || Bot;
  const IndustryIcon = industryIcons[selectedIndustry.id] || Store;

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const onPointerDown = (event) => {
      if (!headerRef.current?.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);
  const selectProduct = (slug) => {
    setActiveProduct(slug);
    setActivePrompt(0);
  };

  return <div className="nt-blue near-ai-suite">
    <a className="nt-skip" href="#near-ai-main">Langsung ke konten</a>
    <section className="nt-hero nt-panel near-ai-hero" id="near-ai-hero" aria-labelledby="near-ai-title">
      <img className="nt-hero-image" src={heroImage} alt="Robot putih dengan pencahayaan cyan dan biru" width="1536" height="1024" fetchPriority="high" />
      <div className="nt-hero-shade" aria-hidden="true" />
      <header className="nt-header nt-container" ref={headerRef}>
        <Link className="nt-brand nt-brand-light" to="/" aria-label="Neartech, kembali ke beranda"><LandingLogo decorative variant="dark" /></Link>
        <nav className={'nt-nav' + (menuOpen ? ' nt-nav-open' : '')} id="near-ai-navigation" aria-label="Navigasi NEAR AI Suite">
          {navigation.map(([label, href]) => <a key={href} href={href} onClick={closeMenu}>{label}</a>)}
          <Link className="near-ai-home-link" to="/" onClick={closeMenu}><ArrowLeft size={14} aria-hidden="true" />Beranda</Link>
          <a className="nt-nav-contact" href="#near-ai-contact" onClick={closeMenu}>Mari Bicara <ArrowUpRight size={16} aria-hidden="true" /></a>
        </nav>
        <button className="nt-menu-toggle" ref={menuButtonRef} type="button" aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'} aria-controls="near-ai-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={24} /> : <Menu size={24} />}</button>
      </header>
      <div className="nt-container nt-hero-content">
        <Eyebrow light>NEAR INTELLIGENCE PLATFORM</Eyebrow>
        <h1 id="near-ai-title">Satu platform.<br />Empat<br /><span>asisten AI.</span></h1>
        <p>Hubungkan layanan pelanggan, penjualan, pengetahuan internal, dan analisis data dengan konteks bisnis Anda.</p>
        <div className="nt-hero-actions">
          <a className="nt-button nt-button-blue" href="#near-ai-demo">Lihat Simulasi <ArrowUpRight size={18} aria-hidden="true" /></a>
          <a className="nt-hero-explore" href="#near-ai-solutions">Jelajahi Solusi <span><ArrowDown size={16} aria-hidden="true" /></span></a>
        </div>
        <div className="nt-hero-note"><div className="nt-industry-bubbles" aria-hidden="true">{Object.entries(productIcons).map(([slug, Icon]) => <span key={slug}><Icon size={17} /></span>)}</div><span>Peran yang berbeda.<br /><strong>Satu ekosistem cerdas.</strong></span></div>
      </div>
      <div className="nt-hero-bottom nt-container"><a href="#near-ai-solutions">EXPLORE THE POSSIBILITIES <ArrowDown size={13} aria-hidden="true" /></a><span>HUMAN IDEAS. INTELLIGENT POSSIBILITIES.</span></div>
    </section>

    <main id="near-ai-main" tabIndex={-1}>
      <section className="nt-section nt-container nt-ai near-ai-solutions" id="near-ai-solutions" aria-labelledby="near-ai-solutions-title">
        <div className="nt-ai-intro">
          <Eyebrow>NEAR AI SUITE</Eyebrow>
          <h2 id="near-ai-solutions-title">AI yang bekerja<br /><span>untuk bisnis Anda.</span></h2>
          <p>Empat asisten dengan peran berbeda, terhubung dalam satu platform. Temukan solusi yang sesuai dengan kebutuhan tim Anda.</p>
          <a className="nt-button nt-button-blue" href="#near-ai-demo">Coba Demo Interaktif <ArrowUpRight size={18} aria-hidden="true" /></a>
          <div className="nt-ai-signature" aria-hidden="true"><AudioLines size={38} strokeWidth={1.4} /><span>Intelligence, made practical.</span></div>
        </div>
        <div className="nt-ai-grid">{products.map((product, index) => {
          const Icon = productIcons[product.slug] || Bot;
          return <Link className="nt-product-card" key={product.slug} to={product.route_path}>
            <div className="nt-product-top"><span className="nt-product-icon"><Icon size={25} strokeWidth={1.6} aria-hidden="true" /></span><span>{String(index + 1).padStart(2, '0')}</span></div>
            <h3>{product.name}</h3><p>{product.card_description}</p>
            <span className="nt-product-link">Lihat fitur <ArrowUpRight size={18} aria-hidden="true" /></span>
          </Link>;
        })}</div>
      </section>

      <section className="nt-section near-ai-demo-section" id="near-ai-demo" aria-labelledby="near-ai-demo-title">
        <div className="nt-container">
          <div className="nt-split-heading"><div><Eyebrow>DEMO INTERAKTIF</Eyebrow><h2 id="near-ai-demo-title">Kenali cara kerja<br /><span>partner cerdas Anda.</span></h2></div><p>Pilih asisten dan contoh pertanyaan. Respons berikut adalah simulasi; ruang kerja sebenarnya memakai data yang Anda masukkan.</p></div>
          <div className="near-ai-demo-layout">
            <div className="near-ai-demo-picker" role="group" aria-label="Pilih produk AI">{products.map((product) => {
              const Icon = productIcons[product.slug] || Bot;
              const selected = product.slug === selectedProduct?.slug;
              return <button type="button" key={product.slug} className={selected ? 'is-active' : undefined} onClick={() => selectProduct(product.slug)} aria-pressed={selected} aria-controls="near-ai-demo-conversation">
                <span className="near-ai-picker-icon"><Icon size={22} strokeWidth={1.7} aria-hidden="true" /></span><span className="near-ai-picker-copy"><strong>{product.name}</strong><small>{product.tagline}</small></span><ArrowUpRight size={18} aria-hidden="true" />
              </button>;
            })}</div>
            <div className="near-ai-demo-panel">
              <div className="near-ai-demo-top"><span className="near-ai-demo-product"><span><SelectedProductIcon size={22} aria-hidden="true" /></span><strong>{selectedProduct?.name}</strong></span><span className="near-ai-demo-status"><span aria-hidden="true" />Simulasi produk</span></div>
              <div className="near-ai-demo-prompts" role="group" aria-label="Contoh pertanyaan">{examples.map((example, index) => <button type="button" key={example.prompt} className={activePrompt === index ? 'is-active' : undefined} onClick={() => setActivePrompt(index)} aria-pressed={activePrompt === index} aria-controls="near-ai-demo-conversation">{example.prompt}</button>)}</div>
              <div className="near-ai-demo-conversation" id="near-ai-demo-conversation" aria-live="polite" aria-atomic="true">
                <div className="near-ai-chat-line near-ai-chat-user"><span>Anda</span><p>{demo.prompt}</p></div>
                <div className="near-ai-chat-line near-ai-chat-answer"><span><Sparkles size={16} aria-hidden="true" />{selectedProduct?.name}</span><p>{demo.response}</p><small><FileText size={15} aria-hidden="true" />{demo.source}</small></div>
              </div>
              <Link className="near-ai-text-link" to={selectedProduct?.route_path || '/ai/customer-service'}>Pelajari {selectedProduct?.name} <ArrowUpRight size={17} aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
      </section>

      <section className="nt-section near-ai-industry-section" id="near-ai-industries" aria-labelledby="near-ai-industries-title">
        <div className="nt-container">
          <div className="nt-split-heading"><div><Eyebrow>SATU MESIN, BERBAGAI KONTEKS</Eyebrow><h2 id="near-ai-industries-title">Beda industri.<br /><span>Kecerdasan yang relevan.</span></h2></div><p>Empat asisten yang sama dapat memakai pengetahuan dan alur kerja berbeda. Jelajahi contoh penerapannya untuk produk Neartech.</p></div>
          <div className="near-ai-industry-tabs" role="group" aria-label="Pilih industri">{aiSuiteIndustries.map((industry) => {
            const Icon = industryIcons[industry.id] || Store;
            return <button type="button" key={industry.id} className={industry.id === activeIndustry ? 'is-active' : undefined} aria-pressed={industry.id === activeIndustry} aria-controls="near-ai-industry-results" onClick={() => setActiveIndustry(industry.id)}><Icon size={19} aria-hidden="true" />{industry.name}</button>;
          })}</div>
          <div className="near-ai-industry-results" id="near-ai-industry-results" aria-live="polite" aria-atomic="true">
            <div className="near-ai-industry-intro"><span className="near-ai-industry-art" aria-hidden="true"><IndustryIcon size={62} strokeWidth={1.1} /></span><Eyebrow light>CONTOH PENERAPAN</Eyebrow><h3>{selectedIndustry.name}</h3><p>{selectedIndustry.description}</p><span className="near-ai-industry-note"><Sparkles size={17} aria-hidden="true" />Disesuaikan dengan konteks bisnis Anda.</span></div>
            <div className="near-ai-industry-grid">{selectedIndustry.examples.map((example) => {
              const product = products.find((item) => item.name === example.product);
              const Icon = productIcons[product?.slug] || Bot;
              return <article key={example.product}><span className="nt-product-icon"><Icon size={22} strokeWidth={1.6} aria-hidden="true" /></span><h4>{example.product}</h4><p>{example.task}</p><blockquote>&ldquo;{example.question}&rdquo;</blockquote></article>;
            })}</div>
          </div>
        </div>
      </section>

      <section className="nt-section nt-container nt-process near-ai-flow-section" id="near-ai-flow" aria-labelledby="near-ai-flow-title">
        <div className="nt-split-heading"><div><Eyebrow>CARA KERJA</Eyebrow><h2 id="near-ai-flow-title">Dari pertanyaan,<br /><span>ke langkah yang terarah.</span></h2></div><p>Fondasi yang sama, dengan sumber data dan izin akses yang mengikuti tujuan masing-masing asisten.</p></div>
        <ol className="nt-process-grid near-ai-flow">{aiSuiteFlow.map((step, index) => <li className="nt-process-step" key={step.title}><div className="nt-process-line"><span>{String(index + 1).padStart(2, '0')}</span><ArrowRight size={18} aria-hidden="true" /></div><h3>{step.title}</h3><p>{step.description}</p></li>)}</ol>
      </section>

      <section className="nt-services nt-panel nt-section near-ai-capabilities-section" aria-labelledby="near-ai-capabilities-title">
        <div className="nt-container">
          <div className="nt-centered-heading"><Eyebrow light>FONDASI PLATFORM</Eyebrow><h2 id="near-ai-capabilities-title">Saling terhubung.<br /><span>Tetap dalam kendali.</span></h2><p>Komponen pendukung yang menjadi arah pengembangan keempat ruang kerja AI.</p></div>
          <div className="near-ai-capabilities">{aiSuiteCapabilities.map((capability, index) => {
            const Icon = capabilityIcons[index] || ShieldCheck;
            return <article key={capability.title}><span className="near-ai-capability-icon"><Icon size={28} strokeWidth={1.4} aria-hidden="true" /></span><h3>AI {capability.title}</h3><p>{capability.description}</p></article>;
          })}</div>
          <div className="near-ai-controls">
            <article><PlugZap size={27} strokeWidth={1.5} aria-hidden="true" /><div><h3>Integrasi sesuai kebutuhan</h3><p>Website, aplikasi bisnis, database, API, dan kanal pesan dapat dihubungkan melalui integrasi yang disiapkan untuk organisasi Anda.</p></div></article>
            <article><LockKeyhole size={27} strokeWidth={1.5} aria-hidden="true" /><div><h3>Keamanan dan kendali</h3><p>Hak akses, sumber jawaban, log aktivitas, dan persetujuan manusia perlu diterapkan sebelum AI mengambil tindakan atau mengakses data penting.</p></div></article>
          </div>
        </div>
      </section>

      <section className="nt-contact nt-panel near-ai-final" id="near-ai-contact" aria-labelledby="near-ai-final-title">
        <div className="nt-contact-orbit" aria-hidden="true"><span /><span /><span /><Sparkles /></div>
        <div className="nt-container nt-contact-content"><Eyebrow light>YOUR NEXT CHAPTER STARTS HERE</Eyebrow><h2 id="near-ai-final-title">Partner AI Anda,<br /><span>dimulai dari percakapan.</span></h2><p>Ceritakan proses dan data yang ingin Anda hubungkan. Mari rancang penerapan AI yang sesuai dengan organisasi Anda.</p><div className="nt-contact-actions"><a className="nt-button nt-button-white" href={consultationUrl} target="_blank" rel="noopener noreferrer">Konsultasi Gratis <ArrowUpRight size={19} aria-hidden="true" /></a><a className="nt-contact-email" href={'mailto:' + companyInfo.email}><Mail size={17} aria-hidden="true" />Kirim Email</a></div><span className="nt-contact-note"><ShieldCheck size={15} aria-hidden="true" />Mulai dari kebutuhan yang paling penting bagi tim Anda.</span></div>
      </section>
    </main>

    <footer className="nt-footer nt-container">
      <div className="nt-footer-main">
        <div className="nt-footer-brand"><Link className="nt-brand" to="/" aria-label="Neartech, kembali ke beranda"><LandingLogo decorative variant="light" /></Link><p>Lebih dekat dengan teknologi.<br />Lebih jauh membawa bisnis Anda.</p><div className="nt-socials"><a href={consultationUrl} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Neartech"><MessageCircle size={18} /></a><a href={'mailto:' + companyInfo.email} aria-label="Email Neartech"><Mail size={18} /></a></div></div>
        <div><h3>Solusi AI</h3>{products.map((product) => <Link key={product.slug} to={product.route_path}>{product.name}</Link>)}</div>
        <div><h3>Jelajahi</h3><a href="#near-ai-demo">Demo Interaktif</a><a href="#near-ai-industries">Solusi Industri</a><a href="#near-ai-flow">Cara Kerja</a><Link to="/">Halaman Awal <ArrowUpRight size={13} aria-hidden="true" /></Link></div>
        <div><h3>Mari Terhubung</h3><a href={'mailto:' + companyInfo.email}>{companyInfo.email}</a><a href={'tel:+' + companyInfo.phoneRaw}>{companyInfo.phone}</a><a href="#near-ai-contact">Konsultasi Kebutuhan</a></div>
      </div>
      <div className="nt-footer-bottom"><span>© {new Date().getFullYear()} {companyInfo.legalName}. All rights reserved.</span><span>Made for a smarter tomorrow. <span aria-hidden="true">↗</span></span></div>
    </footer>
  </div>;
}
