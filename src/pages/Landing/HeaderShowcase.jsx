import React, { useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';

const jumbotronImage = '/images/landing-jumbotron-clean.png';

export default function HeaderShowcase({ darkMode, onOpenConsultation, onOpenSoftware }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frameId = 0;
    const update = () => {
      frameId = 0;
      if (reducedMotion.matches) return;
      const rect = section.getBoundingClientRect();
      const progress = Math.min(Math.max(-rect.top / Math.max(rect.height * 0.75, 1), 0), 1);
      const isMobile = window.innerWidth <= 760;
      const distance = isMobile ? 20 : 32;
      const maxScale = isMobile ? 1.13 : 1.06;
      section.style.setProperty('--lp-hero-image-y', `${(-progress * distance).toFixed(2)}px`);
      section.style.setProperty('--lp-hero-scale', (1 + (maxScale - 1) * progress).toFixed(3));
    };
    const requestUpdate = () => {
      if (!reducedMotion.matches && !frameId) frameId = window.requestAnimationFrame(update);
    };
    const onMotionChange = () => {
      if (reducedMotion.matches) {
        if (frameId) window.cancelAnimationFrame(frameId);
        frameId = 0;
        section.style.setProperty('--lp-hero-image-y', '0px');
        section.style.setProperty('--lp-hero-scale', '1');
      } else requestUpdate();
    };

    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    reducedMotion.addEventListener('change', onMotionChange);
    requestUpdate();
    return () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      reducedMotion.removeEventListener('change', onMotionChange);
      if (frameId) window.cancelAnimationFrame(frameId);
      section.style.removeProperty('--lp-hero-image-y');
      section.style.removeProperty('--lp-hero-scale');
    };
  }, []);

  if (darkMode) return <section className="lp-showcase lp-jumbotron lp-jumbotron-dark" id="hero" aria-labelledby="lp-jumbotron-title" ref={sectionRef}>
    <div className="lp-dark-hero-panel">
      <div className="lp-dark-hero-copy">
        <span className="lp-dark-hero-eyebrow">Technology &amp; AI Solutions</span>
        <h1 id="lp-jumbotron-title">Technology &amp; AI<br /><span>Solutions for</span><br />Modern Business</h1>
        <p>Kami membantu bisnis mengotomatisasi proses, mengelola data, dan membangun sistem digital yang lebih efisien melalui Software, AI, dan Automation.</p>
        <div className="lp-dark-hero-actions">
          <button className="lp-primary-button" type="button" onClick={onOpenConsultation}>Konsultasikan Kebutuhan Bisnis Anda <ArrowRight size={17} /></button>
          <button className="lp-dark-hero-secondary" type="button" onClick={onOpenSoftware}>Lihat Solusi Kami <ArrowRight size={17} /></button>
        </div>
      </div>
      <div className="lp-dark-hero-visual" aria-hidden="true"><img src="/images/landing-hero-robot.webp" alt="" /></div>
    </div>
  </section>;

  return <section className="lp-showcase lp-jumbotron" id="hero" aria-labelledby="lp-jumbotron-title" ref={sectionRef}>
    <h1 className="lp-jumbotron-sr-only" id="lp-jumbotron-title">Technology &amp; AI Solutions for Modern Business</h1>

    <div className="lp-jumbotron-mobile">
      <div className="lp-jumbotron-mobile-copy">
        <span className="lp-jumbotron-eyebrow">Technology &amp; AI Solutions</span>
        <p className="lp-jumbotron-mobile-title" aria-hidden="true">Technology &amp; AI Solutions for Modern Business</p>
        <p className="lp-jumbotron-mobile-description">Kami membantu bisnis mengotomatisasi proses, mengelola data, dan membangun sistem digital yang lebih efisien melalui Software, AI, dan Automation.</p>
      </div>
    </div>

    <div className="lp-jumbotron-desktop">
      <div className="lp-jumbotron-media">
        <div className="lp-jumbotron-art">
          <img src={jumbotronImage} alt="NearTech membantu bisnis meningkatkan produktivitas dengan solusi AI, otomasi, dan teknologi untuk berbagai industri." fetchPriority="high" />
          <img className="lp-jumbotron-face-retouch" src="/images/landing-jumbotron-natural-face.png" alt="" aria-hidden="true" />
          <img className="lp-jumbotron-card-patch" src="/images/landing-jumbotron-no-time-card.png" alt="" aria-hidden="true" />
          <button className="lp-jumbotron-cta lp-jumbotron-cta-consult" type="button" aria-label="Konsultasikan Kebutuhan Bisnis Anda" onClick={onOpenConsultation}>
            <span>Konsultasikan Kebutuhan Bisnis Anda</span><ArrowRight aria-hidden="true" />
          </button>
          <button className="lp-jumbotron-cta lp-jumbotron-cta-solutions" type="button" aria-label="Lihat Solusi Kami" onClick={onOpenSoftware}>
            <span>Lihat Solusi Kami</span><span className="lp-jumbotron-cta-arrow"><ArrowRight aria-hidden="true" /></span>
          </button>
        </div>
      </div>
      <div className="lp-jumbotron-chef-depth" aria-hidden="true" />
    </div>

    <div className="lp-jumbotron-mobile-actions lp-jumbotron-mobile-actions-below">
      <button className="lp-primary-button" type="button" onClick={onOpenConsultation}>Konsultasikan Kebutuhan Bisnis Anda <ArrowRight size={17} /></button>
      <button className="lp-jumbotron-mobile-secondary" type="button" onClick={onOpenSoftware}>Lihat Solusi Kami <ArrowRight size={17} /></button>
    </div>
  </section>;
}
