import React from 'react';
import { Users, Lightbulb, Handshake, Sparkles, CheckCircle2, ShieldCheck } from 'lucide-react';
import { companyInfo } from '../data/companyData';
import ParallaxTiltCard from './ParallaxTiltCard';
import { useElementParallax } from '../hooks/useParallax';

export default function AboutSection() {
  const [quoteRef, quoteOffsetY] = useElementParallax(-0.06);

  const pillars = [
    {
      id: 1,
      icon: <Users size={26} className="pillar-icon" />,
      title: 'Tim Profesional & Berpengalaman',
      desc: 'Didukung oleh software engineer, UI/UX designer, dan konsultan sistem berpengalaman di industri digital enterprise.'
    },
    {
      id: 2,
      icon: <Lightbulb size={26} className="pillar-icon" />,
      title: 'Solusi Inovatif & Terpercaya',
      desc: 'Arsitektur modern berbasis Cloud yang tangguh, aman, skalabel, serta selalu terdepan mengikuti regulasi terkini.'
    },
    {
      id: 3,
      icon: <Handshake size={26} className="pillar-icon" />,
      title: 'Komitmen pada Kepuasan Klien',
      desc: 'Pendampingan implementasi menyeluruh, pelatihan staf, dan layanan customer support responsif yang siap membantu Anda.'
    }
  ];

  return (
    <section 
      className="section-wrapper about-section-wrapper" 
      id="tentang-kami"
    >
      <div className="section-container">
        {/* Section Header with Blue Badge */}
        <div className="section-badge-header">
          <div className="badge-number">01</div>
          <div className="badge-title-group">
            <h2 className="badge-title">TENTANG KAMI</h2>
            <span className="badge-subtitle">Membangun Ekosistem Digital Berkelanjutan untuk Indonesia</span>
          </div>
        </div>

        {/* 2-Column Wide Desktop Grid */}
        <div className="about-grid-content">
          {/* Left Column: Story & Parallax Quote Card */}
          <div className="about-story-col">
            <div className="about-paragraphs">
              <p className="about-lead">
                <strong>Neartech</strong> adalah perusahaan teknologi terkemuka yang berfokus pada pengembangan solusi digital terintegrasi berkualitas tinggi untuk berbagai sektor industri.
              </p>
              <p className="about-sub">
                Kami membantu institusi pendidikan, fasilitas kesehatan, bisnis kuliner, hingga ritel modern untuk bekerja lebih efisien, memangkas birokrasi manual, dan siap bertumbuh pesat di era digital.
              </p>
            </div>

            {/* Parallax Floating Quote Card */}
            <div ref={quoteRef} style={{ transform: `translate3d(0, ${quoteOffsetY}px, 0)` }}>
              <ParallaxTiltCard className="about-quote-card" maxTilt={8}>
                <div className="quote-mark-left">“</div>
                <p className="quote-body">
                  Kami tidak hanya membuat software, kami membangun solusi terpadu yang memberikan dampak nyata bagi pertumbuhan dan efisiensi operasional bisnis Anda.
                </p>
                <div className="quote-mark-right">”</div>
              </ParallaxTiltCard>
            </div>
          </div>

          {/* Right Column: 3 Rich 3D Pillar Cards */}
          <div className="about-pillars-col">
            {pillars.map((pillar) => (
              <ParallaxTiltCard 
                key={pillar.id} 
                className="pillar-card-wide"
                maxTilt={6}
                perspective={1000}
              >
                <div className="pillar-icon-box">
                  {pillar.icon}
                </div>
                <div className="pillar-text-group">
                  <h3 className="pillar-label">{pillar.title}</h3>
                  <p className="pillar-desc">{pillar.desc}</p>
                </div>
              </ParallaxTiltCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
