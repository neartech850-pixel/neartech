import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, BarChart3, Bot, BrainCircuit, CheckCircle2,
  Database, FileText, GitBranch, LockKeyhole, MessagesSquare, PlugZap, ShieldCheck,
} from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { companyInfo } from '../../data/companyData';
import { aiProductPresentation } from '../../data/aiProducts';
import { aiProductDemos, aiSuiteCapabilities, aiSuiteFlow, aiSuiteIndustries } from '../../data/aiSuite';
import useAiProducts from '../../hooks/useAiProducts';
import './AISuitePage.css';

const productIcons = {
  'customer-service': MessagesSquare,
  'sales-assistant': BrainCircuit,
  'internal-assistant': Bot,
  'data-analyst': BarChart3,
};
const capabilityIcons = [GitBranch, FileText, Database, ShieldCheck];
const consultationUrl = `https://wa.me/${companyInfo.phoneRaw}?text=${encodeURIComponent('Halo Tim NearTech, saya ingin berkonsultasi mengenai NEAR AI Suite.')}`;

export default function AISuitePage() {
  const products = useAiProducts();
  const [activeProduct, setActiveProduct] = useState('customer-service');
  const [activePrompt, setActivePrompt] = useState(0);
  const [activeIndustry, setActiveIndustry] = useState('retail');
  const selectedProduct = products.find((product) => product.slug === activeProduct) || products[0];
  const selectedIndustry = aiSuiteIndustries.find((industry) => industry.id === activeIndustry) || aiSuiteIndustries[0];
  const demo = aiProductDemos[selectedProduct?.slug]?.[activePrompt] || aiProductDemos['customer-service'][0];

  const selectProduct = (slug) => {
    setActiveProduct(slug);
    setActivePrompt(0);
  };

  return <main className="near-ai-suite">
    <header className="near-ai-header">
      <Link to="/" aria-label="Kembali ke NearTech"><BrandLogo variant="dark" /></Link>
      <nav aria-label="Navigasi NEAR AI Suite">
        <a href="#near-ai-solutions">Solusi</a>
        <a href="#near-ai-demo">Demo</a>
        <a href="#near-ai-industries">Industri</a>
        <Link to="/"><ArrowLeft size={16} /> NearTech</Link>
      </nav>
    </header>

    <div className="near-ai-content">
      <section className="near-ai-hero" aria-labelledby="near-ai-title">
        <div className="near-ai-hero-copy">
          <span className="near-ai-kicker">NEAR INTELLIGENCE PLATFORM</span>
          <h1 id="near-ai-title">Satu Platform.<br />Empat Asisten AI.</h1>
          <p>NEAR AI Suite menghubungkan asisten layanan, penjualan, pengetahuan internal, dan analisis data dengan konteks organisasi Anda.</p>
          <div className="near-ai-hero-actions">
            <a className="near-ai-button near-ai-button-light" href="#near-ai-demo">Lihat simulasi <ArrowRight size={18} /></a>
            <a className="near-ai-hero-link" href="#near-ai-solutions">Jelajahi empat solusi <ArrowRight size={17} /></a>
          </div>
        </div>
        <div className="near-ai-hero-grid" id="near-ai-solutions">
          {products.map((product) => {
            const Icon = productIcons[product.slug] || Bot;
            const tone = aiProductPresentation[product.slug]?.tone || 'blue';
            return <Link className="near-ai-solution-card" data-tone={tone} key={product.slug} to={product.route_path}>
              <span className="near-ai-solution-icon"><Icon size={25} strokeWidth={2} /></span>
              <span className="near-ai-solution-copy"><strong>{product.name}</strong><small>{product.card_description}</small><span>Lihat fitur <ArrowRight size={17} /></span></span>
            </Link>;
          })}
        </div>
      </section>

      <section className="near-ai-section" id="near-ai-demo" aria-labelledby="near-ai-demo-title">
        <div className="near-ai-heading"><span>DEMO INTERAKTIF</span><h2 id="near-ai-demo-title">Lihat cara kerja tiap asisten</h2><p>Pilih produk dan contoh pertanyaan. Respons berikut adalah simulasi untuk menggambarkan alur; ruang kerja sebenarnya memakai data yang Anda masukkan.</p></div>
        <div className="near-ai-demo-layout">
          <div className="near-ai-demo-picker" role="group" aria-label="Pilih produk AI">
            {products.map((product) => {
              const Icon = productIcons[product.slug] || Bot;
              return <button type="button" key={product.slug} className={product.slug === selectedProduct?.slug ? 'is-active' : ''} onClick={() => selectProduct(product.slug)} aria-pressed={product.slug === selectedProduct?.slug}>
                <Icon size={21} /><span><strong>{product.name}</strong><small>{product.tagline}</small></span><ArrowRight size={17} />
              </button>;
            })}
          </div>
          <div className="near-ai-demo-panel">
            <div className="near-ai-demo-top"><span className="near-ai-demo-status"><span /> Simulasi produk</span><strong>{selectedProduct?.name}</strong></div>
            <div className="near-ai-demo-prompts" role="group" aria-label="Contoh pertanyaan">
              {(aiProductDemos[selectedProduct?.slug] || []).map((example, index) => <button type="button" key={example.prompt} className={activePrompt === index ? 'is-active' : ''} onClick={() => setActivePrompt(index)} aria-pressed={activePrompt === index}>{example.prompt}</button>)}
            </div>
            <div className="near-ai-chat-line near-ai-chat-user"><span>Anda</span><p>{demo.prompt}</p></div>
            <div className="near-ai-chat-line near-ai-chat-answer"><span>{selectedProduct?.name}</span><p>{demo.response}</p><small><FileText size={14} /> {demo.source}</small></div>
            <Link className="near-ai-text-link" to={selectedProduct?.route_path || '/ai/customer-service'}>Pelajari {selectedProduct?.name} <ArrowRight size={17} /></Link>
          </div>
        </div>
      </section>

      <section className="near-ai-section near-ai-industry-section" id="near-ai-industries" aria-labelledby="near-ai-industries-title">
        <div className="near-ai-heading"><span>SATU MESIN, BERBAGAI KONTEKS</span><h2 id="near-ai-industries-title">AI untuk produk NearTech</h2><p>Empat jenis asisten yang sama dapat memakai pengetahuan dan alur kerja berbeda untuk setiap industri. Contoh di bawah menggambarkan kemungkinan penerapannya.</p></div>
        <div className="near-ai-industry-tabs" role="group" aria-label="Pilih industri">
          {aiSuiteIndustries.map((industry) => <button type="button" key={industry.id} className={industry.id === activeIndustry ? 'is-active' : ''} aria-pressed={industry.id === activeIndustry} onClick={() => setActiveIndustry(industry.id)}>{industry.name}</button>)}
        </div>
        <div className="near-ai-industry-intro"><h3>{selectedIndustry.name}</h3><p>{selectedIndustry.description}</p></div>
        <div className="near-ai-industry-grid">
          {selectedIndustry.examples.map((example) => <article key={example.product}><h4>{example.product}</h4><p>{example.task}</p><blockquote>“{example.question}”</blockquote></article>)}
        </div>
      </section>

      <section className="near-ai-section" aria-labelledby="near-ai-flow-title">
        <div className="near-ai-heading"><span>CARA KERJA</span><h2 id="near-ai-flow-title">Dari pertanyaan ke tindakan yang terkendali</h2><p>Asisten berbagi fondasi yang sama, tetapi sumber data dan izin aksesnya mengikuti tujuan masing-masing.</p></div>
        <ol className="near-ai-flow">{aiSuiteFlow.map((step, index) => <li key={step.title}><span>{String(index + 1).padStart(2, '0')}</span><h3>{step.title}</h3><p>{step.description}</p></li>)}</ol>
      </section>

      <section className="near-ai-section near-ai-capabilities-section" aria-labelledby="near-ai-capabilities-title">
        <div className="near-ai-heading"><span>FONDASI PLATFORM</span><h2 id="near-ai-capabilities-title">Kemampuan pendukung</h2><p>Komponen berikut menjadi arah pengembangan untuk menyatukan keempat ruang kerja AI.</p></div>
        <div className="near-ai-capabilities">{aiSuiteCapabilities.map((capability, index) => {
          const Icon = capabilityIcons[index];
          return <article key={capability.title}><span><Icon size={23} /></span><h3>AI {capability.title}</h3><p>{capability.description}</p></article>;
        })}</div>
        <div className="near-ai-controls">
          <div><PlugZap size={25} /><h3>Integrasi sesuai kebutuhan</h3><p>Website, aplikasi bisnis, database, API, dan kanal pesan dapat dihubungkan melalui integrasi yang disiapkan untuk organisasi Anda.</p></div>
          <div><LockKeyhole size={25} /><h3>Keamanan dan kendali</h3><p>Hak akses, sumber jawaban, log aktivitas, dan persetujuan manusia perlu diterapkan sebelum AI mengambil tindakan atau mengakses data penting.</p></div>
        </div>
      </section>

      <section className="near-ai-final" aria-labelledby="near-ai-final-title">
        <div><span><CheckCircle2 size={18} /> Mulai dari kebutuhan yang paling penting</span><h2 id="near-ai-final-title">Rancang penerapan AI untuk organisasi Anda.</h2><p>Ceritakan proses dan data yang ingin Anda hubungkan. Tim NearTech dapat membantu menentukan ruang kerja dan tahap implementasi yang sesuai.</p></div>
        <a className="near-ai-button near-ai-button-light" href={consultationUrl} target="_blank" rel="noreferrer">Konsultasikan kebutuhan <ArrowRight size={18} /></a>
      </section>
    </div>
  </main>;
}
