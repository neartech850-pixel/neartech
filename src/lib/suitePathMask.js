const suitePaths = [
  { original: '/nearschool', masked: '/q8m4z7k2v9x5n3c1' },
  { original: '/nearclinic', masked: '/p3v8n6r2x5c9w4k7' },
  { original: '/nearresto', masked: '/w7k2m9q4z6p3x8v5' },
  { original: '/nearretail', masked: '/x5r9c3v7n2m8q4k' },
];

function replaceSuitePrefix(pathname, fromKey, toKey) {
  const suite = suitePaths.find(({ [fromKey]: prefix }) => (
    pathname === prefix || pathname.startsWith(`${prefix}/`)
  ));
  if (!suite) return pathname;
  return `${suite[toKey]}${pathname.slice(suite[fromKey].length)}`;
}

function replaceCurrentPath(fromKey, toKey) {
  const pathname = replaceSuitePrefix(window.location.pathname, fromKey, toKey);
  if (pathname === window.location.pathname) return;
  window.history.replaceState(
    window.history.state,
    '',
    `${pathname}${window.location.search}${window.location.hash}`,
  );
}

// Translate an opaque deep link before BrowserRouter reads its initial location.
export function normalizeSuitePathForRouter() {
  replaceCurrentPath('masked', 'original');
}

// Keep legacy links working while showing the opaque path in the address bar.
export function maskSuitePathInAddressBar(pathname, search = '', hash = '') {
  const maskedPath = replaceSuitePrefix(pathname, 'original', 'masked');
  if (maskedPath === pathname) return;
  window.history.replaceState(
    window.history.state,
    '',
    `${maskedPath}${search}${hash}`,
  );
}

export function normalizeSuitePathOnHistoryNavigation() {
  replaceCurrentPath('masked', 'original');
}
