import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Navbar from './components/Navbar.jsx';
import AiAssistant from './components/AiAssistant.jsx';
import ProjectModal from './components/ProjectModal.jsx';
import CvModal from './components/CvModal.jsx';
import CommandPalette from './components/CommandPalette.jsx';
import { TRANSLATIONS } from './i18n/translations.js';

const ACCENTS = [
  { id: 'crimson', name: 'Crimson', value: '#ef4444' },
  { id: 'orange', name: 'Orange', value: '#f97316' },
  { id: 'amber', name: 'Amber', value: '#f59e0b' },
  { id: 'emerald', name: 'Emerald', value: '#10b981' },
  { id: 'cyan', name: 'Cyan', value: '#06b6d4' },
  { id: 'violet', name: 'Violet', value: '#8b5cf6' },
  { id: 'pink', name: 'Pink', value: '#ec4899' },
];

function hexToRgbString(hex) {
  const match = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex);
  return match
    ? `${parseInt(match[1], 16)}, ${parseInt(match[2], 16)}, ${parseInt(match[3], 16)}`
    : '239, 68, 68';
}

function AuroraCanvas({ accent }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const hex = ACCENTS.find((item) => item.id === accent)?.value || '#ef4444';
    const rgb = hexToRgbString(hex);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = window.innerWidth;
    let height = window.innerHeight;
    let animationFrameId = null;
    let isRunning = true;
    let frame = 0;
    const mouse = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };
    const orbs = [
      { x: 0.35, y: 0.40, radius: 0.50, vx: 0.0003, vy: 0.0002, color: `rgba(${rgb}, 0.14)` },
      { x: 0.70, y: 0.45, radius: 0.42, vx: -0.0002, vy: 0.0003, color: `rgba(${rgb}, 0.09)` },
      { x: 0.50, y: 0.80, radius: 0.48, vx: 0.0002, vy: -0.0002, color: 'rgba(255, 255, 255, 0.03)' },
    ];

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    const onMouseMove = (event) => {
      mouse.targetX = event.clientX / width;
      mouse.targetY = event.clientY / height;
    };
    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    const render = () => {
      if (!isRunning) return;
      frame++;
      mouse.x += (mouse.targetX - mouse.x) * 0.04;
      mouse.y += (mouse.targetY - mouse.y) * 0.04;
      ctx.clearRect(0, 0, width, height);
      orbs.forEach((orb) => {
        orb.x += orb.vx;
        orb.y += orb.vy;
        if (orb.x < 0.1 || orb.x > 0.9) orb.vx *= -1;
        if (orb.y < 0.1 || orb.y > 0.9) orb.vy *= -1;
        const px = (orb.x + (mouse.x - 0.5) * 0.06) * width;
        const py = (orb.y + (mouse.y - 0.5) * 0.06) * height;
        const r = orb.radius * Math.min(width, height);
        const gradient = ctx.createRadialGradient(px, py, 0, px, py, r);
        gradient.addColorStop(0, orb.color);
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      });

      const centerX = width * 0.5 + (mouse.x - 0.5) * 20;
      const centerY = height * 0.45 + (mouse.y - 0.5) * 20;
      const baseR = (frame * 0.4) % 120;
      ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        const ringRadius = baseR + i * 140;
        const alpha = Math.max(0, 0.04 - (ringRadius / (Math.max(width, height) * 0.7)) * 0.04);
        if (alpha > 0.005) {
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      animationFrameId = requestAnimationFrame(render);
    };
    const startLoop = () => {
      if (!isRunning) {
        isRunning = true;
        render();
      }
    };
    const stopLoop = () => {
      isRunning = false;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    resize();
    startLoop();

    return () => {
      stopLoop();
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [accent]);

  return <canvas id="aurora-canvas" ref={canvasRef} aria-hidden="true" />;
}

function AnimatedStatValue({ target }) {
  const numeric = parseInt(target, 10);
  const isNumber = !Number.isNaN(numeric) && String(numeric) === String(target).trim();
  const [value, setValue] = useState(isNumber ? 0 : target);

  useEffect(() => {
    if (!isNumber) {
      setValue(target);
      return undefined;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(numeric);
      return undefined;
    }
    let rafId = null;
    const duration = 900;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * numeric));
      if (progress < 1) rafId = requestAnimationFrame(step);
    };

    const delay = window.setTimeout(() => {
      rafId = requestAnimationFrame(step);
    }, 260);

    return () => {
      window.clearTimeout(delay);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isNumber, numeric, target]);

  return <>{value}</>;
}

function Toast({ message }) {
  return (
    <div id="toast" className={`toast-notification ${message ? 'show' : ''}`} aria-live="polite">
      <span className="toast-icon">✓</span>
      <span className="toast-text" id="toast-message">{message}</span>
    </div>
  );
}

function SwarmLaunchButton({ t }) {
  const [visible, setVisible] = React.useState(false);

  // Show the button after 2s — long enough for the first-visit swarm to boot
  React.useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), 2000);
    return () => window.clearTimeout(timer);
  }, []);

  const handleLaunch = () => {
    if (typeof window.launchSwarm === 'function') {
      window.launchSwarm();
    }
  };

  return (
    <button
      className={`swarm-launch-btn ${visible ? 'is-visible' : ''}`}
      onClick={handleLaunch}
      title={t.title}
      aria-label={t.aria}
      type="button"
    >
      <span className="swarm-btn-icon" aria-hidden="true">
        <svg viewBox="0 0 16 16" width="11" height="11" fill="currentColor">
          <polygon points="3,1 14,8 3,15" />
        </svg>
      </span>
      <span className="swarm-btn-label">{t.label}</span>
      <span className="swarm-btn-pulse" aria-hidden="true" />
    </button>
  );
}

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('portfolio-lang') === 'en' ? 'en' : 'fr';
    } catch {
      return 'fr';
    }
  });
  const [theme, setTheme] = useState('dark');
  const [themePulse, setThemePulse] = useState(null);
  const [accent, setAccent] = useState('crimson');
  const [wheelOpen, setWheelOpen] = useState(false);
  const [hoveredAccent, setHoveredAccent] = useState(null);
  const [flashKey, setFlashKey] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [activeLayer, setActiveLayer] = useState(1);
  const [filter, setFilter] = useState('all');
  const [filterTick, setFilterTick] = useState(0);
  const [toast, setToast] = useState('');
  const [contactLoading, setContactLoading] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactHighlight, setContactHighlight] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [lightboxWorkflow, setLightboxWorkflow] = useState(null);
  const [cvOpen, setCvOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const scrollBarRef = useRef(null);
  const firstAccent = useRef(true);
  const themePulseTimerRef = useRef(null);
  const wheelAnchorRef = useRef(null);
  const heroSectionRef = useRef(null);
  const portraitWrapRef = useRef(null);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.metaTitle;
    try { localStorage.setItem('portfolio-lang', lang); } catch {}
  }, [lang, t.metaTitle]);

  useEffect(() => {
    const saved = (() => { try { return localStorage.getItem('portfolio-theme'); } catch { return null; } })();
    const next = saved === 'light' ? 'light' : 'dark';
    setTheme(next);
    document.body.setAttribute('data-theme', next);
    document.documentElement.style.colorScheme = next;
  }, []);

  useEffect(() => {
    const saved = (() => { try { return localStorage.getItem('portfolio-accent'); } catch { return null; } })();
    const next = ACCENTS.some((item) => item.id === saved) ? saved : 'crimson';
    setAccent(next);
    document.body.setAttribute('data-accent', next);
  }, []);

  useEffect(() => {
    document.body.setAttribute('data-accent', accent);
    try { localStorage.setItem('portfolio-accent', accent); } catch {}
    if (firstAccent.current) {
      firstAccent.current = false;
      return;
    }
    setFlashKey((key) => key + 1);
    document.body.classList.remove('accent-change');
    void document.body.offsetWidth;
    document.body.classList.add('accent-change');
    const timeout = window.setTimeout(() => document.body.classList.remove('accent-change'), 650);
    return () => window.clearTimeout(timeout);
  }, [accent]);

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    try { localStorage.setItem('portfolio-theme', theme); } catch {}
  }, [theme]);

  useEffect(() => {
    const bar = scrollBarRef.current;
    if (!bar) return;
    const update = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      bar.style.width = `${scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0}%`;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const sections = document.querySelectorAll('section[id]');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveSection(entry.target.id);
      });
    }, { threshold: 0.3 });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const revealItems = document.querySelectorAll('.section-header, .flagship-card, .subgrid-card, .bento-card, .stack-card, .about-grid, .contact-card');
    revealItems.forEach((item) => {
      item.classList.add('reveal-item');
      const parent = item.parentElement;
      if (parent && (parent.classList.contains('bento-grid') || parent.classList.contains('stack-grid') || parent.classList.contains('flagship-subgrid'))) {
        const index = Array.from(parent.children).indexOf(item);
        if (index > 0) item.style.setProperty('--reveal-delay', `${Math.min(index * 70, 350)}ms`);
      }
    });
    const observer = new IntersectionObserver((entries, revealObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -28px 0px' });
    revealItems.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const heroEl = heroSectionRef.current;
    const wrapEl = portraitWrapRef.current;
    if (!heroEl || !wrapEl) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const onPointerMove = (event) => {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      const rect = heroEl.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      wrapEl.style.setProperty('--px', `${(nx * 10).toFixed(2)}px`);
      wrapEl.style.setProperty('--py', `${(ny * 8).toFixed(2)}px`);
    };

    const onPointerLeave = () => {
      wrapEl.style.setProperty('--px', '0px');
      wrapEl.style.setProperty('--py', '0px');
    };

    heroEl.addEventListener('pointermove', onPointerMove, { passive: true });
    heroEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
    return () => {
      heroEl.removeEventListener('pointermove', onPointerMove);
      heroEl.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  const handleCardSpotlight = (event) => {
    if (event.pointerType && event.pointerType !== 'mouse') return;
    const card = event.target.closest?.('.glass-card, .hud-card');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${(event.clientX - rect.left).toFixed(1)}px`);
    card.style.setProperty('--my', `${(event.clientY - rect.top).toFixed(1)}px`);
  };

  useEffect(() => {
    let played = false;

    const play = () => {
      if (played) return;
      played = true;
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        const ctx = new AudioContext();
        // Resume is required on mobile after a user gesture
        const doPlay = () => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(330, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.28);
          gain.gain.setValueAtTime(0.0001, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.07, ctx.currentTime + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.36);
          osc.connect(gain).connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.38);
        };
        if (ctx.state === 'suspended') {
          ctx.resume().then(doPlay).catch(() => {});
        } else {
          doPlay();
        }
      } catch {}
    };

    const timeout = window.setTimeout(play, 1300);

    const onInteraction = () => {
      window.clearTimeout(timeout);
      play();
      window.removeEventListener('touchstart', onInteraction);
      window.removeEventListener('pointerdown', onInteraction);
    };
    window.addEventListener('touchstart', onInteraction, { once: true, passive: true });
    window.addEventListener('pointerdown', onInteraction, { once: true, passive: true });

    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener('touchstart', onInteraction);
      window.removeEventListener('pointerdown', onInteraction);
    };
  }, []);

  const copyEmail = () => {
    const email = 'haytamnajim07@gmail.com';
    const show = (message) => {
      setToast(message);
      window.setTimeout(() => setToast(''), 3200);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email)
        .then(() => show(`${t.contact.copiedToast} ${email}`))
        .catch(() => show(`${t.contact.directEmailToast} ${email}`));
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = email;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        show(`${t.contact.copiedToast} ${email}`);
      } catch {
        show(`${t.contact.directEmailToast} ${email}`);
      }
      document.body.removeChild(textarea);
    }
  };

  const submitContact = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    data.append('access_key', '0845bad0-cd00-4740-aad1-0ee27b0c767f');
    setContactLoading(true);
    try {
      const response = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: data });
      const result = await response.json();
      if (result.success) {
        setContactForm({ name: '', email: '', message: '' });
        setToast(t.contact.sentToast);
      } else {
        setToast(t.contact.errorToast);
      }
    } catch {
      setToast(t.contact.networkToast);
    } finally {
      setContactLoading(false);
      window.setTimeout(() => setToast(''), 3200);
    }
  };

  const toggleMobileMenu = () => setMobileOpen((open) => !open);
  const closeMobileMenu = () => setMobileOpen(false);
  const toggleLang = () => setLang((prev) => (prev === 'fr' ? 'en' : 'fr'));

  const showToast = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 3400);
  };

  const prefillContact = (values, toastMessage) => {
    setContactForm((prev) => ({
      name: values.name ?? prev.name,
      email: values.email ?? prev.email,
      message: values.message ?? prev.message,
    }));
    setContactHighlight(true);
    window.setTimeout(() => setContactHighlight(false), 1600);
    document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    showToast(toastMessage || t.contact.smartFilledToast);
  };

  const handleDiscussProject = (project) => {
    setSelectedProject(null);
    const intro =
      lang === 'en'
        ? `Hello Haitam, I'd like to discuss your project "${project.title}" and a potential collaboration.`
        : `Bonjour Haitam, je souhaite échanger au sujet de votre projet « ${project.title} » et d’une éventuelle collaboration.`;
    prefillContact({ message: intro });
  };

  useEffect(() => {
    const onGlobalKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCmdOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (themePulseTimerRef.current) window.clearTimeout(themePulseTimerRef.current);
    };
  }, []);

  const toggleTheme = (event) => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    const rect = event?.currentTarget?.getBoundingClientRect?.();
    const x = event?.clientX || (rect ? rect.left + rect.width / 2 : window.innerWidth / 2);
    const y = event?.clientY || (rect ? rect.top + rect.height / 2 : window.innerHeight / 2);

    document.documentElement.style.setProperty('--theme-x', `${x}px`);
    document.documentElement.style.setProperty('--theme-y', `${y}px`);

    if (themePulseTimerRef.current) window.clearTimeout(themePulseTimerRef.current);
    setThemePulse({ key: Date.now(), mode: nextTheme });
    themePulseTimerRef.current = window.setTimeout(() => setThemePulse(null), 820);

    const applyTheme = () => {
      document.body.setAttribute('data-theme', nextTheme);
      document.documentElement.style.colorScheme = nextTheme;
      flushSync(() => {
        setTheme(nextTheme);
      });
    };

    if (typeof document.startViewTransition === 'function') {
      document.documentElement.classList.add('vt-theme-active');
      const transition = document.startViewTransition(applyTheme);
      transition.finished.finally(() => {
        document.documentElement.classList.remove('vt-theme-active');
      });
    } else {
      applyTheme();
    }
  };

  useEffect(() => {
    if (!wheelOpen) return undefined;
    const onPointerDown = (event) => {
      if (wheelAnchorRef.current && !wheelAnchorRef.current.contains(event.target)) {
        setWheelOpen(false);
        setHoveredAccent(null);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setWheelOpen(false);
        setHoveredAccent(null);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [wheelOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const activeLayerData = t.flagships.layerData[activeLayer];
  const activeAccentItem = ACCENTS.find((item) => item.id === accent) || ACCENTS[0];
  const centerAccentItem = hoveredAccent || activeAccentItem;

  return (
    <>
      <div className="scroll-progress" aria-hidden="true"><span ref={scrollBarRef} /></div>
      <AuroraCanvas accent={accent} />

      <Navbar
        activeSection={activeSection}
        theme={theme}
        toggleTheme={toggleTheme}
        mobileOpen={mobileOpen}
        toggleMobile={toggleMobileMenu}
        closeMobile={closeMobileMenu}
        lang={lang}
        onToggleLang={toggleLang}
        onOpenCmd={() => setCmdOpen(true)}
        t={t.nav}
      />

      <main onPointerMove={handleCardSpotlight}>
        <section id="hero" className="hero-section" ref={heroSectionRef}>
          <div className="hero-bg-grid" aria-hidden="true"><div className="grid-line line-1" /><div className="grid-line line-2" /><div className="grid-line line-3" /></div>
          <div className="hero-wordmark-svg" aria-hidden="true">
            <svg viewBox="0 0 1000 215" preserveAspectRatio="xMidYMid meet">
              <defs>
                <clipPath id="portfolio-letter-clip">
                  <text x="0" y="205" fontSize="270" textLength="1000" lengthAdjust="spacingAndGlyphs">PORTFOLIO</text>
                </clipPath>
                <linearGradient id="portfolio-data-sweep" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="transparent" />
                  <stop offset="45%" stopColor="var(--accent-red)" stopOpacity="0.22" />
                  <stop offset="50%" stopColor="#ffffff" stopOpacity="0.35" />
                  <stop offset="55%" stopColor="var(--accent-red)" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="transparent" />
                </linearGradient>
                <pattern id="portfolio-micro-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                  <path d="M 24 0 L 0 0 0 24" fill="none" stroke="var(--accent-red)" strokeWidth="0.45" strokeOpacity="0.2" />
                </pattern>
              </defs>

              <text className="wordmark-base" x="0" y="205" fontSize="270" textLength="1000" lengthAdjust="spacingAndGlyphs">PORTFOLIO</text>

              <g clipPath="url(#portfolio-letter-clip)">
                <rect x="0" y="0" width="1000" height="215" fill="url(#portfolio-micro-grid)" />

                {/* Static AI circuit backbone */}
                <g className="circuit-backbone" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M 10 58 H 145 L 175 88 H 325 L 355 58 H 510 L 545 92 H 720 L 755 58 H 990" />
                  <path d="M 10 112 H 215 L 245 142 H 430 L 465 107 H 640 L 675 142 H 850 L 885 112 H 990" />
                  <path d="M 10 166 H 130 L 160 136 H 295 L 325 166 H 555 L 590 131 H 775 L 810 166 H 990" />
                  <path d="M 175 20 V 88 M 355 58 V 185 M 545 92 V 195 M 755 18 V 131 M 885 35 V 175" />
                </g>

                {/* Flowing energy pulses along the circuits */}
                <g className="circuit-pulses" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <path className="circuit-pulse pulse-1" d="M 10 58 H 145 L 175 88 H 325 L 355 58 H 510 L 545 92 H 720 L 755 58 H 990" />
                  <path className="circuit-pulse pulse-2" d="M 10 112 H 215 L 245 142 H 430 L 465 107 H 640 L 675 142 H 850 L 885 112 H 990" />
                  <path className="circuit-pulse pulse-3" d="M 10 166 H 130 L 160 136 H 295 L 325 166 H 555 L 590 131 H 775 L 810 166 H 990" />
                  <path className="circuit-pulse pulse-4" d="M 990 88 H 845 L 810 120 H 635 L 600 88 H 410 L 375 120 H 190 L 155 88 H 10" />
                </g>

                {/* Neural nodes at circuit junctions */}
                <g className="circuit-nodes">
                  <circle className="circuit-node n-1" cx="72" cy="58" r="3.4" />
                  <circle className="circuit-node n-2" cx="175" cy="88" r="4" />
                  <circle className="circuit-node n-3" cx="245" cy="142" r="3.6" />
                  <circle className="circuit-node n-4" cx="355" cy="58" r="4.2" />
                  <circle className="circuit-node n-5" cx="465" cy="107" r="3.5" />
                  <circle className="circuit-node n-6" cx="545" cy="92" r="4.2" />
                  <circle className="circuit-node n-7" cx="640" cy="107" r="3.5" />
                  <circle className="circuit-node n-8" cx="755" cy="58" r="4" />
                  <circle className="circuit-node n-9" cx="850" cy="142" r="3.6" />
                  <circle className="circuit-node n-10" cx="935" cy="112" r="3.8" />
                </g>

                {/* Subtle data sweep beam across P -> O */}
                <rect className="wordmark-data-beam" x="-260" y="0" width="260" height="215" fill="url(#portfolio-data-sweep)" />
              </g>

              <text className="wordmark-stroke" x="0" y="205" fontSize="270" textLength="1000" lengthAdjust="spacingAndGlyphs">PORTFOLIO</text>
            </svg>
          </div>
          <div className="hero-stage-grid">
            <div className="hero-flank left-flank">
              <div className="hero-script">{t.hero.greeting}</div>
              <h1 className="hero-name">HAITAM<span className="accent-red-dot">.</span></h1>
              <div className="hero-role-pill"><span className="pill-dot">●</span><span>{t.hero.rolePill}</span></div>
              <p className="hero-desc">
                {t.hero.descLead}
                <strong>{t.hero.descStrong1}</strong>
                {t.hero.descMid}
                <strong>{t.hero.descStrong2}</strong>
                {t.hero.descTail}
              </p>
              <div className="hero-actions">
                <a href="#contact" className="btn btn-crimson">
                  <span>{t.hero.ctaContact}</span>
                  <svg className="btn-arrow" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                </a>
                <a href="#flagships" className="btn btn-glass"><span>{t.hero.ctaProjects}</span></a>
                <button type="button" className="btn btn-glass btn-cv" onClick={() => setCvOpen(true)}>
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="12" y1="18" x2="12" y2="12" />
                    <polyline points="9 15 12 18 15 15" />
                  </svg>
                  <span>{t.hero.ctaCv}</span>
                </button>
              </div>
              <div className="hero-stats-row">
                {t.hero.stats.map((stat) => (
                  <div key={stat.lbl} className="hero-stat-box">
                    <span className="stat-val"><AnimatedStatValue target={stat.val} /></span>
                    <span className="stat-lbl">{stat.lbl}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="hero-center-col">
              <div className="hero-cutout-wrap" ref={portraitWrapRef}>
                <div className="hero-portrait-panel" aria-hidden="true" />
                <img src="/haytam-photo.jpg" alt="HAITAM NAJIM" className="hero-cutout-img" width="480" height="480" loading="eager" />
                <div className="cutout-status-badge"><span className="status-pulse-red">●</span><span>{t.hero.statusBadge}</span></div>
              </div>
            </div>

            <div className="hero-flank right-flank">
              <div className="hud-stack">
                {t.hero.hudCards.map((card) => (
                  <div key={card.idx} className="hud-card">
                    <div className="hud-card-header">
                      <span className="hud-idx">{card.idx}</span>
                      <span className="hud-tag">{card.tag}</span>
                    </div>
                    <div className="hud-card-title">{card.title}</div>
                    <div className="hud-card-desc">{card.desc}</div>
                  </div>
                ))}
                <div className="hud-tech-tags">
                  <span className="tech-tag">React</span>
                  <span className="tech-tag">Node.js</span>
                  <span className="tech-tag">Laravel</span>
                  <span className="tech-tag">FastAPI</span>
                  <span className="tech-tag">n8n</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="section-divider-bar" aria-hidden="true"><span className="divider-coord">{t.dividers.about}</span><span className="divider-line" /><span className="divider-index">INDEX [01 / 06]</span></div>

        <section id="about" className="section">
          <div className="section-container">
            <div className="section-header">
              <div className="section-tag">{t.about.tag}</div>
              <h2 className="section-title">{t.about.title}</h2>
            </div>
            <div className="about-container">
              <div className="glass-card about-grid">
                <div className="about-text-col">
                  <p className="about-text">
                    {t.about.p1Lead}
                    <strong>{t.about.p1Strong1}</strong>
                    {t.about.p1Mid}
                    <strong>{t.about.p1Strong2}</strong>
                    {t.about.p1Tail}
                  </p>
                  <p className="about-text">{t.about.p2}</p>
                  <div className="quote-box">{t.about.quote}</div>
                </div>
                <div className="about-principles-col">
                  <ul className="principles-list">
                    {t.about.principles.map((item) => (
                      <li key={item.num} className="principle-item">
                        <span className="principle-num">{item.num}</span>
                        <div>
                          <div className="principle-title">{item.title}</div>
                          <div className="principle-desc">{item.desc}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="section-divider-bar" aria-hidden="true"><span className="divider-coord">{t.dividers.flagships}</span><span className="divider-line" /><span className="divider-index">INDEX [02 / 06]</span></div>

        <section id="flagships" className="section">
          <div className="section-container">
            <div className="section-header">
              <div className="section-tag">{t.flagships.tag}</div>
              <h2 className="section-title">{t.flagships.title}</h2>
              <p className="section-desc">{t.flagships.desc}</p>
            </div>
            <div className="flagship-container">
              <article className="glass-card flagship-card highlighted-card">
                <div className="card-glow-red" />
                <div className="flagship-header">
                  <div className="flagship-badge"><span>●</span> {t.flagships.dxcBadge}</div>
                  <div className="flagship-header-right">
                    <div className="flagship-meta">{t.flagships.dxcMeta}</div>
                    <button
                      type="button"
                      className="card-inspect-btn"
                      onClick={() =>
                        setSelectedProject({
                          title: t.flagships.dxcTitle,
                          desc: t.flagships.dxcDesc,
                          ...t.flagships.dxcDetails,
                        })
                      }
                    >
                      {t.flagships.inspectBtn}
                    </button>
                  </div>
                </div>
                <div className="flagship-body">
                  <div className="flagship-main-info">
                    <h3 className="flagship-title">{t.flagships.dxcTitle}</h3>
                    <p className="flagship-desc">{t.flagships.dxcDesc}</p>
                    <div className="flagship-metrics-row">
                      {t.flagships.metrics.map((m) => (
                        <div key={m.num} className="metric-pill">
                          <div className="metric-num">{m.num}</div>
                          <div className="metric-desc">{m.desc}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="saai-architecture-explorer">
                    <div className="explorer-header">
                      <div className="explorer-title">{t.flagships.explorerTitle}</div>
                      <div className="explorer-sub">{t.flagships.explorerSub}</div>
                    </div>
                    <div className="layer-tabs" role="tablist">
                      {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                        <button
                          key={n}
                          type="button"
                          className={`layer-tab ${activeLayer === n ? 'active' : ''}`}
                          data-layer={n}
                          role="tab"
                          aria-selected={activeLayer === n}
                          onClick={() => setActiveLayer(n)}
                        >
                          {`L${n}: ${t.flagships.layerLabels[n]}`}
                        </button>
                      ))}
                    </div>
                    <div className="explorer-progress" aria-hidden="true">
                      <span
                        className="explorer-progress-fill"
                        style={{ width: `${(activeLayer / 7) * 100}%` }}
                      />
                    </div>
                    <div className="layer-inspector-pane">
                      <div id="layer-content" key={`layer-${activeLayer}-${lang}`} className="layer-content-animated">
                        <div className="layer-inspect-badge" id="layer-inspect-id">{activeLayerData.badge}</div>
                        <h4 className="layer-inspect-title" id="layer-inspect-title">{activeLayerData.title}</h4>
                        <p className="layer-inspect-desc" id="layer-inspect-desc">{activeLayerData.desc}</p>
                        <div className="tech-tags-group" id="layer-inspect-tags">
                          {activeLayerData.tags.map((tag) => <span key={tag} className="tech-tag">{tag}</span>)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              <div className="flagship-subgrid">
                {t.flagships.subgrids.map((card) => (
                  <article
                    key={card.title}
                    className="glass-card subgrid-card is-clickable-card"
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      setSelectedProject({
                        ...card,
                        highlights: card.specs,
                      })
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedProject({ ...card, highlights: card.specs });
                      }
                    }}
                  >
                    <div className="subgrid-top">
                      <div className="subgrid-badge-row">
                        <div className="flagship-badge">{card.badge}</div>
                        <div className="card-header-actions">
                          {card.liveUrl && (
                            <a
                              href={card.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="card-live-link"
                              onClick={(e) => e.stopPropagation()}
                              onKeyDown={(e) => e.stopPropagation()}
                            >
                              Live ↗
                            </a>
                          )}
                          <span className="card-inspect-hint">{t.flagships.inspectBtn}</span>
                        </div>
                      </div>
                      <h3 className="subgrid-title">{card.title}</h3>
                      <p className="subgrid-desc">{card.desc}</p>
                      <ul className="spec-list">
                        {card.specs.map((spec) => <li key={spec} className="spec-item">{spec}</li>)}
                      </ul>
                    </div>
                    <div className="subgrid-footer">
                      {card.tags.map((tag) => <span key={tag} className="tech-tag">{tag}</span>)}
                    </div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="section-divider-bar" aria-hidden="true"><span className="divider-coord">{t.dividers.flowmarket}</span><span className="divider-line" /><span className="divider-index">LIVE [n8n]</span></div>

        <section id="flowmarket" className="section">
          <div className="section-container">
            <div className="flowmarket-header-row">
              <div className="section-header flowmarket-header-copy">
                <div className="section-tag">{t.flowmarket.tag}</div>
                <h2 className="section-title">{t.flowmarket.title}</h2>
                <p className="section-desc">{t.flowmarket.desc}</p>
              </div>
              <a
                href={t.flowmarket.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flowmarket-header-cta"
              >
                <span className="flowmarket-live-dot" aria-hidden="true" />
                <span className="flowmarket-header-cta-meta">{t.flowmarket.liveStatus}</span>
                <span className="flowmarket-header-cta-arrow" aria-hidden="true">↗</span>
              </a>
            </div>

            <div className="flowmarket-grid">
              {t.flowmarket.items.map((wf) => (
                <article key={wf.id} className="glass-card workflow-shot-card">
                  <div className="workflow-shot-chrome" aria-hidden="true">
                    <div className="workflow-chrome-dots">
                      <span />
                      <span />
                      <span />
                    </div>
                    <span className="workflow-chrome-label">{wf.id.toLowerCase()}.n8n.json</span>
                    <span className="workflow-chrome-badge">LIVE</span>
                  </div>
                  <div className="workflow-shot-frame-wrap">
                    <button
                      type="button"
                      className="workflow-shot-frame"
                      onClick={() => setLightboxWorkflow(wf)}
                      aria-label={`${t.flowmarket.zoomHint}: ${wf.title}`}
                    >
                      <img src={wf.image} alt={wf.title} loading="lazy" className="workflow-shot-img" />
                      <span className="workflow-zoom-pill">⊕ {t.flowmarket.zoomHint}</span>
                    </button>
                  </div>
                  <div className="workflow-shot-body">
                    <div className="subgrid-badge-row">
                      <span className="flagship-badge">{wf.badge}</span>
                      <span className="bento-id">#{wf.id}</span>
                    </div>
                    <h3 className="workflow-shot-title">{wf.title}</h3>
                    <div className="workflow-pipeline-strip">{wf.pipeline}</div>
                    <p className="workflow-shot-desc">{wf.desc}</p>
                    <div className="subgrid-footer">
                      {wf.tags.map((tag) => <span key={tag} className="tech-tag">{tag}</span>)}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="glass-card workflow-cta-banner">
              <div className="workflow-cta-copy">
                <div className="workflow-cta-status">
                  <span className="flowmarket-live-dot" aria-hidden="true" />
                  <span>{t.flowmarket.liveStatus}</span>
                </div>
                <h3 className="workflow-cta-title">{t.flowmarket.ctaTitle}</h3>
                <p className="workflow-cta-sub">{t.flowmarket.ctaSub}</p>
              </div>
              <a
                href={t.flowmarket.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="workflow-cta-btn"
              >
                <span>{t.flowmarket.viewAllBtn}</span>
                <span className="workflow-cta-arrow" aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
        </section>

        <div className="section-divider-bar" aria-hidden="true"><span className="divider-coord">{t.dividers.matrix}</span><span className="divider-line" /><span className="divider-index">INDEX [03 / 06]</span></div>

        <section id="projects" className="section">
          <div className="section-container">
            <div className="section-header">
              <div className="section-tag">{t.matrix.tag}</div>
              <h2 className="section-title">{t.matrix.title}</h2>
              <p className="section-desc">{t.matrix.desc}</p>
              <div className="bento-controls">
                {t.matrix.filters.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    className={`filter-btn ${filter === item.value ? 'active' : ''}`}
                    data-filter={item.value}
                    onClick={() => {
                      if (filter !== item.value) {
                        setFilter(item.value);
                        setFilterTick((n) => n + 1);
                      }
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="bento-grid">
              {t.matrix.projects.map((project, index) => {
                const isVisible = filter === 'all' || filter === project.category;
                return (
                  <div
                    key={filterTick > 0 ? `${filterTick}-${project.id}` : project.id}
                    className={`glass-card bento-card is-clickable-card ${isVisible && filterTick > 0 ? 'is-filtered-in' : ''} ${isVisible ? '' : 'hidden'}`}
                    style={filterTick > 0 ? { '--filter-delay': `${index * 45}ms` } : undefined}
                    data-category={project.category}
                    role="button"
                    tabIndex={isVisible ? 0 : -1}
                    onClick={() => setSelectedProject(project)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedProject(project);
                      }
                    }}
                  >
                    <div className="bento-top">
                      <span className="category-chip">{project.chip}</span>
                      <span className="bento-id">#{project.id}</span>
                    </div>
                    <h3 className="bento-title">{project.title}</h3>
                    <p className="bento-desc">{project.desc}</p>
                    <div className="bento-footer">
                      <div className="bento-tags">
                        {project.tags.map((tag) => <span key={tag} className="tag">{tag}</span>)}
                      </div>
                      <div className="card-header-actions">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="card-live-link"
                            onClick={(e) => e.stopPropagation()}
                            onKeyDown={(e) => e.stopPropagation()}
                          >
                            Live ↗
                          </a>
                        )}
                        <span className="card-inspect-hint">{t.matrix.inspectBtn}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <div className="section-divider-bar" aria-hidden="true"><span className="divider-coord">{t.dividers.stack}</span><span className="divider-line" /><span className="divider-index">INDEX [04 / 06]</span></div>

        <section id="stack" className="section">
          <div className="section-container">
            <div className="section-header">
              <div className="section-tag">{t.stack.tag}</div>
              <h2 className="section-title">{t.stack.title}</h2>
              <p className="section-desc">{t.stack.desc}</p>
            </div>
            <div className="stack-grid">
              {t.stack.groups.map((group) => (
                <article key={group.title} className="glass-card stack-card">
                  <div className="stack-group-title">{group.title}</div>
                  <div className="stack-pills">
                    {group.items.map((item) => <span key={item} className="tech-pill">{item}</span>)}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <div className="section-divider-bar" aria-hidden="true"><span className="divider-coord">{t.dividers.formation}</span><span className="divider-line" /><span className="divider-index">INDEX [05 / 06]</span></div>

        <section id="formation" className="section">
          <div className="section-container">
            <div className="section-header">
              <div className="section-tag">{t.formation.tag}</div>
              <h2 className="section-title">{t.formation.title}</h2>
              <p className="section-desc">{t.formation.desc}</p>
            </div>
            <div className="about-container">
              <div className="glass-card about-grid">
                <div className="about-text-col">
                  <div className="formation-col-heading">{t.formation.educationTitle}</div>
                  <ol className="formation-timeline">
                    {t.formation.education.map((item) => (
                      <li key={item.num} className="timeline-item">
                        <span className="timeline-node" aria-hidden="true">{item.num}</span>
                        <div className="timeline-card">
                          <span className="timeline-period">{item.period}</span>
                          <div className="principle-title">{item.title}</div>
                          <div className="principle-desc">{item.desc}</div>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="about-principles-col">
                  <div className="formation-col-heading">{t.formation.certTitle}</div>
                  <ul className="principles-list">
                    {t.formation.certifications.map((item) => (
                      <li key={item.num} className="principle-item cert-card-item">
                        <span className="principle-num">{item.num}</span>
                        <div>
                          <div className="principle-title">{item.title}</div>
                          <div className="principle-desc">{item.desc}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="section-divider-bar" aria-hidden="true"><span className="divider-coord">{t.dividers.contact}</span><span className="divider-line" /><span className="divider-index">INDEX [06 / 06]</span></div>

        <section id="contact" className="section">
          <div className="glass-card contact-card">
            <div className="contact-glow-red" />
            <div className="contact-content">
              <div className="section-tag">{t.contact.tag}</div>
              <h2 className="contact-title">{t.contact.title}</h2>
              <p className="contact-subtitle">{t.contact.subtitle}</p>
              <form className={`contact-form ${contactHighlight ? 'is-smart-filled' : ''}`} onSubmit={submitContact}>
                <input
                  className="contact-input"
                  type="text"
                  name="name"
                  placeholder={t.contact.namePlaceholder}
                  value={contactForm.name}
                  onChange={(e) => setContactForm((prev) => ({ ...prev, name: e.target.value }))}
                  required
                />
                <input
                  className="contact-input"
                  type="email"
                  name="email"
                  placeholder={t.contact.emailPlaceholder}
                  value={contactForm.email}
                  onChange={(e) => setContactForm((prev) => ({ ...prev, email: e.target.value }))}
                  required
                />
                <textarea
                  className="contact-input"
                  name="message"
                  placeholder={t.contact.messagePlaceholder}
                  value={contactForm.message}
                  onChange={(e) => setContactForm((prev) => ({ ...prev, message: e.target.value }))}
                  required
                />
                <input type="hidden" name="botcheck" />
                <button className="btn btn-primary" type="submit" disabled={contactLoading}>
                  {contactLoading ? t.contact.sending : t.contact.send}
                </button>
              </form>
              <div className="email-action-box">
                <span className="email-address">haytamnajim07@gmail.com</span>
                <button type="button" className="btn btn-primary copy-btn" onClick={copyEmail} aria-label={t.contact.copyAria}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></svg>
                  <span>{t.contact.copyEmail}</span>
                </button>
              </div>
              <div className="social-links-row">
                <a href="https://github.com/haytamnajim" target="_blank" rel="noopener noreferrer" className="social-pill" aria-label="GitHub">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" /></svg>
                  <span>github.com/haytamnajim</span>
                </a>
                <a href="https://linkedin.com/in/haytamnajim" target="_blank" rel="noopener noreferrer" className="social-pill" aria-label="LinkedIn">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4V9h4v1a6 6 0 0 1 2-1z" /><rect x="2" y="9" width="4" height="12" /><path d="M4 4h.01" /></svg>
                  <span>linkedin.com/in/haytamnajim</span>
                </a>
                <a href="https://haitam-najim.me" target="_blank" rel="noopener noreferrer" className="social-pill" aria-label="Website">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" /><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" /></svg>
                  <span>haitam-najim.me</span>
                </a>
                <a href="tel:+212709048305" className="social-pill" aria-label="Phone">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.08 4.18 2 2 0 0 1 4 2h3a2 2 0 0 1 2 1.72c.12.96.37 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.09 10.91a16 16 0 0 0 6 6l2.28-1.16a2 2 0 0 1 2.11.45c.9.33 1.84.58 2.8.7A2 2 0 0 1 22 16.92z" /></svg>
                  <span>+212 709 048 305</span>
                </a>
              </div>
              <div className="footer-meta">
                <span>{t.contact.footerCopy}</span>
                <span>{t.contact.footerTags}</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <div className="color-palette" role="toolbar" aria-label={t.palette.toolbarAria}>
        <div
          ref={wheelAnchorRef}
          className={`color-wheel-anchor ${wheelOpen ? 'is-open' : ''}`}
          onPointerEnter={(e) => {
            if (e.pointerType === 'mouse') setWheelOpen(true);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') {
              setWheelOpen(false);
              setHoveredAccent(null);
            }
          }}
        >
          {wheelOpen && (
            <div className="color-wheel-ring" role="menu" aria-label={t.palette.toolbarAria}>
              <div className="color-wheel-track" aria-hidden="true" />
              <div
                className="color-wheel-hub"
                style={{ '--hub-color': centerAccentItem.value }}
                aria-hidden="true"
              >
                <span className="color-wheel-hub-dot" />
                <span className="color-wheel-hub-name">{centerAccentItem.name.toUpperCase()}</span>
              </div>
              {ACCENTS.map((item, idx) => {
                const angleRad = ((-90 + (idx * 360) / ACCENTS.length) * Math.PI) / 180;
                const radius = 44;
                const offsetX = Math.cos(angleRad) * radius;
                const offsetY = Math.sin(angleRad) * radius;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={accent === item.id}
                    className={`color-dot color-wheel-dot ${accent === item.id ? 'active' : ''}`}
                    style={{
                      '--dot-color': item.value,
                      '--wheel-x': `${offsetX.toFixed(1)}px`,
                      '--wheel-y': `${offsetY.toFixed(1)}px`,
                      '--wheel-delay': `${idx * 24}ms`,
                    }}
                    onClick={(e) => {
                      setAccent(item.id);
                      if (e.nativeEvent?.pointerType && e.nativeEvent.pointerType !== 'mouse') {
                        setWheelOpen(false);
                        setHoveredAccent(null);
                      }
                    }}
                    onMouseEnter={() => setHoveredAccent(item)}
                    onMouseLeave={() => setHoveredAccent(null)}
                    aria-label={`${t.palette.accentAria} ${item.name}`}
                    title={item.name}
                  />
                );
              })}
            </div>
          )}

          <button
            type="button"
            className={`color-dot color-dot-trigger active ${wheelOpen ? 'is-open' : ''}`}
            style={{ '--dot-color': activeAccentItem.value }}
            onClick={() => setWheelOpen((open) => !open)}
            aria-expanded={wheelOpen}
            aria-haspopup="menu"
            aria-label={`${t.palette.accentAria} (${activeAccentItem.name})`}
            title={activeAccentItem.name}
          />
        </div>
        <span className="color-palette-label">{t.palette.themeLabel}</span>
        <span className="palette-sep" aria-hidden="true" />
        <button
          type="button"
          className={`mode-switch-btn ${theme === 'light' ? 'is-light' : ''} ${themePulse ? 'is-animating' : ''}`}
          onClick={(e) => toggleTheme(e)}
          aria-label={theme === 'light' ? t.palette.toDark : t.palette.toLight}
          title={theme === 'light' ? t.palette.darkTitle : t.palette.lightTitle}
        >
          {theme === 'light' ? (
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
            </svg>
          )}
          <span>{theme === 'light' ? t.palette.darkLabel : t.palette.lightLabel}</span>
        </button>
      </div>

      {flashKey > 0 && (() => {
        const color = ACCENTS.find((item) => item.id === accent)?.value || '#ef4444';
        const colorRgb = hexToRgbString(color);
        const accentName = ACCENTS.find((item) => item.id === accent)?.name?.toUpperCase() || 'REBOOT';
        return (
          <React.Fragment key={flashKey}>
            <div
              className="accent-sweep"
              style={{ '--flash-color': color, '--flash-color-rgb': colorRgb }}
              aria-hidden="true"
            />
            <div
              className="accent-sweep-grid"
              style={{ '--flash-color': color }}
              aria-hidden="true"
            >
              {Array.from({ length: 12 }).map((_, i) => <span key={i} />)}
            </div>
            <div
              className="accent-sweep-vignette"
              style={{ '--flash-color': color }}
              aria-hidden="true"
            />
            <div
              className="accent-sweep-badge"
              style={{ '--flash-color': color }}
              aria-hidden="true"
            >
              {accentName} //
            </div>
          </React.Fragment>
        );
      })()}

      {themePulse && (
        <div
          key={themePulse.key}
          className={`theme-fx ${themePulse.mode === 'light' ? 'is-to-light' : 'is-to-dark'}`}
          aria-hidden="true"
        >
          <div className="theme-fx-bloom" />
          <div className="theme-fx-ring" />
          <div className="theme-fx-pill">
            {themePulse.mode === 'light' ? (
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
              </svg>
            )}
            <span>
              {themePulse.mode === 'light'
                ? lang === 'en' ? 'LIGHT MODE' : 'MODE CLAIR'
                : lang === 'en' ? 'DARK MODE' : 'MODE SOMBRE'}
            </span>
          </div>
        </div>
      )}

      <ProjectModal
        project={selectedProject}
        t={t.modal}
        onClose={() => setSelectedProject(null)}
        onDiscuss={handleDiscussProject}
      />

      {lightboxWorkflow && (
        <div
          className="workflow-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={lightboxWorkflow.title}
          onClick={() => setLightboxWorkflow(null)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setLightboxWorkflow(null);
          }}
        >
          <div className="workflow-lightbox-panel" onClick={(e) => e.stopPropagation()}>
            <div className="workflow-lightbox-header">
              <div>
                <span className="flagship-badge">{lightboxWorkflow.badge}</span>
                <h3 className="workflow-lightbox-title">{lightboxWorkflow.title}</h3>
              </div>
              <button
                type="button"
                className="workflow-lightbox-close"
                aria-label={t.flowmarket.closeAria}
                onClick={() => setLightboxWorkflow(null)}
                autoFocus
              >
                ✕
              </button>
            </div>
            <div className="workflow-lightbox-img-wrap">
              <img src={lightboxWorkflow.image} alt={lightboxWorkflow.title} className="workflow-lightbox-img" />
            </div>
            <div className="workflow-pipeline-strip">{lightboxWorkflow.pipeline}</div>
            <p className="workflow-shot-desc">{lightboxWorkflow.desc}</p>
          </div>
        </div>
      )}

      <CvModal
        isOpen={cvOpen}
        t={t.cv}
        formation={t.formation}
        stack={t.stack}
        onClose={() => setCvOpen(false)}
      />

      <CommandPalette
        isOpen={cmdOpen}
        onClose={() => setCmdOpen(false)}
        t={t.cmd}
        accents={ACCENTS}
        accent={accent}
        onSelectAccent={setAccent}
        onToggleTheme={toggleTheme}
        onToggleLang={toggleLang}
        onCopyEmail={copyEmail}
        onOpenCv={() => setCvOpen(true)}
        onLaunchSwarm={() => {
          if (typeof window.launchSwarm === 'function') window.launchSwarm();
        }}
      />

      <Toast message={toast} />
      <AiAssistant
        lang={lang}
        onToggleLang={toggleLang}
        onCopyEmail={copyEmail}
        onOpenCv={() => setCvOpen(true)}
        onOpenCmd={() => setCmdOpen(true)}
        onPrefillContact={prefillContact}
        toggleTheme={toggleTheme}
        accent={accent}
        setAccent={setAccent}
        accents={ACCENTS}
      />
      <SwarmLaunchButton t={t.swarm} />
    </>
  );
}
