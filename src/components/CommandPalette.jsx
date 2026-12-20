import React, { useEffect, useMemo, useRef, useState } from 'react';

export default function CommandPalette({
  isOpen,
  onClose,
  t,
  accents,
  accent,
  onSelectAccent,
  onToggleTheme,
  onToggleLang,
  onCopyEmail,
  onOpenCv,
  onLaunchSwarm,
}) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  const commands = useMemo(() => {
    const scrollTo = (selector) => {
      document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const list = [
      { id: 'nav-hero', group: t.groups.navigation, label: t.items.navHero, shortcut: 'G H', run: () => scrollTo('#hero') },
      { id: 'nav-about', group: t.groups.navigation, label: t.items.navAbout, shortcut: 'G A', run: () => scrollTo('#about') },
      { id: 'nav-flagships', group: t.groups.navigation, label: t.items.navFlagships, shortcut: 'G P', run: () => scrollTo('#flagships') },
      { id: 'nav-matrix', group: t.groups.navigation, label: t.items.navMatrix, shortcut: 'G M', run: () => scrollTo('#projects') },
      { id: 'nav-stack', group: t.groups.navigation, label: t.items.navStack, shortcut: 'G S', run: () => scrollTo('#stack') },
      { id: 'nav-formation', group: t.groups.navigation, label: t.items.navFormation, shortcut: 'G E', run: () => scrollTo('#formation') },
      { id: 'nav-contact', group: t.groups.navigation, label: t.items.navContact, shortcut: 'G C', run: () => scrollTo('#contact') },

      { id: 'act-cv', group: t.groups.actions, label: t.items.actCv, shortcut: 'CV', run: () => onOpenCv() },
      { id: 'act-email', group: t.groups.actions, label: t.items.actCopyEmail, shortcut: 'MAIL', run: () => onCopyEmail() },
      { id: 'act-flowmarket', group: t.groups.actions, label: t.items.actFlowmarket, shortcut: 'LIVE', run: () => window.open('https://flow-market-tau.vercel.app/', '_blank', 'noopener,noreferrer') },
      { id: 'act-github', group: t.groups.actions, label: t.items.actGithub, shortcut: '↗', run: () => window.open('https://github.com/haytamnajim', '_blank', 'noopener,noreferrer') },
      { id: 'act-linkedin', group: t.groups.actions, label: t.items.actLinkedin, shortcut: '↗', run: () => window.open('https://linkedin.com/in/haytamnajim', '_blank', 'noopener,noreferrer') },
      { id: 'act-swarm', group: t.groups.actions, label: t.items.actSwarm, shortcut: 'SWARM', run: () => onLaunchSwarm() },

      { id: 'pref-theme', group: t.groups.preferences, label: t.items.prefTheme, shortcut: 'T', run: (e) => onToggleTheme(e) },
      { id: 'pref-lang', group: t.groups.preferences, label: t.items.prefLang, shortcut: 'FR/EN', run: () => onToggleLang() },
      ...accents.map((item) => ({
        id: `pref-accent-${item.id}`,
        group: t.groups.preferences,
        label: `${t.items.prefAccentPrefix} ${item.name}`,
        dotColor: item.value,
        shortcut: accent === item.id ? '●' : '',
        run: () => onSelectAccent(item.id),
      })),
    ];

    return list;
  }, [t, accents, accent, onSelectAccent, onToggleTheme, onToggleLang, onCopyEmail, onOpenCv, onLaunchSwarm]);

  const filtered = useMemo(() => {
    const clean = query.trim().toLowerCase();
    if (!clean) return commands;
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(clean) ||
        cmd.group.toLowerCase().includes(clean)
    );
  }, [commands, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      return undefined;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  if (!isOpen) return null;

  const runCommand = (cmd, event) => {
    onClose();
    cmd.run(event);
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setSelectedIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setSelectedIndex((prev) => (filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0));
      return;
    }
    if (event.key === 'Enter' && filtered[selectedIndex]) {
      event.preventDefault();
      runCommand(filtered[selectedIndex], event);
    }
  };

  return (
    <div
      className="modal-backdrop cmd-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="presentation"
    >
      <section
        className="glass-card cmd-palette"
        role="dialog"
        aria-modal="true"
        aria-label={t.aria}
        onKeyDown={handleKeyDown}
      >
        <div className="cmd-input-wrap">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            className="cmd-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.placeholder}
            aria-label={t.aria}
          />
          <kbd className="cmd-kbd">ESC</kbd>
        </div>

        <div className="cmd-list" role="listbox">
          {filtered.length === 0 ? (
            <div className="cmd-empty">{t.empty}</div>
          ) : (
            filtered.map((cmd, index) => (
              <button
                key={cmd.id}
                type="button"
                role="option"
                aria-selected={index === selectedIndex}
                className={`cmd-item ${index === selectedIndex ? 'is-selected' : ''}`}
                onMouseEnter={() => setSelectedIndex(index)}
                onClick={(e) => runCommand(cmd, e)}
              >
                <span className="cmd-item-left">
                  {cmd.dotColor ? (
                    <span className="cmd-dot" style={{ background: cmd.dotColor }} />
                  ) : (
                    <span className="cmd-group-tag">{cmd.group}</span>
                  )}
                  <span className="cmd-item-label">{cmd.label}</span>
                </span>
                {cmd.shortcut && <kbd className="cmd-kbd">{cmd.shortcut}</kbd>}
              </button>
            ))
          )}
        </div>

        <footer className="cmd-footer">
          <span>{t.hintNav}</span>
        </footer>
      </section>
    </div>
  );
}
