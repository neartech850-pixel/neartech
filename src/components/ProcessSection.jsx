import React from 'react';
import { MessageSquare, ClipboardList, Code, CheckCircle, Headset, Sparkles } from 'lucide-react';
import { workProcess } from '../data/companyData';
import ParallaxTiltCard from './ParallaxTiltCard';
import { useElementParallax } from '../hooks/useParallax';

export default function ProcessSection() {
  const [lineRef, lineOffset] = useElementParallax(0.12);

  const getProcessIcon = (idx) => {
    switch (idx) {
      case 0: return <MessageSquare size={24} color="#FFFFFF" />;
      case 1: return <ClipboardList size={24} color="#FFFFFF" />;
      case 2: return <Code size={24} color="#FFFFFF" strokeWidth={2.5} />;
      case 3: return <CheckCircle size={24} color="#FFFFFF" />;
      case 4: return <Headset size={24} color="#FFFFFF" />;
      default: return <MessageSquare size={24} color="#FFFFFF" />;
    }
  };

  return (
    <section 
      className="section-wrapper process-section-wrapper" 
      id="proses"
    >
      <div className="section-container">
        {/* Section Header with Blue Badge */}
        <div className="section-badge-header">
          <div className="badge-number">05</div>
          <div className="badge-title-group">
            <h2 className="badge-title">PROSES KERJA KAMI</h2>
            <span className="badge-subtitle">Metodologi Implementasi Terstruktur, Transparan, dan Teruji</span>
          </div>
        </div>

        {/* 5 Connected Process Timeline with Parallax Energy Beam */}
        <div className="process-timeline-container" ref={lineRef}>
          {/* Continuous Connecting Line with Glow Beam */}
          <div className="process-connecting-line">
            <div 
              className="process-glowing-beam" 
              style={{ transform: `translateX(${Math.min(Math.max(lineOffset * 2, -50), 50)}%)` }}
            />
          </div>

          <div className="process-steps-row">
            {workProcess.map((item, index) => (
              <ParallaxTiltCard 
                key={item.step} 
                className="process-step-node"
                maxTilt={8}
                perspective={800}
              >
                {/* Step Number Tag */}
                <span className="step-num-pill">Langkah 0{item.step}</span>

                {/* Top Circular Node with Icon */}
                <div className="step-circle-wrapper">
                  <div className="step-circle-icon">
                    {getProcessIcon(index)}
                  </div>
                </div>

                {/* Title & Description */}
                <div className="step-content">
                  <h3 className="step-title">{item.title}</h3>
                  <p className="step-desc">{item.desc}</p>
                </div>
              </ParallaxTiltCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
