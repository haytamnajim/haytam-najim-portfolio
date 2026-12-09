import React, { useEffect, useRef, useState } from 'react';

const HOVER_GREETING = "Salut, je suis l'assistant IA de Haitam. Comment puis-je vous aider ?";

const QUICK_PROMPTS = [
  { id: 'projects', label: '🚀 Projets & IA', query: 'Quels sont les projets phares et systèmes IA de Haitam ?' },
  { id: 'stack', label: '⚡ Stack technique', query: 'Quelle est sa stack technique complète ?' },
  { id: 'exp', label: '💼 Expériences', query: 'Parle-moi de ses expériences chez DXC, Ark X et Casa Merchant.' },
  { id: 'contact', label: '📬 Contact & Dispo', query: 'Comment contacter Haitam et quelles sont ses disponibilités ?' },
];

const INITIAL_MESSAGES = [
  {
    id: 'welcome',
    role: 'assistant',
    text: 'Bonjour ! Je suis **NOVA**, l’assistant IA du portfolio de **Haitam Najim**. Posez-moi une question sur ses projets, son pipeline 7-agents SAV, sa stack Full Stack & DevOps ou ses disponibilités.',
    actions: [
      { label: 'Explorer Flagships', type: 'scroll', target: '#flagships' },
      { label: 'Me contacter', type: 'scroll', target: '#contact' },
    ],
  },
];

function normalizeText(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function buildAssistantReply(rawQuery) {
  const q = normalizeText(rawQuery.trim());

  if (!q) {
    return {
      text: 'Posez-moi une question sur Haitam Najim : projets IA, stack technique, expériences ou contact.',
    };
  }

  if (/^(bonjour|salut|hello|hi|hey|salam|bonsoir|coucou)\b/.test(q)) {
    return {
      text: 'Bonjour ! Ravi de vous accueillir sur le portfolio de **Haitam Najim** (Développeur Web Full Stack & AI Automation Specialist à Casablanca). Que souhaitez-vous découvrir en premier ?',
      actions: [
        { label: 'Projets phares', type: 'prompt', prompt: 'Quels sont les projets phares de Haitam ?' },
        { label: 'Stack technique', type: 'prompt', prompt: 'Quelle est sa stack technique ?' },
      ],
    };
  }

  if (/(sav|7.?agent|pipeline|layer|dxc|servicenow|ocr|rag|ollama|langchain|langgraph)/.test(q)) {
    return {
      text: 'Chez **DXC Technology Morocco** (Fév. – Juil. 2026, Rabat), Haitam a conçu une plateforme **SAV Multi-Agents** orchestrant **7 agents IA spécialisés** :\n• **L1 Réception** : Email, Outlook & ServiceNow\n• **L2 OCR Vision** : extraction documentaire\n• **L3 RAG** : contexte métier augmenté\n• **L4 Règles métier** : priorisation & SLA\n• **L5 LLM** : génération contrôlée via Ollama\n• **L6 ITSM Sync** : ServiceNow bi-directionnel + JWT\n• **L7 Escalade** : relance & suivi SLA/CSAT\n\nStack : `React 19`, `FastAPI`, `Ollama`, `LangChain/LangGraph`.',
      actions: [
        { label: 'Inspecter les 7 couches', type: 'scroll', target: '#flagships' },
      ],
    };
  }

  if (/(onboardpro|rh|saas|supabase|qdrant|next)/.test(q)) {
    return {
      text: '**OnboardPro** (Ark-X Talent Solutions, Déc. 2025) est une plateforme SaaS RH & onboarding incluant :\n• Matching de compétences intelligent\n• GED sécurisée & workflows RH Managers\n• Recherche sémantique vectorielle\n\nStack : `Next.js 16`, `React 19`, `TypeScript`, `Tailwind CSS v4`, `Supabase PostgreSQL + RLS`, `Qdrant` et `Docker Compose`.',
      actions: [
        { label: 'Voir le projet', type: 'scroll', target: '#flagships' },
      ],
    };
  }

  if (/(ark|n8n|zapier|make|workflow|automation|automatisation|casa merchant|stock)/.test(q)) {
    return {
      text: 'Côté automatisation & web temps réel :\n• **Ark X** (Oct. 2025 – Mars 2026, Casablanca) : conception de workflows IA et automatisation de processus internes avec `n8n`, API IA, Make/Zapier et outils cloud.\n• **Casa Merchant** (Avr. – Mai 2025, Casablanca) : analyse du site e-commerce et mise en place d’une solution dynamique de disponibilité de stock en temps réel.',
      actions: [
        { label: 'Voir les expériences', type: 'scroll', target: '#flagships' },
      ],
    };
  }

  if (/(experience|parcours pro|stage|travail|entreprise|mission|carriere)/.test(q)) {
    return {
      text: 'Haitam cumule **3 expériences clés** :\n1. **DXC Technology Morocco** (2026) — Data Science & AI Automation (Pipeline SAV 7 agents IA)\n2. **Ark X** (2025–2026) — AI Workflow & Automation (`n8n`, API IA, OnboardPro SaaS RH)\n3. **Casa Merchant** (2025) — Solution Full Stack de gestion de stock en temps réel.',
      actions: [
        { label: 'Section Projets', type: 'scroll', target: '#flagships' },
        { label: 'Systems Matrix', type: 'scroll', target: '#projects' },
      ],
    };
  }

  if (/(projet|project|matrix|portfolio|realisation|system|flagship)/.test(q)) {
    return {
      text: 'Voici les principaux systèmes déployés par Haitam :\n• **SAV Multi-Agents** (`React 19`, `FastAPI`, `Ollama`, `ServiceNow`)\n• **OnboardPro** (`Next.js 16`, `Supabase`, `Qdrant`)\n• **n8n AI Automation** (`n8n`, `Zapier`, `Make`)\n• **Stock en temps réel** (Casa Merchant)\n• **Docker / CI/CD / Supabase** (`Docker`, `Prometheus`, `RLS`)\n• **RAG & LLM Integration** (`RAG`, `Ollama`, `JWT`).',
      actions: [
        { label: 'Voir Flagships', type: 'scroll', target: '#flagships' },
        { label: 'Ouvrir Matrix', type: 'scroll', target: '#projects' },
      ],
    };
  }

  if (/(stack|competence|techno|skill|langage|framework|react|node|laravel|docker|devops|python|php)/.test(q)) {
    return {
      text: 'Stack technique complète de Haitam :\n• **Frontend** : `React 19`, `Next.js 16`, `TypeScript`, `JavaScript`, `Tailwind CSS v4`\n• **Backend & API** : `Node.js`, `FastAPI`, `Python`, `Laravel`, `PHP`\n• **IA & Automation** : `LangChain/LangGraph`, `Ollama`, `RAG`, `OCR Vision`, `n8n`, `Make`, `Zapier`\n• **Data & DevOps** : `Supabase`, `PostgreSQL (RLS)`, `MongoDB`, `Qdrant`, `Docker Compose`, `CI/CD`, `Prometheus`, `JWT`.',
      actions: [
        { label: 'Voir Systems Matrix', type: 'scroll', target: '#projects' },
      ],
    };
  }

  if (/(formation|etude|diplome|ecole|faculte|licence|ofppt|bac|certif|ibm|meta|aws|mongodb|langue)/.test(q)) {
    return {
      text: 'Formation & Certifications :\n• **Licence Pro Full Stack & DevOps** (2025–2026) — Faculté des Sciences Ain Chock, Casablanca\n• **Technicien Spécialisé Web Full Stack** (2023–2025) — OFPPT NTIC 2 SM\n• **Certifications** : IBM (Mobile App, JS, DevOps), Meta (React & JS), AWS Cloud Essentials, MongoDB CRUD, Board Infinity Laravel & PHP.\n• **Langues** : Français (avancé), Arabe (avancé), Anglais (intermédiaire).',
      actions: [
        { label: 'Voir Formation', type: 'scroll', target: '#formation' },
      ],
    };
  }

  if (/(contact|email|mail|telephone|phone|linkedin|recruter|embaucher|dispo|available|mission|casablanca|maroc|hire|job)/.test(q)) {
    return {
      text: 'Haitam est basé à **Casablanca, Maroc** et **disponible** pour des postes Full Stack, SaaS, AI Automation ou DevOps :\n• **Email** : `haytamnajim07@gmail.com`\n• **Téléphone** : `+212 709 048 305`\n• **LinkedIn** : `linkedin.com/in/haytamnajim`\n• **Site** : `haitam-najim.me`',
      actions: [
        { label: 'Copier Email', type: 'copy_email' },
        { label: 'Formulaire Contact', type: 'scroll', target: '#contact' },
        { label: 'LinkedIn ↗', type: 'link', url: 'https://linkedin.com/in/haytamnajim' },
      ],
    };
  }

  if (/(theme|couleur|color|dark|light|mode|accent|design|swarm)/.test(q)) {
    return {
      text: 'Ce portfolio intègre **7 palettes d’accent** (Crimson, Orange, Amber, Emerald, Cyan, Violet, Pink), un **mode Clair / Sombre** fluide, un fond **Aurora Canvas** et l’animation **Swarm Rebuild** (`WATCH BUILD`). Je peux changer le thème directement pour vous !',
      actions: [
        { label: 'Basculer Clair/Sombre', type: 'toggle_theme' },
        { label: 'Changer d’accent', type: 'cycle_accent' },
      ],
    };
  }

  if (/(qui es|who are|toi|nova|assistant|comment ca marche)/.test(q)) {
    return {
      text: 'Je suis **NOVA**, l’assistant IA interactif intégré au portfolio de **Haitam Najim**. Je peux vous résumer ses projets, détailler sa stack technique, ou vous aider à le contacter rapidement.',
      actions: [
        { label: 'Découvrir le profil', type: 'scroll', target: '#about' },
        { label: 'Contacter Haitam', type: 'scroll', target: '#contact' },
      ],
    };
  }

  return {
    text: 'Bonne question ! Je peux surtout vous renseigner sur le **pipeline SAV 7 agents IA (DXC)**, **OnboardPro (Next.js / Supabase / Qdrant)**, la **stack Full Stack & DevOps** de Haitam, ses **certifications** ou ses **coordonnées**.',
    actions: [
      { label: 'Projets & IA', type: 'prompt', prompt: 'Quels sont les projets phares de Haitam ?' },
      { label: 'Stack technique', type: 'prompt', prompt: 'Quelle est sa stack technique ?' },
      { label: 'Contacter Haitam', type: 'scroll', target: '#contact' },
    ],
  };
}

function renderFormattedText(text, isStreaming = false) {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    const isLastLine = lineIdx === lines.length - 1;
    return (
      <span key={lineIdx} className="ai-msg-line">
        {parts.map((part, partIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return <strong key={partIdx}>{part.slice(2, -2)}</strong>;
          }
          if (part.startsWith('`') && part.endsWith('`')) {
            return <code key={partIdx}>{part.slice(1, -1)}</code>;
          }
          return <React.Fragment key={partIdx}>{part}</React.Fragment>;
        })}
        {isStreaming && isLastLine && <span className="ai-msg-stream-caret" aria-hidden="true" />}
      </span>
    );
  });
}

function Ai3DIcon({ isOpen, aiPhase, isSpeaking, isListening }) {
  const stageRef = useRef(null);

  const handlePointerMove = (event) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    el.style.setProperty('--ai-rx', `${(-ny * 18).toFixed(1)}deg`);
    el.style.setProperty('--ai-ry', `${(nx * 22).toFixed(1)}deg`);
  };

  const resetTilt = () => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty('--ai-rx', '0deg');
    el.style.setProperty('--ai-ry', '0deg');
  };

  const isNoting = aiPhase === 'writing' || isListening;
  const isBusy = aiPhase === 'thinking' || isNoting || isSpeaking;
  const badgeLabel = aiPhase === 'thinking' ? 'THINK' : isNoting ? 'NOTE' : 'AI';

  return (
    <div
      ref={stageRef}
      className={[
        'ai-3d-stage',
        isOpen ? 'is-open' : '',
        isBusy ? 'is-thinking' : '',
        isListening ? 'is-listening' : '',
        aiPhase !== 'idle' ? `phase-${aiPhase}` : isListening ? 'phase-writing' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
      aria-hidden="true"
    >
      <div className="ai-3d-ambient" />
      <div className="ai-3d-shadow" />

      <div className="ai-3d-float">
        <div className="ai-3d-scene">
          {/* 3D Gyroscopic Orbital Rings */}
          <div className="ai-3d-ring ai-3d-ring-1">
            <span className="ai-orbit-node" />
          </div>
          <div className="ai-3d-ring ai-3d-ring-2">
            <span className="ai-orbit-node ai-orbit-node-alt" />
          </div>
          <div className="ai-3d-ring ai-3d-ring-3" />

          {/* Main 3D Obsidian/Glass Sphere */}
          <div className="ai-3d-sphere">
            <div className="ai-3d-specular" />
            <div className="ai-3d-rim" />

            {/* Parallax Inner AI Visor */}
            <div className="ai-3d-visor">
              <div className="ai-3d-scanline" />
              <div className="ai-3d-eyes">
                <span className="ai-eye" />
                <span className="ai-eye" />
              </div>
              <div className="ai-3d-wave">
                <span />
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>

          {/* Floating 3D Neural Sparkle Crown */}
          <div className="ai-3d-crown">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
              <path d="M12 1.5L14.4 9.6L22.5 12L14.4 14.4L12 22.5L9.6 14.4L1.5 12L9.6 9.6L12 1.5Z" />
            </svg>
          </div>

          {/* Phase 1: Thinking Thought Cloud ("il réfléchit") */}
          {aiPhase === 'thinking' && (
            <div className="ai-3d-thought">
              <span className="ai-thought-trail ai-thought-trail-1" />
              <span className="ai-thought-trail ai-thought-trail-2" />
              <div className="ai-thought-cloud">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}

          {/* Phase 2: Holographic Notepad & Scribbling Stylus ("il note") */}
          {isNoting && (
            <div className="ai-3d-notes">
              <div className="ai-notepad">
                <span className="ai-notepad-header" />
                <span className="ai-notepad-line ai-notepad-line-1" />
                <span className="ai-notepad-line ai-notepad-line-2" />
                <span className="ai-notepad-line ai-notepad-line-3" />
                <span className="ai-notepad-line ai-notepad-line-4" />
              </div>
              <div className="ai-stylus">
                <svg viewBox="0 0 24 24" width="26" height="26" fill="none">
                  <path
                    d="M17.5 3.5L20.5 6.5L8.5 18.5L4 20L5.5 15.5L17.5 3.5Z"
                    fill="currentColor"
                    stroke="#ffffff"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <path d="M14.5 6.5L17.5 9.5" stroke="#050505" strokeWidth="1.6" strokeLinecap="round" />
                  <circle cx="4.5" cy="19.5" r="2" fill="#ffffff" />
                </svg>
                <span className="ai-stylus-spark" />
              </div>
            </div>
          )}
        </div>
      </div>

      <span className={`ai-trigger-badge ${aiPhase === 'thinking' ? 'is-thinking' : isNoting ? 'is-writing' : ''}`}>
        <span className="ai-badge-dot" />
        <span>{badgeLabel}</span>
      </span>
    </div>
  );
}

export default function AiAssistant({ onCopyEmail, toggleTheme, accent, setAccent, accents }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [typedCount, setTypedCount] = useState(0);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [aiPhase, setAiPhase] = useState('idle'); // 'idle' | 'thinking' | 'writing'
  const [hasInteracted, setHasInteracted] = useState(false);

  const bodyRef = useRef(null);
  const inputRef = useRef(null);
  const thinkTimerRef = useRef(null);
  const streamIntervalRef = useRef(null);
  const isBusy = aiPhase !== 'idle';

  useEffect(() => {
    if (!isHovered || isOpen) {
      setTypedCount(0);
      return undefined;
    }

    if (typedCount >= HOVER_GREETING.length) return undefined;

    const prevChar = typedCount > 0 ? HOVER_GREETING[typedCount - 1] : '';
    const delay = prevChar === '.' || prevChar === ',' ? 170 : 28;
    const timer = window.setTimeout(() => {
      setTypedCount((count) => Math.min(HOVER_GREETING.length, count + 1));
    }, delay);

    return () => window.clearTimeout(timer);
  }, [isHovered, isOpen, typedCount]);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [messages, aiPhase, isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 140);
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  const clearTimers = () => {
    if (thinkTimerRef.current) {
      window.clearTimeout(thinkTimerRef.current);
      thinkTimerRef.current = null;
    }
    if (streamIntervalRef.current) {
      window.clearInterval(streamIntervalRef.current);
      streamIntervalRef.current = null;
    }
  };

  useEffect(() => clearTimers, []);

  const sendPrompt = (textToSend) => {
    const clean = textToSend.trim();
    if (!clean || isBusy) return;

    setHasInteracted(true);
    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: clean };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setAiPhase('thinking');

    clearTimers();

    thinkTimerRef.current = window.setTimeout(() => {
      const reply = buildAssistantReply(clean);
      const replyText = reply.text;
      const msgId = `a-${Date.now()}`;

      setAiPhase('writing');
      setMessages((prev) => [
        ...prev,
        { id: msgId, role: 'assistant', text: '', actions: reply.actions, isStreaming: true },
      ]);

      let cursor = 0;
      const step = Math.max(2, Math.ceil(replyText.length / 78));
      streamIntervalRef.current = window.setInterval(() => {
        cursor = Math.min(replyText.length, cursor + step);
        const done = cursor >= replyText.length;

        setMessages((prev) =>
          prev.map((m) =>
            m.id === msgId
              ? { ...m, text: replyText.slice(0, cursor), isStreaming: !done }
              : m
          )
        );

        if (done) {
          if (streamIntervalRef.current) {
            window.clearInterval(streamIntervalRef.current);
            streamIntervalRef.current = null;
          }
          setAiPhase('idle');
        }
      }, 24);
    }, 1300);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    sendPrompt(input);
  };

  const handleAction = (action, event) => {
    if (action.type === 'scroll') {
      const target = document.querySelector(action.target);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (window.innerWidth <= 768) setIsOpen(false);
      }
      return;
    }
    if (action.type === 'copy_email') {
      onCopyEmail?.();
      return;
    }
    if (action.type === 'link') {
      window.open(action.url, '_blank', 'noopener,noreferrer');
      return;
    }
    if (action.type === 'prompt') {
      sendPrompt(action.prompt);
      return;
    }
    if (action.type === 'toggle_theme') {
      toggleTheme?.(event);
      return;
    }
    if (action.type === 'cycle_accent' && Array.isArray(accents) && accents.length > 0) {
      const idx = accents.findIndex((item) => item.id === accent);
      const next = accents[(idx + 1) % accents.length];
      setAccent?.(next.id);
    }
  };

  const handleReset = () => {
    clearTimers();
    setAiPhase('idle');
    setMessages(INITIAL_MESSAGES);
    setHasInteracted(false);
  };

  const activeStatus =
    aiPhase === 'thinking'
      ? 'thinking'
      : aiPhase === 'writing' || (isOpen && input.trim().length > 0)
        ? 'writing'
        : 'idle';

  const statusLabel =
    activeStatus === 'thinking' ? 'RÉFLÉCHIT' : activeStatus === 'writing' ? 'NOTE...' : 'ONLINE';

  return (
    <div className="ai-assistant-root">
      {isOpen && (
        <section
          id="ai-assistant-panel"
          className="ai-chat-panel"
          role="dialog"
          aria-label="Assistant IA NOVA — Portfolio de Haitam Najim"
        >
          <header className="ai-chat-header">
            <div className="ai-chat-identity">
              <span className={`ai-header-orb ${activeStatus !== 'idle' ? `phase-${activeStatus}` : ''}`} aria-hidden="true">
                <span className="ai-header-orb-core" />
              </span>
              <div>
                <div className="ai-chat-title-row">
                  <span className="ai-chat-name">NOVA // AI</span>
                  <span className={`ai-chat-status ${activeStatus !== 'idle' ? `phase-${activeStatus}` : ''}`}>{statusLabel}</span>
                </div>
                <div className="ai-chat-sub">Assistant Portfolio · Haitam Najim</div>
              </div>
            </div>

            <div className="ai-chat-header-actions">
              {hasInteracted && (
                <button
                  type="button"
                  className="ai-icon-btn"
                  onClick={handleReset}
                  title="Nouvelle conversation"
                  aria-label="Réinitialiser la conversation"
                >
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                </button>
              )}
              <button
                type="button"
                className="ai-icon-btn"
                onClick={() => setIsOpen(false)}
                title="Fermer l'assistant"
                aria-label="Fermer l'assistant IA"
              >
                <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
          </header>

          <div className="ai-chat-body" ref={bodyRef}>
            {messages.map((msg) => (
              <div key={msg.id} className={`ai-msg ai-msg-${msg.role}`}>
                <div className="ai-msg-bubble">
                  <div className="ai-msg-text">
                    {renderFormattedText(msg.text, msg.isStreaming)}
                  </div>
                  {!msg.isStreaming && msg.actions && msg.actions.length > 0 && (
                    <div className="ai-msg-actions">
                      {msg.actions.map((act, idx) => (
                        <button
                          key={`${msg.id}-act-${idx}`}
                          type="button"
                          className="ai-action-chip"
                          onClick={(e) => handleAction(act, e)}
                        >
                          {act.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {aiPhase === 'thinking' && (
              <div className="ai-msg ai-msg-assistant">
                <div className="ai-msg-bubble ai-typing-bubble" aria-label="NOVA réfléchit">
                  <span className="ai-typing-label">Réflexion</span>
                  <span className="ai-typing-dot" />
                  <span className="ai-typing-dot" />
                  <span className="ai-typing-dot" />
                </div>
              </div>
            )}
          </div>

          <div className="ai-quick-prompts" aria-label="Questions suggérées">
            {QUICK_PROMPTS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="ai-prompt-chip"
                onClick={() => sendPrompt(item.query)}
                disabled={isBusy}
              >
                {item.label}
              </button>
            ))}
          </div>

          <form className="ai-chat-input-row" onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              type="text"
              className="ai-chat-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Demandez sur projets, stack, contact..."
              aria-label="Message pour l'assistant IA"
              maxLength={280}
            />
            <button
              type="submit"
              className="ai-send-btn"
              disabled={!input.trim() || isBusy}
              aria-label="Envoyer"
              title="Envoyer"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 2L11 13" />
                <path d="M22 2L15 22L11 13L2 9L22 2Z" />
              </svg>
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={`ai-trigger-btn ${isOpen ? 'is-open' : ''}`}
        onClick={() => setIsOpen((prev) => !prev)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setIsHovered(true)}
        onBlur={() => setIsHovered(false)}
        aria-expanded={isOpen}
        aria-controls="ai-assistant-panel"
        aria-label={isOpen ? 'Fermer l’assistant IA' : 'Ouvrir l’assistant IA 3D'}
      >
        <Ai3DIcon
          isOpen={isOpen}
          aiPhase={aiPhase}
          isSpeaking={isHovered && !isOpen && typedCount < HOVER_GREETING.length}
          isListening={isOpen && aiPhase === 'idle' && input.length > 0}
        />
        {isHovered && !isOpen && (
          <div className="ai-speech-bubble" aria-hidden="true">
            <div className="ai-speech-header">
              <span className="ai-tooltip-dot" />
              <span className="ai-speech-tag">NOVA // AI</span>
            </div>
            <div className="ai-speech-text">
              {HOVER_GREETING.slice(0, typedCount)}
              <span className={`ai-speech-caret ${typedCount >= HOVER_GREETING.length ? 'is-done' : ''}`} />
            </div>
          </div>
        )}
      </button>
    </div>
  );
}
