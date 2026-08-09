import React from 'react';
import { useStackCardProgress } from '../hooks/useCardParallax';

/**
 * Individual Sticky Stacking Card within a Deck
 */
export function ParallaxDeckCard({ 
  index, 
  total, 
  children, 
  className = '', 
  topOffset = 84,
  staggerOffset = 24,
  accentColor = '#0066FF',
  ...rest 
}) {
  const { cardRef, progress, isStacked } = useStackCardProgress(index, total);
  
  // Calculate sticky top position
  const stickyTop = topOffset + (index * staggerOffset);
  
  // As subsequent cards scroll over this one, scale it down slightly and subtly darken
  const scale = 1 - (progress * 0.05);
  const opacity = 1 - (progress * 0.15);
  const blur = progress * 4;

  return (
    <div 
      ref={cardRef}
      className={`parallax-deck-card-wrapper ${isStacked ? 'is-card-stacked' : ''} ${className}`}
      style={{
        top: `${stickyTop}px`,
        zIndex: index + 1,
        '--card-accent': accentColor,
        '--card-scale': scale,
        '--card-opacity': opacity,
        '--card-blur': `${blur}px`,
      }}
      {...rest}
    >
      <div 
        className="parallax-deck-card-inner"
        style={{
          transform: `scale(${scale})`,
          opacity: opacity,
          filter: blur > 0.5 ? `blur(${blur}px)` : 'none',
          willChange: 'transform, opacity, filter',
        }}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * ParallaxCardDeck
 * Container for stacked sticky parallax cards
 */
export default function ParallaxCardDeck({ 
  children, 
  className = '',
  ...rest 
}) {
  return (
    <div className={`parallax-cards-deck-container ${className}`} {...rest}>
      {children}
    </div>
  );
}
