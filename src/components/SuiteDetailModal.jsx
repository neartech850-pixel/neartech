import React from 'react';
import { X, Check, ArrowRight, Sparkles, Building, Target, Layers } from 'lucide-react';

export default function SuiteDetailModal({ suite, onClose, onBookDemo }) {
  if (!suite) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card-dialog suite-detail-dialog" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={onClose} aria-label="Tutup Modal">
          <X size={20} />
        </button>

        {/* Modal Top Header with Suite Brand Color */}
        <div 
          className="suite-modal-header" 
          style={{ backgroundColor: suite.color }}
        >
          <span className="suite-modal-page-badge">{suite.page}</span>
          <h2 className="suite-modal-title">{suite.name}</h2>
          <p className="suite-modal-sub">{suite.subtitle}</p>
        </div>

        <div className="suite-modal-body">
          {/* Overview */}
          <div className="suite-info-block">
            <h4 className="block-title">
              <Sparkles size={18} color={suite.color} />
              <span>Tentang Produk</span>
            </h4>
            <p className="block-text">{suite.description}</p>
          </div>

          {/* Target Industry */}
          <div className="suite-info-block">
            <h4 className="block-title">
              <Target size={18} color={suite.color} />
              <span>Target Pengguna</span>
            </h4>
            <p className="target-badge-text">{suite.target}</p>
          </div>

          {/* Key Modules */}
          <div className="suite-info-block">
            <h4 className="block-title">
              <Layers size={18} color={suite.color} />
              <span>Modul &amp; Fitur Utama</span>
            </h4>
            <div className="modal-modules-grid">
              {suite.modules?.map((mod, i) => (
                <div key={i} className="modal-module-chip">
                  <div className="chip-check-circle" style={{ backgroundColor: suite.color }}>
                    <Check size={12} color="#FFFFFF" strokeWidth={3} />
                  </div>
                  <span>{mod}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Modal Action CTA */}
          <div className="suite-modal-footer-actions">
            <button 
              className="suite-demo-btn"
              style={{ backgroundColor: suite.color }}
              onClick={() => {
                onClose();
                onBookDemo(suite.name);
              }}
            >
              <span>Jadwalkan Demo {suite.name}</span>
              <ArrowRight size={16} />
            </button>
            <button className="suite-close-secondary-btn" onClick={onClose}>
              Kembali
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
