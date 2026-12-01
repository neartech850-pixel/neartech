import React, { useEffect, useRef } from 'react';
import { X, Check, ArrowRight, Target, Layers, GraduationCap, HeartPulse, UtensilsCrossed, Store, Sparkles } from 'lucide-react';
import './SuiteDetailModal.css';

const suitePresentation = {
  nearschool: { icon: GraduationCap, artwork: 'nearschool-mascot-v2.webp' },
  nearclinic: { icon: HeartPulse, artwork: 'nearclinic-mascot-v2.webp' },
  nearresto: { icon: UtensilsCrossed, artwork: 'nearresto-mascot-v3.webp' },
  nearretail: { icon: Store, artwork: 'nearretail-mascot-v2.webp' },
};

export default function SuiteDetailModal({ suite, onClose, onBookDemo }) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!suite) return undefined;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [suite]);

  if (!suite) return null;
  const hasModuleDetails = Boolean(suite.moduleDetails?.length);
  const presentation = suitePresentation[suite.id];
  const Icon = presentation?.icon || Sparkles;

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    }
    if (event.key === 'Tab') {
      const buttons = event.currentTarget.querySelectorAll('button:not([disabled])');
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className={`modal-card-dialog suite-detail-dialog${hasModuleDetails ? ' suite-solution-dialog' : ''}`} data-suite={suite.id} style={{ '--suite-detail-brand': suite.color }} role="dialog" aria-modal="true" aria-labelledby="suite-modal-title" aria-describedby="suite-modal-subtitle" onClick={(e) => e.stopPropagation()} onKeyDown={handleKeyDown}>
        <button className="modal-close-btn" type="button" ref={closeButtonRef} onClick={onClose} aria-label="Tutup Modal">
          <X size={20} aria-hidden="true" />
        </button>

        <div className="suite-modal-header">
          <div className="suite-modal-heading">
            <span className="suite-modal-kicker"><span className="suite-modal-icon"><Icon size={21} aria-hidden="true" /></span>{presentation ? 'Solusi Industri' : 'Solusi Neartech'}</span>
            <h2 className="suite-modal-title" id="suite-modal-title">{suite.name}</h2>
            <p className="suite-modal-sub" id="suite-modal-subtitle">{suite.subtitle}</p>
          </div>
          {presentation && <div className="suite-modal-art" aria-hidden="true"><img src={'/images/retro/suites/' + presentation.artwork} alt="" width="1536" height="1024" /></div>}
        </div>

        <div className="suite-modal-body">
          {/* Overview */}
          <div className="suite-info-block">
            <h3 className="block-title">
              <span>{hasModuleDetails ? 'Tentang Solusi' : 'Tentang Produk'}</span>
            </h3>
            <p className="block-text">{suite.description}</p>
          </div>

          {/* Target Industry */}
          <div className="suite-info-block">
            <h3 className="block-title">
              <Target size={18} aria-hidden="true" />
              <span>Target Pengguna</span>
            </h3>
            <p className="target-badge-text">{suite.target}</p>
          </div>

          {/* Key Modules */}
          <div className="suite-info-block">
            <h3 className="block-title">
              <Layers size={18} aria-hidden="true" />
              <span>{hasModuleDetails ? 'Cakupan Layanan' : 'Modul & Fitur Utama'}</span>
            </h3>
            {hasModuleDetails ? (
              <ol className="solution-module-details">
                {suite.moduleDetails.map((mod, i) => (
                  <li key={mod.title} className="solution-module-detail">
                    <div className="solution-module-heading">
                      <span className="solution-module-number" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                      <h5>{mod.title}</h5>
                    </div>
                    <p className="solution-module-description">{mod.description}</p>
                    <p className="solution-module-example"><strong>Contoh penggunaan:</strong> {mod.example}</p>
                  </li>
                ))}
              </ol>
            ) : <div className="modal-modules-grid">
              {suite.modules?.map((mod, i) => (
                <div key={i} className="modal-module-chip">
                  <div className="chip-check-circle" aria-hidden="true">
                    <Check size={12} strokeWidth={3} />
                  </div>
                  <span>{mod}</span>
                </div>
              ))}
            </div>}
          </div>

          {/* Modal Action CTA */}
          <div className="suite-modal-footer-actions">
            <button 
              className="suite-demo-btn"
              type="button"
              onClick={() => {
                onClose();
                onBookDemo(suite.name);
              }}
            >
              <span>{suite.actionLabel || `Jadwalkan Demo ${suite.name}`}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            <button className="suite-close-secondary-btn" type="button" onClick={onClose}>
              Kembali
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
