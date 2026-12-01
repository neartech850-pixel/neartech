import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, BarChart3, Bot, BrainCircuit, Check,
  FileText, Menu, MessagesSquare, Moon, Sun, X,
} from 'lucide-react';
import '../App.css';
import LandingLogo from '../components/LandingLogo';
import { companyInfo } from '../data/companyData';
import { aiProductPresentation } from '../data/aiProducts';
import { aiProductGuides } from '../data/aiProductGuides';
import { aiProductDemos } from '../data/aiSuite';
import useAiProducts from '../hooks/useAiProducts';
import './Landing/retro-reference.css';
import './AIProductPage.css';

const productIcons = {
  'customer-service': MessagesSquare,
  'sales-assistant': BrainCircuit,
  'internal-assistant': Bot,
  'data-analyst': BarChart3,
};
const productArtwork = {
  'customer-service': 'process-robot-discover-v4.webp',
  'sales-assistant': 'process-robot-design-v4.webp',
  'internal-assistant': 'process-robot-integrate-v4.webp',
  'data-analyst': 'process-robot-improve-v4.webp',
};

export default function AIProductPage() {
  const { slug } = useParams();
  const [demoIndex, setDemoIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    try { return window.localStorage.getItem('neartech-landing-theme') === 'dark' ? 'dark' : 'light'; }
    catch { return 'light'; }
  });
  const products = useAiProducts();
  const product = products.find((item) => item.slug === slug);
  const pageClassName = 'app-root lp lp-retro ai-product-page' + (theme === 'dark' ? ' is-dark-mode' : '');

  useEffect(() => {
    try { window.localStorage.setItem('neartech-landing-theme', theme); }
    catch { /* Theme switching remains available without browser storage. */ }
  }, [theme]);

  if (!product) {
    return <main className={pageClassName} data-theme={theme}><section className="lp-section ai-product-not-found">
      <div className="lp-container">
        <h1>Solusi AI tidak ditemukan</h1>
        <Link className="lp-primary-button" to="/ai">Kembali ke NEAR AI Suite</Link>
      </div>
    </section></main>;
  }

  const Icon = productIcons[product.slug] || Bot;
  const presentation = aiProductPresentation[product.slug] || { tone: 'blue' };
  const guide = aiProductGuides[product.slug];
  const demoExamples = aiProductDemos[product.slug] || [];
  const demo = demoExamples[demoIndex] || demoExamples[0];
  const message = 'Halo Tim NearTech, saya ingin mengetahui lebih lanjut tentang ' + product.name + '.';
  const consultationUrl = 'https://wa.me/' + companyInfo.phoneRaw + '?text=' + encodeURIComponent(message);

  return <div className={pageClassName} data-theme={theme}>
    <header className="lp-header ai-product-header" onKeyDown={(event) => {
      if (event.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        event.currentTarget.querySelector('.lp-menu-toggle')?.focus();
      }
    }}>
      <div className="lp-header-inner">
        <Link className="lp-brand" to="/" aria-label="Neartech, kembali ke halaman awal"><LandingLogo decorative /></Link>
        <nav className={'lp-nav' + (menuOpen ? ' is-open' : '')} id="ai-product-navigation" aria-label="Navigasi produk AI">
          {demo && <a href="#ai-product-demo" onClick={() => setMenuOpen(false)}>Demo</a>}
          {guide && <a href="#ai-product-how" onClick={() => setMenuOpen(false)}>Cara kerja</a>}
          {guide && <a href="#ai-product-capabilities" onClick={() => setMenuOpen(false)}>Fitur</a>}
          <Link to="/ai" onClick={() => setMenuOpen(false)}><ArrowLeft size={15} aria-hidden="true" /> NEAR AI Suite</Link>
          <a className="lp-contact-button" href={consultationUrl} target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>Konsultasi</a>
        </nav>
        <div className="lp-header-controls">
          <div className="lp-theme-switch" role="group" aria-label="Tema tampilan">
            <button type="button" aria-label="Light mode" aria-pressed={theme === 'light'} className={theme === 'light' ? 'is-active' : ''} onClick={() => setTheme('light')}><Sun size={15} aria-hidden="true" /><span>Light</span></button>
            <button type="button" aria-label="Dark mode" aria-pressed={theme === 'dark'} className={theme === 'dark' ? 'is-active' : ''} onClick={() => setTheme('dark')}><Moon size={15} aria-hidden="true" /><span>Dark</span></button>
          </div>
          <button className="lp-menu-toggle" type="button" aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'} aria-controls="ai-product-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
      </div>
    </header>

    <main className="main-content">
      <section className="lp-retro-hero ai-product-hero" aria-labelledby="ai-product-title">
        <div className="lp-container ai-product-hero-layout">
          <div className="ai-product-copy">
            <span className="ai-product-eyebrow"><span className={'lp-icon lp-icon-' + presentation.tone}><Icon size={22} aria-hidden="true" /></span> SOLUSI AI NEARTECH</span>
            <h1 id="ai-product-title">AI <span>{product.name.replace(/^AI\s+/, '')}</span></h1>
            <p className="ai-product-tagline">{product.tagline}</p>
            <p className="ai-product-description">{product.description}</p>
            <div className="ai-product-actions">
              <a className="lp-primary-button" href={consultationUrl} target="_blank" rel="noreferrer">Minta Demo <ArrowRight size={18} aria-hidden="true" /></a>
            </div>
          </div>
          <div className="ai-product-hero-aside">
            <div className="ai-product-art" aria-hidden="true"><img src={'/images/retro/' + (productArtwork[product.slug] || 'process-robot-improve-v4.webp')} alt="" width="1536" height="1024" fetchPriority="high" /></div>
            <aside className="ai-product-example">
              <span className="ai-product-example-label"><Icon size={16} aria-hidden="true" /> Contoh penggunaan</span>
              <p>{product.example}</p>
              <div className="ai-product-audience"><strong>Cocok untuk</strong><span>{product.target}</span></div>
            </aside>
          </div>
        </div>
        <svg className="lp-retro-wave" viewBox="0 0 1440 45" preserveAspectRatio="none" aria-hidden="true"><path d="M-5 20 Q40 45 85 20 T175 20 T265 20 T355 20 T445 20 T535 20 T625 20 T715 20 T805 20 T895 20 T985 20 T1075 20 T1165 20 T1255 20 T1345 20 T1435 20 L1445 50 H-5Z" /></svg>
      </section>

      {demo && <section className="lp-section ai-product-demo" id="ai-product-demo" aria-labelledby="ai-product-demo-title">
        <div className="lp-container ai-product-demo-layout">
          <div>
            <div className="ai-product-section-heading">
              <span className="ai-product-section-kicker">Simulasi interaktif</span>
              <h2 id="ai-product-demo-title">Coba contoh {product.name}</h2>
              <p>Pilih pertanyaan untuk melihat gambaran respons. Ini adalah simulasi dengan data ilustratif, bukan jawaban langsung dari ruang kerja Anda.</p>
            </div>
            <div className="ai-product-demo-choices" role="group" aria-label="Pilih contoh pertanyaan">
              {demoExamples.map((example, index) => <button type="button" key={example.prompt} className={demo === example ? 'is-active' : ''} aria-pressed={demo === example} onClick={() => setDemoIndex(index)}>{example.prompt}<ArrowRight size={17} aria-hidden="true" /></button>)}
            </div>
          </div>
          <div className="ai-product-demo-panel">
            <div className="ai-product-demo-top"><span><span /> Simulasi produk</span><strong>{product.name}</strong></div>
            <div className="ai-product-demo-response" aria-live="polite" aria-atomic="true">
              <div className="ai-product-demo-question"><span>Anda</span><p>{demo.prompt}</p></div>
              <div className="ai-product-demo-answer"><span>{product.name} · simulasi</span><p>{demo.response}</p><small><FileText size={14} aria-hidden="true" /> Sumber contoh: {demo.source}</small></div>
            </div>
            <a className="ai-product-text-link" href={consultationUrl} target="_blank" rel="noreferrer">Minta Demo <ArrowRight size={16} aria-hidden="true" /></a>
          </div>
        </div>
      </section>}

      {guide && <>
        <section className="lp-section ai-product-how" id="ai-product-how" aria-labelledby="ai-product-how-title">
          <div className="lp-container">
            <div className="ai-product-section-heading">
              <span className="ai-product-section-kicker">Cara kerja</span>
              <h2 id="ai-product-how-title">Bagaimana {product.name} membantu?</h2>
              <p>{guide.introduction}</p>
            </div>
            <ol className="ai-product-flow">
              {guide.flow.map((step, index) => <li key={step}>
                <span className="ai-product-flow-number">{String(index + 1).padStart(2, '0')}</span>
                <span>{step}</span>
              </li>)}
            </ol>
          </div>
        </section>

        <section className="lp-section ai-product-features" id="ai-product-capabilities" aria-labelledby="ai-product-capabilities-title">
          <div className="lp-container">
            <div className="ai-product-section-heading">
              <span className="ai-product-section-kicker">Cakupan solusi</span>
              <h2 id="ai-product-capabilities-title">Yang dapat dibantu</h2>
            </div>
            <div className="ai-product-capabilities">
              {guide.capabilities.map((capability) => <article className="ai-product-capability" key={capability.title}>
                <span className="lp-icon" aria-hidden="true"><Check size={24} /></span>
                <h3>{capability.title}</h3>
                <p>{capability.text}</p>
              </article>)}
            </div>
          </div>
        </section>

        <section className="lp-section ai-product-scenario" aria-labelledby="ai-product-scenario-title">
          <div className="lp-container">
            <div className="ai-product-section-heading">
              <span className="ai-product-section-kicker">Contoh penerapan</span>
              <h2 id="ai-product-scenario-title">{guide.scenarioTitle}</h2>
              <p>{guide.scenarioIntro}</p>
            </div>
            <div className="ai-product-scenario-list">
              {guide.scenarioItems.map((item, index) => <div className="ai-product-scenario-item" key={item.label + '-' + index}>
                <span>{item.label}</span>
                <p>{item.text}</p>
              </div>)}
            </div>
            <p className="ai-product-principle">{guide.principle}</p>
          </div>
        </section>
      </>}

      <section className="lp-contact-section ai-product-final" aria-labelledby="ai-product-final-title">
        <div className="lp-container ai-product-final-layout">
          <div><span>LANGKAH SELANJUTNYA</span><h2 id="ai-product-final-title">Siap menggunakan {product.name}?</h2><p>Ceritakan kebutuhan dan sumber data bisnis Anda. Tim NearTech membantu menentukan penerapan yang sesuai.</p></div>
          <a className="lp-light-button" href={consultationUrl} target="_blank" rel="noreferrer">Diskusikan Kebutuhan Anda <ArrowRight size={18} aria-hidden="true" /></a>
        </div>
      </section>
    </main>

    <footer className="lp-footer ai-product-footer"><div className="lp-container">
      <div className="ai-product-footer-main">
        <div><Link to="/" aria-label="Neartech, halaman awal"><LandingLogo decorative /></Link><p>Software, AI, dan Automation untuk bisnis Anda.</p></div>
        <Link className="ai-product-text-link" to="/ai"><ArrowLeft size={16} aria-hidden="true" /> Kembali ke NEAR AI Suite</Link>
      </div>
      <div className="lp-footer-bottom">© {new Date().getFullYear()} {companyInfo.legalName}. All rights reserved.</div>
    </div></footer>
  </div>;
}
