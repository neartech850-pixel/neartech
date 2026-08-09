import React from 'react';
import { useParallax } from '../hooks/useParallax';

/**
 * Global Multi-Layer Parallax Background
 * Enhances depth across all card sections with subtle floating orbs and grid patterns
 */
export default function ParallaxBackground() {
  const { scrollY } = useParallax();

  // Calculate parallax offsets with different speeds
  const orb1Y = scrollY * 0.15;
  const orb2Y = scrollY * -0.12;
  const orb3Y = scrollY * 0.08;
  const gridY = (scrollY * 0.05) % 40;

  return (
    <div className="global-parallax-bg" aria-hidden="true">
      {/* Dynamic Parallax Grid */}
      <div 
        className="parallax-bg-grid" 
        style={{ transform: `translate3d(0, ${gridY}px, 0)` }} 
      />

      {/* Floating Ambient Glowing Orbs */}
      <div 
        className="parallax-glow-orb orb-primary"
        style={{ transform: `translate3d(0, ${orb1Y}px, 0)` }}
      />
      <div 
        className="parallax-glow-orb orb-secondary"
        style={{ transform: `translate3d(0, ${orb2Y}px, 0)` }}
      />
      <div 
        className="parallax-glow-orb orb-tertiary"
        style={{ transform: `translate3d(0, ${orb3Y}px, 0)` }}
      />

      {/* Parallax Subtle Cyber Dust / Geometric Accents */}
      <div 
        className="parallax-floating-geometry geo-top-right"
        style={{ transform: `translate3d(0, ${scrollY * -0.2}px, 0) rotate(${scrollY * 0.03}deg)` }}
      >
        <svg width="120" height="120" viewBox="0 0 120 120" fill="none" opacity="0.12">
          <circle cx="60" cy="60" r="50" stroke="#00D2FF" strokeWidth="2" strokeDasharray="6 6" />
          <polygon points="60,20 100,90 20,90" stroke="#0066FF" strokeWidth="1.5" />
        </svg>
      </div>

      <div 
        className="parallax-floating-geometry geo-mid-left"
        style={{ transform: `translate3d(0, ${scrollY * 0.18}px, 0) rotate(${scrollY * -0.04}deg)` }}
      >
        <svg width="160" height="160" viewBox="0 0 160 160" fill="none" opacity="0.08">
          <rect x="30" y="30" width="100" height="100" rx="20" stroke="#8B5CF6" strokeWidth="2" strokeDasharray="8 8" />
          <circle cx="80" cy="80" r="30" stroke="#10B981" strokeWidth="1.5" />
        </svg>
      </div>
    </div>
  );
}
