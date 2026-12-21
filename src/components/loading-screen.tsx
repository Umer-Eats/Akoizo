'use client';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * The one loading screen for long waits: a plain page with the Akoizo mark and
 * "Loading" under it. It appears only once a wait passes a short delay, so quick
 * loads never flash it (a timer, not CSS, so it holds with Motion off too). Rendered into <body> so a moving page (whose
 * transform would trap a fixed child) can't shift it.
 */
export function LoadingScreen({
  label = 'Loading',
  delay = 350,
}: {
  label?: string;
  delay?: number;
}) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => {
    let shown = false;
    const timer = window.setTimeout(() => {
      shown = true;
      setHost(document.body);
    }, delay);
    return () => {
      window.clearTimeout(timer);
      if (!shown) return;
      // The page that was waiting arrives with its own reveal (transitions.css).
      const root = document.documentElement;
      root.dataset.loaded = '';
      window.setTimeout(() => delete root.dataset.loaded, 700);
    };
  }, [delay]);
  const screen = (
    <div className="akz-loading" role="status" aria-live="polite">
      <span className="akz-loading-brand" aria-hidden="true">
        <span className="akz-loading-mark" />
        akoizo
      </span>
      <span className="akz-loading-label">{label}</span>
      <span className="akz-loading-bar" aria-hidden="true" />
    </div>
  );
  return host ? createPortal(screen, host) : null;
}
