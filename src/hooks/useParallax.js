import { useState, useEffect, useRef } from 'react';

/**
 * Custom high-performance Scroll Parallax Hook
 * Uses requestAnimationFrame, passive listeners, and transforms for 60/120fps
 */
export function useParallax() {
  const [scrollY, setScrollY] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentY = window.scrollY || window.pageYOffset || 0;
          const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
          const progress = totalHeight > 0 ? Math.min(Math.max(currentY / totalHeight, 0), 1) : 0;
          
          setScrollY(currentY);
          setScrollProgress(progress);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return { scrollY, scrollProgress };
}

/**
 * Hook for element-relative parallax translation
 * @param {number} speed - Parallax speed multiplier (-0.5 to 0.5)
 */
export function useElementParallax(speed = 0.1) {
  const elementRef = useRef(null);
  const [offsetY, setOffsetY] = useState(0);

  useEffect(() => {
    let ticking = false;

    const calculateOffset = () => {
      if (!elementRef.current) return;
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (!elementRef.current) return;
          const rect = elementRef.current.getBoundingClientRect();
          const windowHeight = window.innerHeight;
          // Calculate distance from viewport center
          const elementCenter = rect.top + rect.height / 2;
          const viewportCenter = windowHeight / 2;
          const distanceFromCenter = elementCenter - viewportCenter;
          
          // Apply damped parallax offset
          setOffsetY(distanceFromCenter * speed);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', calculateOffset, { passive: true });
    window.addEventListener('resize', calculateOffset, { passive: true });
    calculateOffset();

    return () => {
      window.removeEventListener('scroll', calculateOffset);
      window.removeEventListener('resize', calculateOffset);
    };
  }, [speed]);

  return [elementRef, offsetY];
}

export { use3DTilt, useMultiLayerParallax, useStackCardProgress } from './useCardParallax';
