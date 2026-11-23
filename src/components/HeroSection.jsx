import React from 'react';
import { ArrowRight, Bot, ChartNoAxesColumnIncreasing, Settings2 } from 'lucide-react';
import './HeroReference.css';

export default function HeroSection({ onOpenConsultation }) {
  const showSolutions = () => {
    document.querySelector('#solusi')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="home-hero" id="hero" aria-labelledby="home-hero-title">
      <div className="home-hero-inner">
        <div className="home-hero-content">
          <span className="home-hero-eyebrow">Technology &amp; AI Solutions</span>
          <h1 id="home-hero-title">Technology &amp; AI Solutions<br className="home-hero-desktop-break" /> for Modern Business</h1>
          <p>
            Kami membantu bisnis mengotomatisasi proses, mengelola data, dan membangun sistem digital yang lebih efisien melalui Software, AI, dan Automation.
          </p>
          <div className="home-hero-actions">
            <button className="home-hero-primary" type="button" onClick={onOpenConsultation}>
              Konsultasikan Kebutuhan Bisnis Anda <ArrowRight size={18} aria-hidden="true" />
            </button>
            <button className="home-hero-secondary" type="button" onClick={showSolutions}>
              Lihat Solusi Kami <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="home-hero-visual">
          <div className="home-hero-photo-wrap">
            <img
              className="home-hero-photo"
              src="/images/hero-team-landscape.png"
              alt="Empat anggota tim berdiskusi sambil melihat laptop di ruang rapat"
              fetchPriority="high"
            />
          </div>
          <div className="home-hero-float home-hero-float-ai" aria-hidden="true">
            <span className="home-hero-float-icon"><Bot size={23} /></span>
            <span><strong>AI Assistant</strong><small>24/7 Support</small></span>
          </div>
          <div className="home-hero-float home-hero-float-automation" aria-hidden="true">
            <span className="home-hero-float-icon"><Settings2 size={22} /></span>
            <span><strong>Automation</strong><small>Save more time</small></span>
          </div>
          <div className="home-hero-float home-hero-float-growth" aria-hidden="true">
            <ChartNoAxesColumnIncreasing className="home-hero-chart" size={55} strokeWidth={2.5} />
            <span><strong>Business Growth</strong><small>Index</small><b>+ 42%</b></span>
          </div>
        </div>
      </div>
    </section>
  );
}
