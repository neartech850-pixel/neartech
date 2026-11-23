import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Bot, ChartColumn, Check, Headset, MessagesSquare } from 'lucide-react';
import { suites, aiSolutions } from '../data/companyData';
import './SolutionsSection.css';

const suiteImages = {
  nearschool: '/images/nearschool_dual_mockup_3d.png',
  nearclinic: '/images/nearclinic-dashboard.svg',
  nearresto: '/images/nearresto-dashboard.svg',
  nearretail: '/images/nearretail-dashboard.svg',
};

const aiProducts = [
  { ...aiSolutions[0], Icon: Headset, summary: 'Bantu pelanggan dengan jawaban cepat dan layanan otomatis.' },
  { ...aiSolutions[1], Icon: Bot, summary: 'Dukung pencarian prospek dan tindak lanjut penjualan.' },
  { ...aiSolutions[2], Icon: ChartColumn, summary: 'Pantau kinerja bisnis melalui analitik dan insight AI.' },
  { ...aiSolutions[3], Icon: MessagesSquare, summary: 'Permudah akses informasi dan pekerjaan internal tim.' },
];

const benefits = [
  'Terintegrasi dalam satu platform',
  'Mudah digunakan oleh tim dan pelanggan',
  'Akses real-time kapan saja dan di mana saja',
  'Keamanan data terjamin',
  'Fleksibel dan dapat berkembang sesuai kebutuhan',
  'Hemat waktu, biaya, dan meningkatkan kualitas layanan',
];

export default function SolutionsSection({ onSelectSuite }) {
  const carouselRef = useRef(null);
  const [activeSuite, setActiveSuite] = useState(0);

  const goToSuite = (index) => {
    const carousel = carouselRef.current;
    const card = carousel?.children[index];
    if (!carousel || !card) return;
    const left = card.getBoundingClientRect().left - carousel.getBoundingClientRect().left + carousel.scrollLeft;
    carousel.scrollTo({ left, behavior: 'smooth' });
    setActiveSuite(index);
  };

  const updateActiveSuite = () => {
    const carousel = carouselRef.current;
    if (!carousel) return;
    const carouselLeft = carousel.getBoundingClientRect().left;
    const closest = Array.from(carousel.children).reduce((best, card, index) => {
      const distance = Math.abs(card.getBoundingClientRect().left - carouselLeft);
      return distance < best.distance ? { index, distance } : best;
    }, { index: 0, distance: Infinity });
    setActiveSuite(closest.index);
  };

  return (
    <section className="section-wrapper solutions-overview" id="solusi" aria-labelledby="solutions-title">
      <div className="section-container">
        <div className="solutions-overview-heading">
          <h2 id="solutions-title">Dirancang untuk cara Anda bekerja.</h2>
        </div>
        <p className="solutions-overview-intro">Kenali solusi digital NearTech untuk pendidikan, kesehatan, kuliner, dan ritel. Geser kartu untuk melihat setiap produk.</p>

        <div className="suite-carousel-heading">
          <h3>Solusi NearTech</h3>
          <div className="suite-carousel-controls" aria-label="Navigasi solusi">
            <button type="button" onClick={() => goToSuite(activeSuite - 1)} disabled={activeSuite === 0} aria-label="Solusi sebelumnya"><ArrowLeft size={20} /></button>
            <button type="button" onClick={() => goToSuite(activeSuite + 1)} disabled={activeSuite === suites.length - 1} aria-label="Solusi berikutnya"><ArrowRight size={20} /></button>
          </div>
        </div>

        <div className="suite-carousel" ref={carouselRef} onScroll={updateActiveSuite} aria-label="Geser untuk melihat empat solusi NearTech">
          {suites.map((suite, index) => (
            <article className="suite-carousel-card" id={suite.id} key={suite.id} style={{ '--suite-accent': suite.color, '--suite-tint': suite.bgLight }}>
              <div className="suite-carousel-visual">
                <img src={suiteImages[suite.id]} alt={`Ilustrasi ${suite.name}`} loading={index === 0 ? 'eager' : 'lazy'} />
                <span className="suite-carousel-number">0{index + 1} / 0{suites.length}</span>
              </div>
              <div className="suite-carousel-copy">
                <span className="suite-carousel-category">{suite.subtitle}</span>
                <h4>{suite.name}</h4>
                <p>{suite.description}</p>
                <div className="suite-carousel-details">
                  <strong>Fitur utama</strong>
                  <ul>{suite.modules.slice(0, 4).map((module) => <li key={module}><Check size={16} aria-hidden="true" />{module}</li>)}</ul>
                </div>
                <p className="suite-carousel-target"><strong>Cocok untuk:</strong> {suite.target}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="suite-carousel-dots" aria-label="Pilih solusi">
          {suites.map((suite, index) => (
            <button key={suite.id} type="button" className={activeSuite === index ? 'is-active' : ''} onClick={() => goToSuite(index)} aria-label={`Lihat ${suite.name}`} aria-current={activeSuite === index ? 'true' : undefined} />
          ))}
        </div>

        <ul className="solutions-benefits">
          {benefits.map((benefit) => (
            <li key={benefit}><span className="solutions-benefit-check" aria-hidden="true"><Check size={20} strokeWidth={3} /></span><span>{benefit}</span></li>
          ))}
        </ul>
        <div className="solutions-ai-section">
          <h3 className="solutions-ai-title">Solusi AI untuk Bisnis Anda</h3>
          <div className="solutions-ai-grid">
            {aiProducts.map(({ id, name, Icon, summary, color }) => (
              <button key={id} type="button" className="solutions-product" style={{ '--product-color': color }} onClick={() => onSelectSuite?.(aiSolutions.find((solution) => solution.id === id))}>
                <span className="solutions-product-icon" aria-hidden="true"><Icon strokeWidth={2.5} /></span>
                <span className="solutions-product-copy">
                  <span className="solutions-product-name">{name}</span>
                  <span className="solutions-product-description">{summary}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
