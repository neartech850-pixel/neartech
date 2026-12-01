import React, { useEffect, useRef } from 'react';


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

  return <section className="lp-showcase lp-retro-hero" id="hero" aria-labelledby="lp-jumbotron-title" ref={sectionRef} data-hero-theme={darkMode ? 'dark' : 'light'}>
    <div className="lp-container lp-retro-hero-layout">
      <div className="lp-retro-hero-copy">
        <span className="lp-retro-hero-eyebrow">Technology &amp; AI Solutions</span>
        <h1 id="lp-jumbotron-title">Technology &amp; AI<br />Solutions for<br /><span>Modern Business</span></h1>
        <p>Kami membantu bisnis mengotomatisasi proses, mengelola data, dan membangun sistem digital yang lebih efisien melalui Software, AI, dan Automation.</p>
        <div className="lp-retro-hero-actions">
          <button className="lp-primary-button" type="button" onClick={onOpenConsultation}>Konsultasikan Kebutuhan Bisnis Anda</button>
          <button className="lp-retro-hero-secondary" type="button" onClick={onOpenSoftware}>Lihat Solusi Kami</button>
        </div>
      </div>
      <div className="lp-retro-hero-art" aria-hidden="true"><img src="/images/retro/hero-robot-v2.webp" alt="" width="1254" height="1254" fetchPriority="high" /></div>
    </div>
    <svg className="lp-retro-wave" viewBox="0 0 1440 45" preserveAspectRatio="none" aria-hidden="true"><path d="M-5 20 Q40 45 85 20 T175 20 T265 20 T355 20 T445 20 T535 20 T625 20 T715 20 T805 20 T895 20 T985 20 T1075 20 T1165 20 T1255 20 T1345 20 T1435 20 L1445 50 H-5Z" /></svg>
  </section>;
}
