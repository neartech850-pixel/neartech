import React from 'react';
import { useLocation } from 'react-router-dom';
import './SuiteDesign.css';

// Presentation only: existing routes, page components, and handlers stay intact.
export default function SuiteDesign({ children }) {
  const { pathname } = useLocation();
  const suite = pathname.match(/^\/(nearschool|nearclinic|nearresto|nearretail)(?:\/|$)/)?.[1];
  if (!suite) return children;

  return <div className="suite-design" data-suite={suite} data-theme="light">{children}</div>;
}
