'use client';
import { useState, useEffect } from 'react';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

export function SidebarToggle({ id }: { id: string }) {
  const [hidden, setHidden] = useState(false);
  const key = 'akoizo:' + id + ':hidden';
  useEffect(() => {
    try {
      setHidden(localStorage.getItem(key) === 'true');
    } catch {
      /* Storage is optional. */
    }
  }, [key]);
  function toggle() {
    setHidden(!hidden);
    try {
      localStorage.setItem(key, String(!hidden));
    } catch {
      /* The control still works for this page. */
    }
  }
  const label = hidden ? 'Show sidebar' : 'Hide sidebar';
  return (
    <button
      type="button"
      className="sidebar-toggle"
      aria-controls={id}
      aria-expanded={!hidden}
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      {hidden ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
    </button>
  );
}
