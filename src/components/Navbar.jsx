import React from 'react';

export default function Navbar({
  activeSection,
  theme,
  toggleTheme,
  mobileOpen,
  toggleMobile,
  closeMobile,
  lang,
  onToggleLang,
  onOpenCmd,
  t,
}) {
  return (
    <header className="dock-container">
      {mobileOpen && (
        <div
          className="mobile-nav-backdrop"
          onClick={closeMobile}
          aria-hidden="true"
        />
      )}
      <nav className="nav-dock" aria-label={t.navAria}>
        <a href="#hero" className="nav-brand" aria-label={t.brandAria} onClick={closeMobile}>
          <span className="brand-monogram">HN</span>
          <span className="brand-label">HAITAM<span className="brand-dot">.</span></span>
        </a>

        <div className={`nav-links ${mobileOpen ? 'is-open' : ''}`}>
          {t.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`nav-item ${activeSection === link.href.slice(1) ? 'active' : ''}`}
              onClick={closeMobile}
              aria-current={activeSection === link.href.slice(1) ? 'page' : undefined}
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="dock-right">
          <div className="dock-status" title={t.statusTitle}>
            <span className="status-dot" />
            <span className="status-text">{t.statusText}</span>
          </div>
          <button
            className="cmd-trigger-btn"
            type="button"
            onClick={onOpenCmd}
            aria-label={t.cmdAria}
            title={t.cmdTitle}
          >
            <span>⌘K</span>
          </button>
          <button
            className="lang-toggle"
            type="button"
            onClick={onToggleLang}
            aria-label={t.langSwitchAria}
            title={t.langSwitchTitle}
          >
            <span className={`lang-opt ${lang === 'fr' ? 'is-active' : ''}`}>FR</span>
            <span className="lang-sep" aria-hidden="true">/</span>
            <span className={`lang-opt ${lang === 'en' ? 'is-active' : ''}`}>EN</span>
          </button>
          <a href="#contact" className="dock-cta" onClick={closeMobile}>{t.dispatch}</a>
          <div className="dock-controls">
            <button
              className="theme-toggle"
              type="button"
              onClick={(e) => toggleTheme(e)}
              aria-label={theme === 'light' ? t.themeDark : t.themeLight}
              title={t.themeTitle}
            >
              {theme === 'light' ? (
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                </svg>
              )}
            </button>
            <button
              className="mobile-menu-toggle"
              type="button"
              onClick={toggleMobile}
              aria-label={mobileOpen ? t.menuClose : t.menuOpen}
              aria-expanded={mobileOpen}
              title="Menu"
            >
              {mobileOpen ? (
                <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 7h16M4 12h16M4 17h16" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </nav>
    </header>
  );
}
