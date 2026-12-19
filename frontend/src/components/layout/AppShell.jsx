import { useCallback, useEffect, useState } from 'react';
import { BrandMark, MenuIcon } from '../icons';
import './AppShell.css';

// Sidebar + main layout. Below 900px the sidebar becomes an off-canvas menu.
// `sidebar` is a render function that receives `closeMenu`, so nav clicks can close it on mobile.
export default function AppShell({ sidebar, children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <div className="shell" data-menu-open={menuOpen || undefined}>
      <header className="shell__topbar">
        <button
          type="button"
          className="btn btn--icon"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls="sidebar"
        >
          <MenuIcon size={18} />
        </button>
        <span className="shell__topbar-brand">
          <BrandMark size={20} />
          BugBase
        </span>
      </header>

      <aside id="sidebar" className="shell__sidebar">
        {sidebar(closeMenu)}
      </aside>
      <div className="shell__scrim" onClick={closeMenu} aria-hidden="true" />

      <main className="shell__main">{children}</main>
    </div>
  );
}
