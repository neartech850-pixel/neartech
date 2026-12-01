import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, ArrowUp, BarChart3, Bot, BrainCircuit, BriefcaseBusiness,
  ChevronDown, CircleHelp, Clock3, Code2, Database, GraduationCap, HeartPulse,
  Mail, Menu, MessageCircle, MessagesSquare, Moon, Network,
  Settings2, ShieldCheck, Sparkles, Store, Sun, UtensilsCrossed, X,
} from 'lucide-react';
import HeaderShowcase from './HeaderShowcase';
import LandingLogo from '../../components/LandingLogo';
import { solutionDetails } from './solutionDetails';
import SuiteDetailModal from '../../components/SuiteDetailModal';
import { companyInfo, suites } from '../../data/companyData';
import { aiProductPresentation } from '../../data/aiProducts';
import useAiProducts from '../../hooks/useAiProducts';
import '../../App.css';
import './retro-reference.css';

const navigation = [
  { label: 'Home', href: '#hero' },
  { label: 'Solutions', href: '#solusi' },
  { label: 'Industries', href: '#industri' },
  { label: 'Case Studies', href: '#demo' },
  { label: 'About', href: '#tentang-kami' },
];

const applications = [
  { label: 'NearSchool', path: '/nearschool/login', icon: GraduationCap },
  { label: 'NearClinic', path: '/nearclinic/login', icon: HeartPulse },
  { label: 'NearResto', path: '/nearresto/login', icon: UtensilsCrossed },
  { label: 'NearRetail', path: '/nearretail/login', icon: Store },
];

const challenges = [
  { icon: Clock3, title: 'Proses masih manual', text: 'Pekerjaan berulang memakan banyak waktu.', tone: 'purple' },
  { icon: Database, title: 'Data tersebar', text: 'Banyak tempat dan tidak terintegrasi.', tone: 'blue' },
  { icon: MessagesSquare, title: 'Customer service', text: 'Kewalahan menjawab pertanyaan.', tone: 'violet' },
  { icon: Settings2, title: 'Banyak pekerjaan', text: 'Repetitif yang bisa diotomatisasi.', tone: 'mint' },
  { icon: BarChart3, title: 'Sulit mendapatkan', text: 'Insight dari data bisnis.', tone: 'sky' },
  { icon: Network, title: 'Sistem terpisah', text: 'Belum saling terhubung.', tone: 'indigo' },
];

const solutionCards = [
  { icon: BrainCircuit, title: 'AI Solutions', tone: 'purple', text: 'Manfaatkan AI untuk meningkatkan produktivitas, pelayanan, dan pengambilan keputusan.', detail: solutionDetails.ai },
  { icon: Settings2, title: 'Business Automation', tone: 'mint', text: 'Otomatisasi proses bisnis untuk mengurangi pekerjaan manual dan meningkatkan efisiensi.', detail: solutionDetails.automation },
  { icon: Code2, title: 'Software Solutions', tone: 'blue', text: 'Bangun sistem digital yang sesuai dengan kebutuhan bisnis Anda.', detail: solutionDetails.software },
  { icon: BarChart3, title: 'Data & Intelligence', tone: 'orange', text: 'Ubah data menjadi insight berharga untuk keputusan bisnis yang lebih baik.', detail: solutionDetails.data },
];

const aiProductIcons = {
  'customer-service': MessagesSquare,
  'sales-assistant': BrainCircuit,
  'internal-assistant': Bot,
  'data-analyst': BarChart3,
};

const industries = [
  { suite: suites[0], icon: GraduationCap, image: '/images/landing-industry-school-user.png', summary: 'Digital ecosystem untuk sekolah modern.', status: 'Preview / Concept' },
  { suite: suites[2], icon: UtensilsCrossed, image: '/images/landing-industry-resto-user.png', summary: 'Digital operating system untuk restoran & bisnis F&B.', status: 'Preview / Concept' },
  { suite: suites[3], icon: Store, image: '/images/landing-industry-retail-user.png', summary: 'Solusi untuk bisnis retail dan distributor.', status: 'Demo tersedia' },
  { suite: suites[1], icon: HeartPulse, image: '/images/landing-industry-clinic-user.png', summary: 'Digital solution untuk klinik dan layanan kesehatan.', status: 'Demo tersedia' },
];

const demos = [
  { title: 'NearSchool Suite (Demo)', image: '/images/nearschool-mockup-sharp.png', description: 'Sistem terpadu untuk manajemen sekolah.', tags: ['PPDB', 'Absensi', 'Perpustakaan'], path: '/nearschool/login', tone: 'blue' },
  { title: 'NearResto (Demo)', image: '/images/nearresto-dashboard.svg', description: 'Sistem digital untuk operasional restoran yang lebih efisien.', tags: ['QR Ordering', 'POS', 'Kitchen'], path: '/nearresto/login', tone: 'orange' },
  { title: 'Retail Dashboard (Demo)', image: '/images/nearretail-dashboard.svg', description: 'Dashboard bisnis dengan insight berbasis data.', tags: ['Analytics', 'Inventory'], path: '/nearretail/login', tone: 'sky' },
  { title: 'NearClinic Suite (Demo)', image: '/images/nearclinic-dashboard.svg', description: 'Kelola jadwal dokter, kunjungan, dan antrean pasien dalam satu sistem.', tags: ['Jadwal Dokter', 'Kunjungan', 'Antrean'], path: '/nearclinic/login', tone: 'mint' },
];

const steps = [
  { title: 'Discover', text: 'Kami memahami bisnis dan masalah Anda.' },
  { title: 'Design', text: 'Kami merancang solusi yang sesuai kebutuhan.' },
  { title: 'Build', text: 'Software, AI, dan automation dikembangkan.' },
  { title: 'Integrate', text: 'Terhubung dengan sistem yang sudah digunakan.' },
  { title: 'Improve', text: 'Menggunakan data untuk terus meningkatkan sistem.' },
];

const processArtwork = [
  'process-robot-discover-v4.webp',
  'process-robot-design-v4.webp',
  'process-robot-build-v4.webp',
  'process-robot-integrate-v4.webp',
  'process-robot-improve-v4.webp',
];

function SectionHeading({ id, title, description, link, href }) {
  return <div className="lp-section-heading"><div><h2 id={id}>{title}</h2><p>{description}</p></div>{link && <a className="lp-section-link" href={href}>{link} <ArrowRight size={16} aria-hidden="true" /></a>}</div>;
}

export default function Landing() {
  const aiProducts = useAiProducts();
  const [theme, setTheme] = useState(() => {
    try { return window.localStorage.getItem('neartech-landing-theme') === 'dark' ? 'dark' : 'light'; }
    catch { return 'light'; }
  });
  const [menuOpen, setMenuOpen] = useState(false);
  const [appsOpen, setAppsOpen] = useState(false);
  const [activeSuiteModal, setActiveSuiteModal] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const appMenuRef = useRef(null);
  const landingRef = useRef(null);

  useEffect(() => {
    try { window.localStorage.setItem('neartech-landing-theme', theme); }
    catch { /* Browsing without storage still allows switching themes. */ }
  }, [theme]);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 600);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useLayoutEffect(() => {
    const root = landingRef.current;
    if (!root || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const selectors = [
      '.lp-challenges .lp-centered-heading', '.lp-challenges .lp-challenge-card', '.lp-challenge-summary',
      '.lp-solutions .lp-section-heading', '.lp-solution-card',
      '.lp-ai-intro', '.lp-ai-card',
      '.lp-industries .lp-section-heading', '.lp-industry-card',
      '.lp-demos .lp-section-heading', '.lp-demo-card',
      '.lp-process .lp-section-heading', '.lp-process-step', '.lp-process-mobile-visual',
      '.lp-about-copy', '.lp-about-visual',
      '.lp-contact-layout > div', '.lp-contact-layout > ul',
      '.lp-footer-main',
    ];
    const targets = Array.from(root.querySelectorAll(selectors.join(', ')));
    targets.forEach((element) => {
      const index = Array.prototype.indexOf.call(element.parentElement.children, element);
      element.style.setProperty('--lp-reveal-delay', `${Math.min(index, 3) * 70}ms`);
      element.classList.add('lp-reveal');
    });

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -32px 0px' });
    targets.forEach((element) => observer.observe(element));

    return () => {
      observer.disconnect();
      targets.forEach((element) => {
        element.classList.remove('lp-reveal', 'is-visible');
        element.style.removeProperty('--lp-reveal-delay');
      });
    };
  }, []);

  useEffect(() => {
    const root = landingRef.current;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!root || !('IntersectionObserver' in window) || reducedMotion.matches) return undefined;

    const specs = [
      ['.lp-challenges', [['.lp-centered-heading', 30], ['.lp-challenge-card', 52], ['.lp-challenge-summary', 24]]],
      ['.lp-solutions', [['.lp-section-heading', 30], ['.lp-solution-card', 48]]],
      ['.lp-ai', [['.lp-ai-intro', 28], ['.lp-ai-card', 42]]],
      ['.lp-industries', [['.lp-section-heading', 30], ['.lp-industry-card', 50]]],
      ['.lp-demos', [['.lp-section-heading', 30], ['.lp-demo-card', 50]]],
      ['.lp-process', [['.lp-section-heading', 30], ['.lp-process-step', 50], ['.lp-process-mobile-visual', 38]]],
      ['.lp-about', [['.lp-about-copy', 26], ['.lp-about-visual', 46], ['.lp-mission-card', -24]]],
      ['.lp-contact-section', [['.lp-contact-layout > div', 28], ['.lp-contact-layout > ul', 42]]],
      ['.lp-footer', [['.lp-footer-main', 24]]],
    ];
    const sections = specs.map(([sectionSelector, targets]) => {
      const section = root.querySelector(sectionSelector);
      if (!section) return null;
      const layers = targets.flatMap(([selector, distance]) => Array.from(section.querySelectorAll(selector), (element, index) => {
        element.setAttribute('data-lp-parallax', '');
        return { element, distance, depth: 0.82 + (index % 3) * 0.18 };
      }));
      return { section, layers, visible: true };
    }).filter(Boolean);

    let frameId = 0;
    const update = () => {
      frameId = 0;
      if (reducedMotion.matches) return;
      const viewportHeight = window.innerHeight;
      const mobileScale = window.innerWidth <= 760 ? 0.82 : 1;
      sections.filter(({ visible }) => visible).forEach(({ section, layers }) => {
        const rect = section.getBoundingClientRect();
        const progress = Math.min(Math.max((viewportHeight - rect.top) / (viewportHeight + rect.height), 0), 1);
        layers.forEach(({ element, distance, depth }) => {
          const offset = (0.5 - progress) * distance * depth * mobileScale;
          element.style.setProperty('--lp-parallax-y', `${offset.toFixed(2)}px`);
        });
      });
    };
    const requestUpdate = () => {
      if (!reducedMotion.matches && !frameId) frameId = window.requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const group = sections.find(({ section }) => section === entry.target);
        if (group) group.visible = entry.isIntersecting;
      });
      requestUpdate();
    }, { rootMargin: '180px 0px' });
    sections.forEach(({ section }) => observer.observe(section));
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    const onMotionChange = () => {
      if (reducedMotion.matches) {
        if (frameId) window.cancelAnimationFrame(frameId);
        frameId = 0;
        sections.forEach(({ layers }) => layers.forEach(({ element }) => element.style.setProperty('--lp-parallax-y', '0px')));
      } else requestUpdate();
    };
    reducedMotion.addEventListener('change', onMotionChange);
    requestUpdate();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      reducedMotion.removeEventListener('change', onMotionChange);
      if (frameId) window.cancelAnimationFrame(frameId);
      sections.forEach(({ layers }) => layers.forEach(({ element }) => {
        element.removeAttribute('data-lp-parallax');
        element.style.removeProperty('--lp-parallax-y');
      }));
    };
  }, []);

  useEffect(() => {
    const onPointerDown = (event) => {
      if (!appMenuRef.current?.contains(event.target)) setAppsOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setAppsOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const openConsultation = (topic = '') => {
    const message = topic ? `Halo Tim NearTech, saya ingin berkonsultasi mengenai ${topic}.` : 'Halo Tim NearTech, saya ingin berkonsultasi mengenai solusi digital NearTech.';
    window.open(`https://wa.me/${companyInfo.phoneRaw}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  };

  return <div className={`app-root lp lp-retro${theme === 'dark' ? ' is-dark-mode' : ''}`} data-theme={theme} ref={landingRef}>
    <header className="lp-header"><div className="lp-header-inner">
      <a className="lp-brand" href="#hero" aria-label="Neartech, kembali ke awal"><LandingLogo decorative /></a>
      <nav className={`lp-nav${menuOpen ? ' is-open' : ''}`} id="lp-nav" aria-label="Navigasi utama">
        {navigation.map((item) => <a key={item.href} href={item.href} onClick={() => { setMenuOpen(false); setAppsOpen(false); }}>{item.label}</a>)}
        <div className="lp-app-menu" ref={appMenuRef}>
          <button className="lp-app-toggle" type="button" aria-expanded={appsOpen} aria-controls="lp-app-dropdown" onClick={() => setAppsOpen((open) => !open)}>Buka Aplikasi <ChevronDown size={15} aria-hidden="true" /></button>
          {appsOpen && <div className="lp-app-dropdown" id="lp-app-dropdown">
            {applications.map((app) => {
              const Icon = app.icon;
              return <Link key={app.path} to={app.path} onClick={() => { setAppsOpen(false); setMenuOpen(false); }}><span className="lp-app-icon" aria-hidden="true"><Icon size={20} strokeWidth={1.8} /></span><span className="lp-app-label">{app.label}</span><span className="lp-app-indicator" aria-hidden="true">+</span></Link>;
            })}
          </div>}
        </div>
        <button className="lp-contact-button" type="button" onClick={() => { setMenuOpen(false); setAppsOpen(false); openConsultation(); }}>Contact Us</button>
      </nav>
      <div className="lp-header-controls">
        <div className="lp-theme-switch" role="group" aria-label="Tema tampilan">
          <button type="button" aria-label="Light mode" aria-pressed={theme === 'light'} className={theme === 'light' ? 'is-active' : ''} onClick={() => setTheme('light')}><Sun size={15} aria-hidden="true" /><span>Light</span></button>
          <button type="button" aria-label="Dark mode" aria-pressed={theme === 'dark'} className={theme === 'dark' ? 'is-active' : ''} onClick={() => setTheme('dark')}><Moon size={15} aria-hidden="true" /><span>Dark</span></button>
        </div>
        <button className="lp-menu-toggle" type="button" aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'} aria-controls="lp-nav" aria-expanded={menuOpen} onClick={() => { setMenuOpen(!menuOpen); setAppsOpen(false); }}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button>
      </div>
    </div></header>

    <main className="main-content">
      <HeaderShowcase darkMode={theme === 'dark'} onOpenConsultation={() => openConsultation()} onOpenSoftware={() => document.querySelector('#solusi')?.scrollIntoView({ behavior: 'smooth' })} />

      <section className="lp-section lp-challenges" aria-labelledby="lp-challenges-title"><div className="lp-container">
        <div className="lp-centered-heading"><h2 id="lp-challenges-title">Masalah Bisnis yang Sering Dihadapi</h2><p>Bisnis Anda masih menghadapi hal-hal seperti ini?</p></div>
        <div className="lp-challenge-grid">{challenges.map(({ icon: Icon, title, text, tone }) => <article className="lp-challenge-card" key={title}><span className={`lp-icon lp-icon-${tone}`}><Icon size={23} strokeWidth={2.2} /></span><h3>{title}</h3><p>{text}</p></article>)}</div>
        <p className="lp-challenge-summary"><span>Neartech</span> membantu mengubah proses tersebut<br />menjadi sistem digital yang lebih terintegrasi.</p>
      </div></section>

      <section className="lp-section lp-solutions" id="solusi" aria-labelledby="lp-solutions-title"><div className="lp-container">
        <SectionHeading id="lp-solutions-title" title="Our Solutions" description="Solusi lengkap untuk membantu bisnis Anda tumbuh lebih cepat dan efisien." />
        <div className="lp-solutions-grid">{solutionCards.map(({ icon: Icon, title, text, tone, detail }) => <article className="lp-solution-card" key={title}>
          <span className={`lp-icon lp-icon-${tone}`}><Icon size={27} strokeWidth={2} /></span><h3>{title}</h3><p>{text}</p>
          <ul>{detail.moduleDetails.map((item) => <li key={item.title}>{item.title}</li>)}</ul>
          <button type="button" className="lp-text-button" onClick={() => setActiveSuiteModal(detail)}>Pelajari Lebih Lanjut <ArrowRight size={16} /></button>
        </article>)}</div>
      </div></section>

      <section className="lp-section lp-ai" aria-labelledby="lp-ai-title"><div className="lp-container lp-ai-layout">
        <div className="lp-ai-intro"><span className="lp-ai-kicker">NEAR AI SUITE</span><h2 id="lp-ai-title">AI That Works<br />for Your Business</h2><p>Satu platform dengan empat asisten AI untuk layanan pelanggan, penjualan, pengetahuan internal, dan analisis data.</p><Link className="lp-light-button" to="/ai">Jelajahi NEAR AI Suite <ArrowRight size={17} /></Link></div>
        <div className="lp-ai-grid" id="lp-ai-products">{aiProducts.map((product) => {
          const Icon = aiProductIcons[product.slug] || Bot;
          const presentation = aiProductPresentation[product.slug] || { tone: 'blue' };
          return <Link className="lp-ai-card" key={product.slug} to={product.route_path} aria-label={'Jelajahi ' + product.name}>
            <span className={'lp-icon lp-icon-' + presentation.tone}><Icon size={24} /></span>
            <span className="lp-ai-card-copy"><strong>{product.name}</strong><small>{product.card_description}</small><span className="lp-ai-explore">Jelajahi <ArrowRight size={16} /></span></span>
          </Link>;
        })}</div>
      </div></section>

      <section className="lp-section lp-industries" id="industri" aria-labelledby="lp-industries-title"><div className="lp-container">
        <SectionHeading id="lp-industries-title" title="Industry Solutions" description="Solusi khusus untuk berbagai industri, dengan pendekatan yang fleksibel dan dapat disesuaikan dengan kebutuhan bisnis Anda." link="Lihat Semua Industri" href="#lp-industry-grid" />
        <div className="lp-industry-grid" id="lp-industry-grid">{industries.map(({ suite, icon: Icon, image, summary, status }) => <article className="lp-industry-card" key={suite.id} id={suite.id}>
          <div className="lp-industry-image"><img src={image} alt={`Ilustrasi industri ${suite.name}`} loading="lazy" /><span className="lp-industry-icon" style={{ '--suite-color': suite.color }}><Icon size={20} /></span></div>
          <div className="lp-industry-copy"><h3>{suite.name}</h3><p>{summary}</p><div className="lp-industry-bottom"><span style={{ '--suite-color': suite.color }}>{status}</span><button type="button" onClick={() => setActiveSuiteModal(suite)} aria-label={`Lihat detail ${suite.name}`}><ArrowRight size={18} /></button></div></div>
        </article>)}</div>
      </div></section>

      <section className="lp-section lp-demos" id="demo" aria-labelledby="lp-demos-title"><div className="lp-container">
        <SectionHeading id="lp-demos-title" title="Case Studies & Demos" description="Lihat contoh bagaimana teknologi kami dapat membantu berbagai jenis bisnis." link="Lihat Semua" href="#lp-demo-grid" />
        <div className="lp-demo-grid" id="lp-demo-grid">{demos.map((demo) => <article className="lp-demo-card" key={demo.title}>
          <div className="lp-demo-image"><img src={demo.image} alt={`Pratinjau ${demo.title}`} loading="lazy" /></div>
          <div className="lp-demo-copy"><h3><span className={`lp-demo-dot lp-demo-dot-${demo.tone}`} />{demo.title}</h3><p>{demo.description}</p><div className="lp-demo-bottom"><div className="lp-demo-tags">{demo.tags.map((tag) => <span key={tag}>{tag}</span>)}</div><Link to={demo.path} aria-label={`Buka ${demo.title}`}><ArrowRight size={18} /></Link></div></div>
        </article>)}</div>
      </div></section>

      <section className="lp-section lp-process" id="proses" aria-labelledby="lp-process-title"><div className="lp-container">
        <SectionHeading id="lp-process-title" title="How We Work" description="Proses kolaborasi kami untuk menghadirkan solusi terbaik bagi bisnis Anda." link="Lihat Detail Proses" href="#lp-process-steps" />
        <div className="lp-process-steps" id="lp-process-steps">{steps.map((step, index) => <article className="lp-process-step" key={step.title}><div className="lp-process-artwork" aria-hidden="true"><img src={`/images/retro/${processArtwork[index]}`} alt="" width="1536" height="1024" loading="lazy" /></div><span className="lp-step-number">{String(index + 1).padStart(2, '0')}</span><h3>{step.title}</h3><p>{step.text}</p></article>)}</div>
        <div className="lp-process-mobile-visual"><img src="/images/hero-team-landscape.png" alt="Tim berkolaborasi menyusun solusi digital" loading="lazy" /><div className="lp-process-mobile-caption"><span className="lp-process-caption-icon"><Network size={15} /></span><strong>Kolaborasi untuk solusi terbaik</strong><span className="lp-process-caption-icon"><BriefcaseBusiness size={15} /></span></div></div>
      </div></section>

      <section className="lp-section lp-about" id="tentang-kami" aria-labelledby="lp-about-title"><div className="lp-container lp-about-layout"><div className="lp-about-copy"><h2 id="lp-about-title">About Neartech</h2><p>Kami adalah tim yang percaya bahwa teknologi dapat membantu bisnis menjadi lebih efisien, adaptif, dan siap menghadapi masa depan.</p><a className="lp-primary-button" href="#kontak">Tentang Kami <ArrowRight size={17} /></a></div><div className="lp-about-visual"><img src="/images/meeting.png" alt="Tim Neartech berdiskusi dan berkolaborasi" loading="lazy" /><div className="lp-mission-card"><span className="lp-icon lp-icon-blue"><BriefcaseBusiness size={20} /></span><span><strong>Our Mission</strong><small>Membantu bisnis tumbuh melalui teknologi dan AI.</small></span></div></div></div></section>

      <section className="lp-contact-section" id="kontak" aria-labelledby="lp-contact-title"><div className="lp-container lp-contact-layout"><div><span>Punya proses bisnis yang masih manual?</span><h2 id="lp-contact-title">Tell Us Your Problem.<br />We'll Find the Technology.</h2><p>Ceritakan masalah bisnis Anda kepada kami. Tim Neartech akan membantu menemukan solusi yang paling sesuai.</p><button className="lp-light-button" type="button" onClick={() => openConsultation()}>Konsultasi Gratis <ArrowRight size={17} /></button></div><ul><li><CircleHelp size={19} />Konsultasi tanpa biaya</li><li><ShieldCheck size={19} />Analisis kebutuhan bisnis</li><li><Sparkles size={19} />Rekomendasi solusi terbaik</li></ul></div></section>
    </main>

    <footer className="lp-footer"><div className="lp-container lp-footer-main"><div className="lp-footer-brand"><LandingLogo /><p>Technology & AI Solutions for Modern Business</p></div><div><h3>Solutions</h3><a href="#solusi">AI Solutions</a><a href="#solusi">Automation</a><a href="#solusi">Software Solutions</a><a href="#solusi">Data & Intelligence</a></div><div><h3>Industries</h3><a href="#nearschool">Education</a><a href="#nearresto">F&B</a><a href="#nearretail">Retail</a><a href="#nearclinic">Healthcare</a></div><div><h3>Company</h3><a href="#tentang-kami">About Us</a><a href="#proses">How We Work</a><a href="#kontak">Contact</a></div><div className="lp-footer-social"><a href={`https://wa.me/${companyInfo.phoneRaw}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Neartech"><MessageCircle size={19} /></a><a href={`mailto:${companyInfo.email}`} aria-label="Email Neartech"><Mail size={19} /></a></div></div><div className="lp-container lp-footer-bottom">© {new Date().getFullYear()} Neartech. All rights reserved.</div></footer>
    {showScrollTop && <button className="lp-scroll-top" type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Kembali ke atas"><ArrowUp size={20} /></button>}
    <SuiteDetailModal suite={activeSuiteModal} onClose={() => setActiveSuiteModal(null)} onBookDemo={openConsultation} />
  </div>;
}
