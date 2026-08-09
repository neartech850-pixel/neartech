import React from 'react';

/**
 * MacbookKeyboardDeck Component
 * Renders a pixel-perfect, highly realistic MacBook Pro keyboard base with:
 * - Unibody aluminum top deck with side speaker grilles
 * - Recessed matte black keyboard well
 * - Ultra-neat chiclet keyboard keys across 6 rows
 * - Centered glass trackpad with subtle border & highlight
 * - Front unibody edge with CNC thumb notch
 */
const MacbookKeyboardDeck = ({ size = 'normal' }) => {
  return (
    <div className={`macbook-base-deck ${size === 'large' ? 'deck-large' : 'deck-normal'}`}>
      {/* Aluminum Top Plate with Keyboard Well & Speakers */}
      <div className="deck-top-plate">
        {/* Left Speaker Grille */}
        <div className="speaker-grille speaker-left">
          <span className="grille-line"></span>
          <span className="grille-line"></span>
          <span className="grille-line"></span>
        </div>

        {/* Recessed Keyboard Well */}
        <div className="keyboard-well">
          {/* Row 1: Function / Touch Bar row */}
          <div className="keyboard-row row-fn">
            <div className="key key-esc"></div>
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={`fn-${i}`} className="key key-f"></div>
            ))}
            <div className="key key-touchid"></div>
          </div>

          {/* Row 2: Number Row */}
          <div className="keyboard-row row-num">
            {Array.from({ length: 13 }).map((_, i) => (
              <div key={`num-${i}`} className="key key-std"></div>
            ))}
            <div className="key key-backspace"></div>
          </div>

          {/* Row 3: QWERTY Row */}
          <div className="keyboard-row row-qwerty">
            <div className="key key-tab"></div>
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={`q-${i}`} className="key key-std"></div>
            ))}
            <div className="key key-pipe"></div>
          </div>

          {/* Row 4: ASDF Row */}
          <div className="keyboard-row row-asdf">
            <div className="key key-caps"></div>
            {Array.from({ length: 11 }).map((_, i) => (
              <div key={`a-${i}`} className="key key-std"></div>
            ))}
            <div className="key key-enter"></div>
          </div>

          {/* Row 5: ZXCV Row */}
          <div className="keyboard-row row-zxcv">
            <div className="key key-lshift"></div>
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={`z-${i}`} className="key key-std"></div>
            ))}
            <div className="key key-rshift"></div>
          </div>

          {/* Row 6: Spacebar & Modifiers Row */}
          <div className="keyboard-row row-space">
            <div className="key key-mod"></div>
            <div className="key key-mod"></div>
            <div className="key key-mod"></div>
            <div className="key key-cmd"></div>
            <div className="key key-spacebar"></div>
            <div className="key key-cmd"></div>
            <div className="key key-mod"></div>
            <div className="key-arrows-group">
              <div className="key key-arrow-left"></div>
              <div className="key-arrow-stacked">
                <div className="key key-arrow-up"></div>
                <div className="key key-arrow-down"></div>
              </div>
              <div className="key key-arrow-right"></div>
            </div>
          </div>
        </div>

        {/* Right Speaker Grille */}
        <div className="speaker-grille speaker-right">
          <span className="grille-line"></span>
          <span className="grille-line"></span>
          <span className="grille-line"></span>
        </div>
      </div>

      {/* Palm Rest & Precision Glass Trackpad */}
      <div className="deck-palm-rest">
        <div className="macbook-glass-trackpad"></div>
      </div>

      {/* Front Edge Bevel & Center Thumb Notch */}
      <div className="deck-front-bevel">
        <div className="deck-thumb-notch"></div>
      </div>

      {/* Under-chassis lip */}
      <div className="deck-bottom-lip"></div>
    </div>
  );
};

export default MacbookKeyboardDeck;
