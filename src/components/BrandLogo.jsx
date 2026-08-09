import React from 'react';

export default function BrandLogo({ 
  variant = 'light', // 'light' | 'dark'
  size = 'normal',   // 'small' | 'normal' | 'large'
  withTagline = false 
}) {
  const isDarkTheme = variant === 'dark';

  return (
    <div className={`brand-logo-container ${isDarkTheme ? 'is-dark' : 'is-light'} size-${size}`}>
      {/* Precision Geometric 3D Ribbon "N" Mark */}
      <div className="brand-logo-icon-wrap">
        <svg 
          viewBox="0 0 100 100" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg" 
          className="brand-vector-logo"
        >
          <defs>
            {/* Left Pill Gradient: Vivid Cyan to Royal Blue */}
            <linearGradient id="ntPillLeftGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#00B8FF" />
              <stop offset="60%" stopColor="#007BFF" />
              <stop offset="100%" stopColor="#0055EE" />
            </linearGradient>

            {/* Diagonal Ribbon Gradient: Deep Shadow Indigo Fold */}
            <linearGradient id="ntDiagFoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#004FB8" />
              <stop offset="50%" stopColor="#003390" />
              <stop offset="100%" stopColor="#0052D4" />
            </linearGradient>

            {/* Right Pill Gradient: Bright Electric Sky Blue */}
            <linearGradient id="ntPillRightGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#00C4FF" />
              <stop offset="50%" stopColor="#0094FF" />
              <stop offset="100%" stopColor="#005CE6" />
            </linearGradient>

            {/* Realistic 3D Ribbon Depth Shadow */}
            <filter id="ntRibbonShadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="2" dy="3" stdDeviation="3" floodColor="#001844" floodOpacity="0.5" />
            </filter>
          </defs>

          {/* Layer 1: Diagonal Ribbon Connecting (18,18) to (82,82) */}
          <line 
            x1="18" 
            y1="18" 
            x2="82" 
            y2="82" 
            stroke="url(#ntDiagFoldGrad)" 
            strokeWidth="24" 
            strokeLinecap="round" 
          />

          {/* Layer 2: Left Vertical Pill with 3D shadow over diagonal */}
          <rect 
            x="6" 
            y="6" 
            width="24" 
            height="88" 
            rx="12" 
            fill="url(#ntPillLeftGrad)" 
            filter="url(#ntRibbonShadow)"
          />

          {/* Layer 3: Right Vertical Pill */}
          <rect 
            x="70" 
            y="6" 
            width="24" 
            height="88" 
            rx="12" 
            fill="url(#ntPillRightGrad)" 
          />
        </svg>
      </div>

      {/* Brand Typography */}
      <div className="brand-logo-text-wrap">
        <span className="brand-logo-name">neartech</span>
        {withTagline && (
          <span className="brand-logo-tagline">Empowering Businesses Through Technology</span>
        )}
      </div>
    </div>
  );
}
