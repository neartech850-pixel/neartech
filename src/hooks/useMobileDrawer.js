import { useEffect, useRef, useState } from 'react';

export default function useMobileDrawer(pathname) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches
  );
  const sidebarRef = useRef(null);
  const toggleRef = useRef(null);

  useEffect(() => {
    const media = window.matchMedia('(max-width: 768px)');
    const update = () => {
      setIsMobile(media.matches);
      if (!media.matches) setMobileMenuOpen(false);
    };
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => { setMobileMenuOpen(false); }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen || !isMobile || !sidebarRef.current) return undefined;
    const sidebar = sidebarRef.current;
    const trigger = toggleRef.current;
    const focusable = () => [...sidebar.querySelectorAll(
      'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), [tabindex="0"]'
    )].filter(element => element.getClientRects().length);
    const frame = requestAnimationFrame(() => (focusable()[0] || sidebar).focus());
    const onKeyDown = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setMobileMenuOpen(false);
      } else if (event.key === 'Tab') {
        const items = focusable();
        const first = items[0];
        const last = items.at(-1);
        if (!first) {
          event.preventDefault();
          sidebar.focus();
        } else if (event.shiftKey && (document.activeElement === first || document.activeElement === sidebar)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener('keydown', onKeyDown);
      if (trigger?.isConnected) trigger.focus();
    };
  }, [mobileMenuOpen, isMobile]);

  return { mobileMenuOpen, setMobileMenuOpen, isMobile, sidebarRef, toggleRef };
}
