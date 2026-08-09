import React from 'react';
import { use3DTilt } from '../hooks/useCardParallax';

/**
 * ParallaxTiltCard
 * High-end 3D Card with interactive tilt physics, specular glare sheen, and depth layers
 */
export default function ParallaxTiltCard({ 
  children, 
  className = '', 
  maxTilt = 8, 
  perspective = 1000, 
  style = {},
  onClick,
  ...rest 
}) {
  const { tiltProps, glareStyle } = use3DTilt(maxTilt, perspective);

  return (
    <div 
      className={`parallax-tilt-card-container ${className}`}
      {...tiltProps}
      style={{
        ...tiltProps.style,
        ...style,
      }}
      onClick={onClick}
      {...rest}
    >
      {/* Specular Glare / Sheen Overlay */}
      <div 
        className="parallax-tilt-glare-overlay" 
        style={glareStyle} 
        aria-hidden="true" 
      />
      {children}
    </div>
  );
}
