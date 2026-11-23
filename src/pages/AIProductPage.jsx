import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BarChart3, Bot, BrainCircuit, MessagesSquare } from 'lucide-react';
import '../App.css';
import BrandLogo from '../components/BrandLogo';
import { companyInfo } from '../data/companyData';
import { aiProductPresentation } from '../data/aiProducts';
import { aiProductGuides } from '../data/aiProductGuides';
import { aiProductDemos } from '../data/aiSuite';
import useAiProducts from '../hooks/useAiProducts';
import './AIProductPage.css';

const productIcons = {
  'customer-service': MessagesSquare,
  'sales-assistant': BrainCircuit,
  'internal-assistant': Bot,
  'data-analyst': BarChart3,
};

export default function AIProductPage() {
  const { slug } = useParams();
  const [demoIndex, setDemoIndex] = useState(0);
  const products = useAiProducts();
  const product = products.find((item) => item.slug === slug);

  if (!product) {
    return <main className="ai-product-page"><section className="ai-product-not-found">
      <h1>Solusi AI tidak ditemukan</h1>
      <Link to="/#solusi">Kembali ke NearTech</Link>
    </section></main>;
  }

  const Icon = productIcons[product.slug] || Bot;
  const presentation = aiProductPresentation[product.slug] || { tone: 'blue' };
  const guide = aiProductGuides[product.slug];
  const demoExamples = aiProductDemos[product.slug] || [];
  const demo = demoExamples[demoIndex] || demoExamples[0];
  const message = 'Halo Tim NearTech, saya ingin mengetahui lebih lanjut tentang ' + product.name + '.';
  const consultationUrl = 'https://wa.me/' + companyInfo.phoneRaw + '?text=' + encodeURIComponent(message);

  return <main className="ai-product-page">
    <header className="ai-product-header">
      <Link to="/" aria-label="Kembali ke NearTech"><BrandLogo variant="dark" /></Link>
      <Link className="ai-product-back" to="/ai"><ArrowLeft size={17} /> NEAR AI Suite</Link>
    </header>
    <section className="ai-product-hero">
      <div className="ai-product-copy">
        <span className={'lp-icon lp-icon-' + presentation.tone}><Icon size={25} /></span>
        <p className="ai-product-eyebrow">Solusi AI NearTech</p>
        <h1>{product.name}</h1>
        <p className="ai-product-tagline">{product.tagline}</p>
        <p className="ai-product-description">{product.description}</p>
        <div className="ai-product-actions">
          <Link className="ai-product-primary" to={`/ai/${product.slug}/login`}>Buka Aplikasi <ArrowRight size={18} /></Link>
          <Link className="ai-product-register" to={`/ai/${product.slug}/register`}>Daftar Akun</Link>
          <a className="ai-product-consult" href={consultationUrl} target="_blank" rel="noreferrer">Minta Demo</a>
        </div>
      </div>
      <aside className="ai-product-example">
        <span className="ai-product-example-label">Contoh penggunaan</span>
        <p>{product.example}</p>
        <div className="ai-product-audience"><strong>Cocok untuk</strong><span>{product.target}</span></div>
      </aside>
    </section>
    {demo && <section className="ai-product-demo ai-product-details" aria-labelledby="ai-product-demo-title">
      <div className="ai-product-section-heading">
        <span className="ai-product-section-kicker">Simulasi interaktif</span>
        <h2 id="ai-product-demo-title">Coba contoh {product.name}</h2>
        <p>Pilih pertanyaan untuk melihat gambaran respons. Ini adalah simulasi dengan data ilustratif, bukan jawaban langsung dari ruang kerja Anda.</p>
      </div>
      <div className="ai-product-demo-choices" role="group" aria-label="Pilih contoh pertanyaan">
        {demoExamples.map((example, index) => <button type="button" key={example.prompt} className={demo === example ? 'is-active' : ''} aria-pressed={demo === example} onClick={() => setDemoIndex(index)}>{example.prompt}</button>)}
      </div>
      <div className="ai-product-demo-response" aria-live="polite">
        <span>{product.name} · simulasi</span>
        <p>{demo.response}</p>
        <small>Sumber contoh: {demo.source}</small>
      </div>
    </section>}
    {guide && <>
      <section className="ai-product-details" aria-labelledby="ai-product-how-title">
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
      </section>

      <section className="ai-product-details" aria-labelledby="ai-product-capabilities-title">
        <div className="ai-product-section-heading">
          <span className="ai-product-section-kicker">Cakupan solusi</span>
          <h2 id="ai-product-capabilities-title">Yang dapat dibantu</h2>
        </div>
        <div className="ai-product-capabilities">
          {guide.capabilities.map((capability) => <article className="ai-product-capability" key={capability.title}>
            <span className="ai-product-capability-mark" aria-hidden="true">✓</span>
            <h3>{capability.title}</h3>
            <p>{capability.text}</p>
          </article>)}
        </div>
      </section>

      <section className="ai-product-scenario ai-product-details" aria-labelledby="ai-product-scenario-title">
        <div className="ai-product-section-heading">
          <span className="ai-product-section-kicker">Contoh penerapan</span>
          <h2 id="ai-product-scenario-title">{guide.scenarioTitle}</h2>
          <p>{guide.scenarioIntro}</p>
        </div>
        <div className="ai-product-scenario-list">
          {guide.scenarioItems.map((item, index) => <div className="ai-product-scenario-item" key={`${item.label}-${index}`}>
            <span>{item.label}</span>
            <p>{item.text}</p>
          </div>)}
        </div>
        <p className="ai-product-principle">{guide.principle}</p>
        <a className="ai-product-primary ai-product-scenario-cta" href={consultationUrl} target="_blank" rel="noreferrer">
          Diskusikan Kebutuhan Anda <ArrowRight size={18} />
        </a>
      </section>
    </>}
    <footer className="ai-product-footer">NearTech · AI yang mengikuti kebutuhan bisnis Anda</footer>
  </main>;
}
