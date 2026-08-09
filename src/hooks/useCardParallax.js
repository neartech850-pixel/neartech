import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * Hook for 3D Tilt effect on interactive cards
 * Calculates rotation angles, depth transform and dynamic specular glare position
 */
export function use3DTilt(maxTilt = 10, perspective = 1000) {
  const cardRef = useRef(null);
  const [style, setStyle] = useState({
    transform: `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) translateZ(0px)`,
    glareX: 50,
    glareY: 50,
    glareOpacity: 0,
  });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = useCallback((e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Normalize coordinates between -1 and 1
    const percentX = (x - centerX) / centerX;
    const percentY = (y - centerY) / centerY;
    
    const rotateX = -percentY * maxTilt;
    const rotateY = percentX * maxTilt;
    
    // Glare coordinates (0 to 100%)
    const glareX = (x / rect.width) * 100;
    const glareY = (y / rect.height) * 100;

    setStyle({
      transform: `perspective(${perspective}px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(12px)`,
      glareX,
      glareY,
      glareOpacity: 0.45,
    });
  }, [maxTilt, perspective]);

  const handleMouseEnter = useCallback(() => {
    setIsHovered(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsHovered(false);
    setStyle({
      transform: `perspective(${perspective}px) rotateX(0deg) rotateY(0deg) translateZ(0px)`,
      glareX: 50,
      glareY: 50,
      glareOpacity: 0,
    });
  }, [perspective]);

  return {
    cardRef,
    tiltProps: {
      ref: cardRef,
      onMouseMove: handleMouseMove,
      onMouseEnter: handleMouseEnter,
      onMouseLeave: handleMouseLeave,
      style: {
        transform: style.transform,
        transition: isHovered ? 'transform 0.1s ease-out' : 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
        willChange: 'transform',
        transformStyle: 'preserve-3d',
      }
    },
    glareStyle: {
      background: `radial-gradient(circle at ${style.glareX}% ${style.glareY}%, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 70%)`,
      opacity: style.glareOpacity,
      transition: isHovered ? 'opacity 0.2s ease' : 'opacity 0.5s ease',
      pointerEvents: 'none',
    },
    isHovered
  };
}

/**
 * Hook for Multi-Layer Scroll Parallax
 * Computes multiple layer offsets at different speeds simultaneously
 */
export function useMultiLayerParallax(speeds = [0.1, -0.15, 0.25]) {
  const containerRef = useRef(null);
  const [offsets, setOffsets] = useState(speeds.map(() => 0));

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (!containerRef.current) {
            ticking = false;
            return;
          }
          const rect = containerRef.current.getBoundingClientRect();
          const windowHeight = window.innerHeight;
          const elementCenter = rect.top + rect.height / 2;
          const viewportCenter = windowHeight / 2;
          const delta = elementCenter - viewportCenter;

          const calculated = speeds.map(s => delta * s);
          setOffsets(calculated);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [speeds]);

  return [containerRef, offsets];
}

/**
 * Hook for Sticky Stacking Cards in a Deck
 * Calculates progress, scaling factor and dynamic depth when stacked
 */
export function useStackCardProgress(index, total) {
  const cardRef = useRef(null);
  const [progress, setProgress] = useState(0);
  const [isStacked, setIsStacked] = useState(false);

  useEffect(() => {
    let ticking = false;

    const updateStackState = () => {
      if (!cardRef.current) return;
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (!cardRef.current) return;
          const rect = cardRef.current.getBoundingClientRect();
          const stickyThreshold = 90 + (index * 24); // Sticky top position with stagger
          
          if (rect.top <= stickyThreshold + 5) {
            setIsStacked(true);
            const passed = Math.max(0, stickyThreshold - rect.top);
            setProgress(Math.min(passed / 400, 1));
          } else {
            setIsStacked(false);
            setProgress(0);
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', updateStackState, { passive: true });
    window.addEventListener('resize', updateStackState, { passive: true });
    updateStackState();

    return () => {
      window.removeEventListener('scroll', updateStackState);
      window.removeEventListener('resize', updateStackState);
    };
  }, [index, total]);

  return { cardRef, progress, isStacked };
}
