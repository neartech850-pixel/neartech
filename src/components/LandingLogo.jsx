import React from 'react';
import './LandingLogo.css';

export default function LandingLogo({ decorative = false, variant = 'auto' }) {
  return <span className="lp-reference-logo nt-ai-logo" data-variant={variant} role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : 'Neartech AI SOLUTION'} aria-hidden={decorative ? true : undefined}>
    <img className="nt-logo-light" src="/images/brand/neartech-ai-logo-light-v3.svg" width="509" height="144" alt="" aria-hidden="true" decoding="async" />
    <img className="nt-logo-dark" src="/images/brand/neartech-ai-logo-dark-v3.svg" width="509" height="144" alt="" aria-hidden="true" decoding="async" />
  </span>;
}
