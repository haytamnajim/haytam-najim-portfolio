import React, { useEffect, useRef, useState } from 'react';

const AI_COPY = {
  fr: {
    hoverGreeting: "Salut, je suis l'assistant IA de Haitam. Comment puis-je vous aider ?",
    dialogAria: 'Assistant IA NOVA — Portfolio de Haitam Najim',
    subtitle: 'Assistant Portfolio · Haitam Najim',
    resetTitle: 'Nouvelle conversation',
    resetAria: 'Réinitialiser la conversation',
    closeTitle: "Fermer l'assistant",
    closeAria: "Fermer l'assistant IA",
    thinkingLabel: 'Réflexion',
    thinkingAria: 'NOVA réfléchit',
    promptsAria: 'Questions suggérées',
    inputPlaceholder: 'Demandez sur projets, stack, contact...',
    inputAria: "Message pour l'assistant IA",
    sendLabel: 'Envoyer',
    openAria: 'Ouvrir l’assistant IA 3D',
    closeBtnAria: 'Fermer l’assistant IA',
    status: {
      idle: 'ONLINE',
      thinking: 'RÉFLÉCHIT',
      writing: 'NOTE...',
    },
    quickPrompts: [
      { id: 'projects', label: '🚀 Projets & IA', query: 'Quels sont les projets phares et systèmes IA de Haitam ?' },
      { id: 'stack', label: '⚡ Stack technique', query: 'Quelle est sa stack technique complète ?' },
      { id: 'cv', label: '📄 Voir le CV', query: 'Montre-moi son CV PDF' },
      { id: 'smart_contact', label: '📝 Envoyer un message', query: 'Je veux contacter Haitam et laisser un message' },
    ],
    initialMessage: {
      id: 'welcome',
      role: 'assistant',
      text: 'Bonjour ! Je suis **NOVA**, l’assistant IA du portfolio de **Haitam Najim**. Posez-moi une question sur ses projets, son pipeline 7-agents SAV, son CV ou laissez-lui un message directement.',
      actions: [
        { label: 'Explorer Projets', type: 'scroll', target: '#flagships' },
        { label: 'Voir le CV', type: 'open_cv' },
        { label: 'Pré-remplir Contact', type: 'start_smart_contact' },
      ],
    },
    smartContact: {
      askName: 'Avec plaisir ! Je vais pré-remplir le formulaire de contact pour vous.\nQuel est votre **nom** (ou entreprise) ?',
      askEmail: 'Merci **{name}** ! Quelle est votre **adresse email** ?',
      invalidEmail: 'Cette adresse email ne semble pas valide. Pouvez-vous vérifier votre **email** ?',
      askMessage: 'Parfait. Quel **message** ou besoin souhaitez-vous envoyer à Haitam ?',
      done: 'C’est prêt ! J’ai **pré-rempli le formulaire de contact** avec vos informations :\n• **Nom** : `{name}`\n• **Email** : `{email}`\n• **Message** : `{message}`\n\nIl ne vous reste plus qu’à vérifier et cliquer sur **Envoyer**.',
      cancelBtn: 'Annuler',
      goFormBtn: 'Voir le formulaire ↓',
    },
  },
  en: {
    hoverGreeting: "Hi, I'm Haitam's AI assistant. How can I help you today?",
    dialogAria: 'NOVA AI Assistant — Haitam Najim Portfolio',
    subtitle: 'Portfolio Assistant · Haitam Najim',
    resetTitle: 'New conversation',
    resetAria: 'Reset conversation',
    closeTitle: 'Close assistant',
    closeAria: 'Close AI assistant',
    thinkingLabel: 'Thinking',
    thinkingAria: 'NOVA is thinking',
    promptsAria: 'Suggested questions',
    inputPlaceholder: 'Ask about projects, stack, contact...',
    inputAria: 'Message for the AI assistant',
    sendLabel: 'Send',
    openAria: 'Open 3D AI assistant',
    closeBtnAria: 'Close AI assistant',
    status: {
      idle: 'ONLINE',
      thinking: 'THINKING',
      writing: 'NOTING...',
    },
    quickPrompts: [
      { id: 'projects', label: '🚀 AI & Projects', query: "What are Haitam's flagship projects and AI systems?" },
      { id: 'stack', label: '⚡ Tech Stack', query: 'What is his full technical stack?' },
      { id: 'cv', label: '📄 View Resume', query: 'Show me his PDF resume' },
      { id: 'smart_contact', label: '📝 Send a message', query: 'I want to contact Haitam and leave a message' },
    ],
    initialMessage: {
      id: 'welcome',
      role: 'assistant',
      text: "Hi! I'm **NOVA**, the AI assistant for **Haitam Najim's** portfolio. Ask me about his projects, his 7-agent support pipeline, view his resume, or send him a quick message.",
      actions: [
        { label: 'Explore Flagships', type: 'scroll', target: '#flagships' },
        { label: 'View Resume', type: 'open_cv' },
        { label: 'Smart Contact', type: 'start_smart_contact' },
      ],
    },
    smartContact: {
      askName: "I'd be happy to pre-fill the contact form for you!\nWhat is your **name** (or company)?",
      askEmail: 'Thanks **{name}**! What is your **email address**?',
      invalidEmail: "That doesn't look like a valid email. Could you double-check your **email**?",
      askMessage: 'Great. What **message** or opportunity would you like to send to Haitam?',
      done: "All set! I've **pre-filled the contact form** with your details:\n• **Name**: `{name}`\n• **Email**: `{email}`\n• **Message**: `{message}`\n\nJust review it and hit **Send Message**.",
      cancelBtn: 'Cancel',
      goFormBtn: 'Jump to Form ↓',
    },
  },
};

function normalizeText(value) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function buildAssistantReply(rawQuery, lang) {
  const q = normalizeText(rawQuery.trim());
  const isEn = lang === 'en';

  if (!q) {
    return {
      text: isEn
        ? 'Ask me anything about Haitam Najim: AI projects, technical stack, experience, or contact details.'
        : 'Posez-moi une question sur Haitam Najim : projets IA, stack technique, expériences ou contact.',
    };
  }

  if (/^(bonjour|salut|hello|hi|hey|salam|bonsoir|coucou)\b/.test(q)) {
    return isEn
      ? {
          text: 'Hello! Welcome to **Haitam Najim’s** portfolio (Full Stack Web Developer & AI Automation Specialist in Casablanca). What would you like to explore first?',
          actions: [
            { label: 'Flagship Projects', type: 'prompt', prompt: "What are Haitam's flagship projects?" },
            { label: 'Tech Stack', type: 'prompt', prompt: 'What is his technical stack?' },
          ],
        }
      : {
          text: 'Bonjour ! Ravi de vous accueillir sur le portfolio de **Haitam Najim** (Développeur Web Full Stack & AI Automation Specialist à Casablanca). Que souhaitez-vous découvrir en premier ?',
          actions: [
            { label: 'Projets phares', type: 'prompt', prompt: 'Quels sont les projets phares de Haitam ?' },
            { label: 'Stack technique', type: 'prompt', prompt: 'Quelle est sa stack technique ?' },
          ],
        };
  }

  if (/(sav|7.?agent|pipeline|layer|dxc|servicenow|ocr|rag|ollama|langchain|langgraph|support)/.test(q)) {
    return isEn
      ? {
          text: 'At **DXC Technology Morocco** (Feb – Jul 2026, Rabat), Haitam engineered a **Multi-Agent Support Platform** orchestrating **7 specialized AI agents**:\n• **L1 Intake**: Email, Outlook & ServiceNow\n• **L2 OCR Vision**: automated document extraction\n• **L3 RAG**: domain-augmented context\n• **L4 Rules Engine**: prioritization & SLA routing\n• **L5 LLM**: controlled generation via Ollama\n• **L6 ITSM Sync**: bi-directional ServiceNow + JWT\n• **L7 Escalation**: follow-ups & SLA/CSAT monitoring\n\nStack: `React 19`, `FastAPI`, `Ollama`, `LangChain/LangGraph`.',
          actions: [{ label: 'Inspect 7 Layers', type: 'scroll', target: '#flagships' }],
        }
      : {
          text: 'Chez **DXC Technology Morocco** (Fév. – Juil. 2026, Rabat), Haitam a conçu une plateforme **SAV Multi-Agents** orchestrant **7 agents IA spécialisés** :\n• **L1 Réception** : Email, Outlook & ServiceNow\n• **L2 OCR Vision** : extraction documentaire\n• **L3 RAG** : contexte métier augmenté\n• **L4 Règles métier** : priorisation & SLA\n• **L5 LLM** : génération contrôlée via Ollama\n• **L6 ITSM Sync** : ServiceNow bi-directionnel + JWT\n• **L7 Escalade** : relance & suivi SLA/CSAT\n\nStack : `React 19`, `FastAPI`, `Ollama`, `LangChain/LangGraph`.',
          actions: [{ label: 'Inspecter les 7 couches', type: 'scroll', target: '#flagships' }],
        };
  }

  if (/(onboardpro|rh|\bhr\b|saas|supabase|qdrant|next)/.test(q)) {
    return isEn
      ? {
          text: '**OnboardPro** (Ark-X Talent Solutions, Dec 2025) is an HR & onboarding SaaS platform featuring:\n• Intelligent skill matching\n• Secure document management & HR Manager workflows\n• Vector-powered semantic search\n\nStack: `Next.js 16`, `React 19`, `TypeScript`, `Tailwind CSS v4`, `Supabase PostgreSQL + RLS`, `Qdrant`, and `Docker Compose`.',
          actions: [{ label: 'View Project', type: 'scroll', target: '#flagships' }],
        }
      : {
          text: '**OnboardPro** (Ark-X Talent Solutions, Déc. 2025) est une plateforme SaaS RH & onboarding incluant :\n• Matching de compétences intelligent\n• GED sécurisée & workflows RH Managers\n• Recherche sémantique vectorielle\n\nStack : `Next.js 16`, `React 19`, `TypeScript`, `Tailwind CSS v4`, `Supabase PostgreSQL + RLS`, `Qdrant` et `Docker Compose`.',
          actions: [{ label: 'Voir le projet', type: 'scroll', target: '#flagships' }],
        };
  }

  if (/(ark|n8n|zapier|make|workflow|automation|automatisation|casa merchant|stock|inventory)/.test(q)) {
    return isEn
      ? {
          text: 'On automation & real-time commerce:\n• **Ark X** (Oct 2025 – Mar 2026, Casablanca): built AI workflows and internal process automation with `n8n`, AI APIs, Make/Zapier, and cloud tools.\n• **Casa Merchant** (Apr – May 2025, Casablanca): analyzed the storefront and engineered a live real-time inventory availability solution.',
          actions: [{ label: 'View Experience', type: 'scroll', target: '#flagships' }],
        }
      : {
          text: 'Côté automatisation & web temps réel :\n• **Ark X** (Oct. 2025 – Mars 2026, Casablanca) : conception de workflows IA et automatisation de processus internes avec `n8n`, API IA, Make/Zapier et outils cloud.\n• **Casa Merchant** (Avr. – Mai 2025, Casablanca) : analyse du site e-commerce et mise en place d’une solution dynamique de disponibilité de stock en temps réel.',
          actions: [{ label: 'Voir les expériences', type: 'scroll', target: '#flagships' }],
        };
  }

  if (/(experience|parcours pro|stage|travail|entreprise|mission|carriere|background|career)/.test(q)) {
    return isEn
      ? {
          text: 'Haitam has **3 key industry experiences**:\n1. **DXC Technology Morocco** (2026) — Data Science & AI Automation (7-Agent Support Pipeline)\n2. **Ark X** (2025–2026) — AI Workflow & Automation (`n8n`, AI APIs, OnboardPro HR SaaS)\n3. **Casa Merchant** (2025) — Full Stack Real-Time Inventory Management.',
          actions: [
            { label: 'Projects Section', type: 'scroll', target: '#flagships' },
            { label: 'Systems Matrix', type: 'scroll', target: '#projects' },
          ],
        }
      : {
          text: 'Haitam cumule **3 expériences clés** :\n1. **DXC Technology Morocco** (2026) — Data Science & AI Automation (Pipeline SAV 7 agents IA)\n2. **Ark X** (2025–2026) — AI Workflow & Automation (`n8n`, API IA, OnboardPro SaaS RH)\n3. **Casa Merchant** (2025) — Solution Full Stack de gestion de stock en temps réel.',
          actions: [
            { label: 'Section Projets', type: 'scroll', target: '#flagships' },
            { label: 'Systems Matrix', type: 'scroll', target: '#projects' },
          ],
        };
  }

  if (/(flowmarket|flow.?market|marketplace|vercel)/.test(q)) {
    return isEn
      ? {
          text: '**FlowMarket** (`Next.js`, `Tailwind CSS`, `n8n`, `OpenAI`) is Haitam’s live marketplace of production-ready n8n automation workflows.\nIt showcases his past and active builds across 8 business categories (AI, Finance, HR, Marketing, E-commerce, Dev) with visual pipeline cards and an Admin space.',
          actions: [
            { label: 'FlowMarket Live ↗', type: 'link', url: 'https://flow-market-tau.vercel.app/' },
            { label: 'View Flagships', type: 'scroll', target: '#flagships' },
          ],
        }
      : {
          text: '**FlowMarket** (`Next.js`, `Tailwind CSS`, `n8n`, `OpenAI`) est la marketplace live de Haitam dédiée aux workflows n8n prêts à l’emploi.\nElle regroupe ses projets passés et actuels dans 8 catégories métier (IA, Finance, RH, Marketing, E-commerce, Dev) avec fiches pipelines et espace Admin.',
          actions: [
            { label: 'FlowMarket Live ↗', type: 'link', url: 'https://flow-market-tau.vercel.app/' },
            { label: 'Voir Flagships', type: 'scroll', target: '#flagships' },
          ],
        };
  }

  if (/(projet|project|matrix|portfolio|realisation|system|flagship)/.test(q)) {
    return isEn
      ? {
          text: 'Here are the core systems deployed by Haitam:\n• **FlowMarket** (`Next.js`, `Tailwind`, `n8n`, `OpenAI`) — Live Marketplace\n• **Multi-Agent Support** (`React 19`, `FastAPI`, `Ollama`, `ServiceNow`)\n• **OnboardPro** (`Next.js 16`, `Supabase`, `Qdrant`)\n• **n8n AI Automation** (`n8n`, `Zapier`, `Make`)\n• **Real-Time Inventory** (Casa Merchant)\n• **Docker / CI/CD / Supabase** (`Docker`, `Prometheus`, `RLS`)\n• **RAG & LLM Integration** (`RAG`, `Ollama`, `JWT`).',
          actions: [
            { label: 'FlowMarket Live ↗', type: 'link', url: 'https://flow-market-tau.vercel.app/' },
            { label: 'View Flagships', type: 'scroll', target: '#flagships' },
            { label: 'Open Matrix', type: 'scroll', target: '#projects' },
          ],
        }
      : {
          text: 'Voici les principaux systèmes déployés par Haitam :\n• **FlowMarket** (`Next.js`, `Tailwind`, `n8n`, `OpenAI`) — Marketplace Live\n• **SAV Multi-Agents** (`React 19`, `FastAPI`, `Ollama`, `ServiceNow`)\n• **OnboardPro** (`Next.js 16`, `Supabase`, `Qdrant`)\n• **n8n AI Automation** (`n8n`, `Zapier`, `Make`)\n• **Stock en temps réel** (Casa Merchant)\n• **Docker / CI/CD / Supabase** (`Docker`, `Prometheus`, `RLS`)\n• **RAG & LLM Integration** (`RAG`, `Ollama`, `JWT`).',
          actions: [
            { label: 'FlowMarket Live ↗', type: 'link', url: 'https://flow-market-tau.vercel.app/' },
            { label: 'Voir Flagships', type: 'scroll', target: '#flagships' },
            { label: 'Ouvrir Matrix', type: 'scroll', target: '#projects' },
          ],
        };
  }

  if (/(stack|competence|techno|skill|langage|framework|react|node|laravel|docker|devops|python|php)/.test(q)) {
    return isEn
      ? {
          text: 'Haitam’s full technical stack:\n• **Frontend**: `React 19`, `Next.js 16`, `TypeScript`, `JavaScript`, `Tailwind CSS v4`\n• **Backend & APIs**: `Node.js`, `FastAPI`, `Python`, `Laravel`, `PHP`\n• **AI & Automation**: `LangChain/LangGraph`, `Ollama`, `RAG`, `OCR Vision`, `n8n`, `Make`, `Zapier`\n• **Data & DevOps**: `Supabase`, `PostgreSQL (RLS)`, `MongoDB`, `Qdrant`, `Docker Compose`, `CI/CD`, `Prometheus`, `JWT`.',
          actions: [
            { label: 'View Tech Stack', type: 'scroll', target: '#stack' },
            { label: 'Systems Matrix', type: 'scroll', target: '#projects' },
          ],
        }
      : {
          text: 'Stack technique complète de Haitam :\n• **Frontend** : `React 19`, `Next.js 16`, `TypeScript`, `JavaScript`, `Tailwind CSS v4`\n• **Backend & API** : `Node.js`, `FastAPI`, `Python`, `Laravel`, `PHP`\n• **IA & Automation** : `LangChain/LangGraph`, `Ollama`, `RAG`, `OCR Vision`, `n8n`, `Make`, `Zapier`\n• **Data & DevOps** : `Supabase`, `PostgreSQL (RLS)`, `MongoDB`, `Qdrant`, `Docker Compose`, `CI/CD`, `Prometheus`, `JWT`.',
          actions: [
            { label: 'Voir Stack Technique', type: 'scroll', target: '#stack' },
            { label: 'Voir Systems Matrix', type: 'scroll', target: '#projects' },
          ],
        };
  }

  if (/(formation|etude|diplome|ecole|faculte|licence|ofppt|bac|certif|ibm|meta|aws|mongodb|education|degree)/.test(q)) {
    return isEn
      ? {
          text: 'Education & Certifications:\n• **Professional Bachelor — Full Stack & DevOps** (2025–2026) — Faculty of Sciences Ain Chock, Casablanca\n• **Specialized Technician — Full Stack Web** (2023–2025) — OFPPT NTIC 2 SM\n• **Certifications**: IBM (Mobile App, JS, DevOps), Meta (React & JS), AWS Cloud Essentials, MongoDB CRUD, Board Infinity Laravel & PHP.\n• **Languages**: French (advanced), Arabic (advanced), English (intermediate).',
          actions: [{ label: 'View Education', type: 'scroll', target: '#formation' }],
        }
      : {
          text: 'Formation & Certifications :\n• **Licence Pro Full Stack & DevOps** (2025–2026) — Faculté des Sciences Ain Chock, Casablanca\n• **Technicien Spécialisé Web Full Stack** (2023–2025) — OFPPT NTIC 2 SM\n• **Certifications** : IBM (Mobile App, JS, DevOps), Meta (React & JS), AWS Cloud Essentials, MongoDB CRUD, Board Infinity Laravel & PHP.\n• **Langues** : Français (avancé), Arabe (avancé), Anglais (intermédiaire).',
          actions: [{ label: 'Voir Formation', type: 'scroll', target: '#formation' }],
        };
  }

  if (/(\bcv\b|resume|curriculum|pdf|telecharger|download)/.test(q)) {
    return isEn
      ? {
          text: 'You can preview and download **Haitam Najim’s Resume (PDF)** right here, including his experiences at **DXC Technology**, **Ark X**, **Casa Merchant**, and his **IBM / Meta / AWS / MongoDB** certifications.',
          actions: [
            { label: 'Open Resume / PDF', type: 'open_cv' },
            { label: 'GitHub ↗', type: 'link', url: 'https://github.com/haytamnajim' },
          ],
        }
      : {
          text: 'Vous pouvez consulter et télécharger le **CV de Haitam Najim (PDF)** directement ici, incluant ses expériences chez **DXC Technology**, **Ark X**, **Casa Merchant** et ses certifications **IBM / Meta / AWS / MongoDB**.',
          actions: [
            { label: 'Ouvrir / Télécharger CV', type: 'open_cv' },
            { label: 'GitHub ↗', type: 'link', url: 'https://github.com/haytamnajim' },
          ],
        };
  }

  if (/(laisser un message|envoyer un message|pre.?remplir|leave a message|send a message|smart contact)/.test(q)) {
    return { startSmartContact: true };
  }

  if (/(contact|email|mail|telephone|phone|linkedin|github|recruter|embaucher|dispo|available|availability|mission|casablanca|maroc|morocco|hire|job)/.test(q)) {
    return isEn
      ? {
          text: 'Haitam is based in **Casablanca, Morocco** and **available** for Full Stack, SaaS, AI Automation, or DevOps roles:\n• **Email**: `haytamnajim07@gmail.com`\n• **Phone**: `+212 709 048 305`\n• **GitHub**: `github.com/haytamnajim`\n• **LinkedIn**: `linkedin.com/in/haytamnajim`',
          actions: [
            { label: 'Smart Contact (Auto-fill)', type: 'start_smart_contact' },
            { label: 'Copy Email', type: 'copy_email' },
            { label: 'GitHub ↗', type: 'link', url: 'https://github.com/haytamnajim' },
          ],
        }
      : {
          text: 'Haitam est basé à **Casablanca, Maroc** et **disponible** pour des postes Full Stack, SaaS, AI Automation ou DevOps :\n• **Email** : `haytamnajim07@gmail.com`\n• **Téléphone** : `+212 709 048 305`\n• **GitHub** : `github.com/haytamnajim`\n• **LinkedIn** : `linkedin.com/in/haytamnajim`',
          actions: [
            { label: 'Pré-remplir le formulaire', type: 'start_smart_contact' },
            { label: 'Copier Email', type: 'copy_email' },
            { label: 'GitHub ↗', type: 'link', url: 'https://github.com/haytamnajim' },
          ],
        };
  }

  if (/(theme|couleur|color|dark|light|mode|accent|design|swarm|langue|language|english|french|francais|anglais)/.test(q)) {
    return isEn
      ? {
          text: 'This portfolio includes **7 accent palettes**, smooth **Dark / Light mode**, **FR / EN language switching**, an animated **Aurora Canvas**, and the **Swarm Rebuild** animation. I can switch theme, accent, or language right now!',
          actions: [
            { label: 'Toggle Dark/Light', type: 'toggle_theme' },
            { label: 'Cycle Accent', type: 'cycle_accent' },
            { label: 'Passer en FR', type: 'toggle_lang' },
          ],
        }
      : {
          text: 'Ce portfolio intègre **7 palettes d’accent**, un **mode Clair / Sombre** fluide, un sélecteur **FR / EN**, un fond **Aurora Canvas** et l’animation **Swarm Rebuild**. Je peux changer le thème, l’accent ou la langue directement pour vous !',
          actions: [
            { label: 'Basculer Clair/Sombre', type: 'toggle_theme' },
            { label: 'Changer d’accent', type: 'cycle_accent' },
            { label: 'Switch to EN', type: 'toggle_lang' },
          ],
        };
  }

  if (/(qui es|who are|toi|nova|assistant|comment ca marche|how do you work)/.test(q)) {
    return isEn
      ? {
          text: 'I am **NOVA**, the interactive 3D AI assistant integrated into **Haitam Najim’s** portfolio. I can summarize his projects, break down his technical stack, or help you get in touch.',
          actions: [
            { label: 'View Profile', type: 'scroll', target: '#about' },
            { label: 'Contact Haitam', type: 'scroll', target: '#contact' },
          ],
        }
      : {
          text: 'Je suis **NOVA**, l’assistant IA interactif intégré au portfolio de **Haitam Najim**. Je peux vous résumer ses projets, détailler sa stack technique, ou vous aider à le contacter rapidement.',
          actions: [
            { label: 'Découvrir le profil', type: 'scroll', target: '#about' },
            { label: 'Contacter Haitam', type: 'scroll', target: '#contact' },
          ],
        };
  }

  return isEn
    ? {
        text: 'Great question! I can tell you about the **7-agent support pipeline (DXC)**, **OnboardPro (Next.js / Supabase / Qdrant)**, Haitam’s **Full Stack & DevOps stack**, **certifications**, or **contact details**.',
        actions: [
          { label: 'AI & Projects', type: 'prompt', prompt: "What are Haitam's flagship projects?" },
          { label: 'Tech Stack', type: 'prompt', prompt: 'What is his technical stack?' },
          { label: 'Contact Haitam', type: 'scroll', target: '#contact' },
        ],
      }
    : {
        text: 'Bonne question ! Je peux surtout vous renseigner sur le **pipeline SAV 7 agents IA (DXC)**, **OnboardPro (Next.js / Supabase / Qdrant)**, la **stack Full Stack & DevOps** de Haitam, ses **certifications** ou ses **coordonnées**.',
        actions: [
          { label: 'Projets & IA', type: 'prompt', prompt: 'Quels sont les projets phares de Haitam ?' },
          { label: 'Stack technique', type: 'prompt', prompt: 'Quelle est sa stack technique ?' },
          { label: 'Contacter Haitam', type: 'scroll', target: '#contact' },
        ],
      };
}

function inferContextualActions(rawQuery, lang) {
  const q = normalizeText(rawQuery);
  const isEn = lang === 'en';

  if (/(\bcv\b|resume|curriculum|pdf|telecharger|download)/.test(q)) {
    return [{ label: isEn ? 'Open Resume / PDF' : 'Ouvrir / Télécharger CV', type: 'open_cv' }];
  }
  if (/(contact|email|mail|telephone|phone|linkedin|github|recruter|hire|job|dispo|available)/.test(q)) {
    return [
      { label: isEn ? 'Smart Contact' : 'Pré-remplir Contact', type: 'start_smart_contact' },
      { label: isEn ? 'Copy Email' : 'Copier Email', type: 'copy_email' },
      { label: 'GitHub ↗', type: 'link', url: 'https://github.com/haytamnajim' },
    ];
  }
  if (/(stack|competence|techno|skill|react|node|laravel|docker|devops|python|php)/.test(q)) {
    return [
      { label: isEn ? 'View Tech Stack' : 'Voir Stack Technique', type: 'scroll', target: '#stack' },
      { label: 'Systems Matrix', type: 'scroll', target: '#projects' },
    ];
  }
  if (/(formation|etude|diplome|certif|ibm|meta|aws|mongodb|education|degree)/.test(q)) {
    return [{ label: isEn ? 'View Education' : 'Voir Formation', type: 'scroll', target: '#formation' }];
  }
  if (/(flowmarket|flow.?market|marketplace|vercel)/.test(q)) {
    return [
      { label: 'FlowMarket Live ↗', type: 'link', url: 'https://flow-market-tau.vercel.app/' },
      { label: isEn ? 'View Flagships' : 'Voir Flagships', type: 'scroll', target: '#flagships' },
    ];
  }
  if (/(sav|7.?agent|dxc|onboardpro|ark|n8n|casa merchant|projet|project|flagship)/.test(q)) {
    return [
      { label: 'FlowMarket Live ↗', type: 'link', url: 'https://flow-market-tau.vercel.app/' },
      { label: isEn ? 'View Flagships' : 'Voir Flagships', type: 'scroll', target: '#flagships' },
      { label: 'GitHub ↗', type: 'link', url: 'https://github.com/haytamnajim' },
    ];
  }
  if (/(theme|couleur|color|dark|light|mode|accent|langue|language)/.test(q)) {
    return [
      { label: isEn ? 'Toggle Dark/Light' : 'Basculer Clair/Sombre', type: 'toggle_theme' },
      { label: isEn ? 'Cycle Accent' : 'Changer d’accent', type: 'cycle_accent' },
    ];
  }
  return [];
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

function Ai3DIcon({ isOpen, aiPhase, isSpeaking, isListening, isWaving }) {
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
  const showWaveHand = isWaving && aiPhase === 'idle' && !isNoting;
  const isBusy = aiPhase === 'thinking' || isNoting || isSpeaking || showWaveHand;
  const badgeLabel = aiPhase === 'thinking' ? 'THINK' : isNoting ? 'NOTE' : showWaveHand ? 'HI!' : 'AI';

  return (
    <div
      ref={stageRef}
      className={[
        'ai-3d-stage',
        isOpen ? 'is-open' : '',
        isBusy ? 'is-thinking' : '',
        isListening ? 'is-listening' : '',
        showWaveHand ? 'is-waving' : '',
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

          {/* 3D AI Waving Cyber-Hand ("il salue") */}
          {showWaveHand && (
            <div className="ai-3d-hand">
              <svg className="ai-hand-svg" viewBox="0 0 36 40" width="30" height="33" fill="none">
                <defs>
                  <linearGradient id="aiHandBody" x1="6" y1="6" x2="30" y2="36" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="45%" stopColor="#d4d4dc" />
                    <stop offset="100%" stopColor="#3f3f4e" />
                  </linearGradient>
                  <linearGradient id="aiHandPalm" x1="12" y1="18" x2="26" y2="33" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#272734" />
                    <stop offset="100%" stopColor="#0e0e14" />
                  </linearGradient>
                </defs>
                {/* Motion wave arcs */}
                <path className="ai-wave-arc ai-wave-arc-1" d="M5.5 13C3.8 10.2 4.2 6.8 6.5 4.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                <path className="ai-wave-arc ai-wave-arc-2" d="M2.5 15.5C0.3 11.4 0.9 6.2 4.2 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                {/* 3D Robotic / AI Fingers */}
                <rect x="11.5" y="7" width="3.6" height="12.5" rx="1.8" transform="rotate(-10 11.5 7)" fill="url(#aiHandBody)" stroke="#181822" strokeWidth="0.8" />
                <rect x="16.2" y="4.5" width="3.8" height="14.5" rx="1.9" transform="rotate(-2 16.2 4.5)" fill="url(#aiHandBody)" stroke="#181822" strokeWidth="0.8" />
                <rect x="21" y="6.2" width="3.6" height="13.5" rx="1.8" transform="rotate(6 21 6.2)" fill="url(#aiHandBody)" stroke="#181822" strokeWidth="0.8" />
                <rect x="25.4" y="10.2" width="3.3" height="10.5" rx="1.65" transform="rotate(14 25.4 10.2)" fill="url(#aiHandBody)" stroke="#181822" strokeWidth="0.8" />
                {/* Thumb */}
                <rect x="7" y="19" width="3.8" height="9.5" rx="1.9" transform="rotate(-38 7 19)" fill="url(#aiHandBody)" stroke="#181822" strokeWidth="0.8" />
                {/* 3D Sculpted Palm */}
                <rect x="11.5" y="16.5" width="16.5" height="14.5" rx="5.5" fill="url(#aiHandBody)" stroke="#181822" strokeWidth="0.9" />
                <rect x="14" y="19" width="11.5" height="9.2" rx="3.5" fill="url(#aiHandPalm)" />
                {/* Glowing AI Palm Core */}
                <circle cx="19.7" cy="23.6" r="2.7" fill="currentColor" />
                <circle cx="19.7" cy="23.6" r="1.2" fill="#ffffff" />
                {/* Cyber Wrist Cuff */}
                <rect x="14" y="31.5" width="11.5" height="4.2" rx="2" fill="currentColor" stroke="#ffffff" strokeWidth="0.8" />
              </svg>
            </div>
          )}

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

      <span
        className={`ai-trigger-badge ${
          aiPhase === 'thinking'
            ? 'is-thinking'
            : isNoting
              ? 'is-writing'
              : showWaveHand
                ? 'is-waving'
                : ''
        }`}
      >
        <span className="ai-badge-dot" />
        <span>{badgeLabel}</span>
      </span>
    </div>
  );
}

export default function AiAssistant({
  lang = 'fr',
  onToggleLang,
  onCopyEmail,
  onOpenCv,
  onOpenCmd,
  onPrefillContact,
  toggleTheme,
  accent,
  setAccent,
  accents,
}) {
  const copy = AI_COPY[lang] || AI_COPY.fr;
  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [welcomeWave, setWelcomeWave] = useState(true);
  const [typedCount, setTypedCount] = useState(0);
  const [messages, setMessages] = useState(() => [copy.initialMessage]);
  const [input, setInput] = useState('');
  const [aiPhase, setAiPhase] = useState('idle'); // 'idle' | 'thinking' | 'writing'
  const [hasInteracted, setHasInteracted] = useState(false);
  const [contactFlow, setContactFlow] = useState(null); // { step: 'name'|'email'|'message', name, email }
  const [liveReady, setLiveReady] = useState(false);

  const bodyRef = useRef(null);
  const inputRef = useRef(null);
  const thinkTimerRef = useRef(null);
  const streamIntervalRef = useRef(null);
  const abortRef = useRef(null);
  const isBusy = aiPhase !== 'idle';

  useEffect(() => {
    if (!hasInteracted) {
      setMessages([AI_COPY[lang]?.initialMessage || AI_COPY.fr.initialMessage]);
    }
  }, [lang, hasInteracted]);

  useEffect(() => {
    if (!isHovered || isOpen) {
      setTypedCount(0);
      return undefined;
    }

    if (typedCount >= copy.hoverGreeting.length) return undefined;

    const prevChar = typedCount > 0 ? copy.hoverGreeting[typedCount - 1] : '';
    const delay = prevChar === '.' || prevChar === ',' ? 170 : 28;
    const timer = window.setTimeout(() => {
      setTypedCount((count) => Math.min(copy.hoverGreeting.length, count + 1));
    }, delay);

    return () => window.clearTimeout(timer);
  }, [isHovered, isOpen, typedCount, copy.hoverGreeting]);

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
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  };

  useEffect(() => clearTimers, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setWelcomeWave(false), 3400);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    setWelcomeWave(true);
    const timer = window.setTimeout(() => setWelcomeWave(false), 2600);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  const streamReply = (replyText, actions) => {
    const msgId = `a-${Date.now()}`;
    setAiPhase('writing');
    setMessages((prev) => [
      ...prev,
      { id: msgId, role: 'assistant', text: '', actions, isStreaming: true },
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
  };

  const startSmartContact = () => {
    if (isBusy) return;
    setHasInteracted(true);
    setContactFlow({ step: 'name', name: '', email: '' });
    setAiPhase('thinking');
    clearTimers();
    thinkTimerRef.current = window.setTimeout(() => {
      streamReply(copy.smartContact.askName, [
        { label: copy.smartContact.cancelBtn, type: 'cancel_smart_contact' },
      ]);
    }, 600);
  };

  const sendPrompt = async (textToSend) => {
    const clean = textToSend.trim();
    if (!clean || isBusy) return;

    setHasInteracted(true);
    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: clean };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setAiPhase('thinking');

    clearTimers();

    if (contactFlow) {
      thinkTimerRef.current = window.setTimeout(() => {
        if (contactFlow.step === 'name') {
          setContactFlow({ ...contactFlow, step: 'email', name: clean });
          streamReply(copy.smartContact.askEmail.replace('{name}', clean), [
            { label: copy.smartContact.cancelBtn, type: 'cancel_smart_contact' },
          ]);
          return;
        }
        if (contactFlow.step === 'email') {
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
            streamReply(copy.smartContact.invalidEmail, [
              { label: copy.smartContact.cancelBtn, type: 'cancel_smart_contact' },
            ]);
            return;
          }
          setContactFlow({ ...contactFlow, step: 'message', email: clean });
          streamReply(copy.smartContact.askMessage, [
            { label: copy.smartContact.cancelBtn, type: 'cancel_smart_contact' },
          ]);
          return;
        }
        if (contactFlow.step === 'message') {
          const filled = { name: contactFlow.name, email: contactFlow.email, message: clean };
          setContactFlow(null);
          onPrefillContact?.(filled);
          const doneText = copy.smartContact.done
            .replace('{name}', filled.name)
            .replace('{email}', filled.email)
            .replace('{message}', filled.message);
          streamReply(doneText, [
            { label: copy.smartContact.goFormBtn, type: 'scroll', target: '#contact' },
          ]);
        }
      }, 750);
      return;
    }

    const fallback = buildAssistantReply(clean, lang);
    if (fallback.startSmartContact) {
      thinkTimerRef.current = window.setTimeout(() => {
        setContactFlow({ step: 'name', name: '', email: '' });
        streamReply(copy.smartContact.askName, [
          { label: copy.smartContact.cancelBtn, type: 'cancel_smart_contact' },
        ]);
      }, 750);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    const startedAt = Date.now();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          messages: nextHistory.map((m) => ({ role: m.role, text: m.text })),
        }),
        signal: controller.signal,
      });

      const data = await response.json().catch(() => ({}));
      if (controller.signal.aborted) return;

      const elapsed = Date.now() - startedAt;
      const minThinkWait = Math.max(0, 520 - elapsed);

      if (response.ok && data?.reply) {
        setLiveReady(true);
        const contextualActions = inferContextualActions(clean, lang);
        thinkTimerRef.current = window.setTimeout(() => {
          streamReply(data.reply, contextualActions);
        }, minThinkWait);
        return;
      }

      thinkTimerRef.current = window.setTimeout(() => {
        streamReply(fallback.text, fallback.actions);
      }, minThinkWait);
    } catch (err) {
      if (err?.name === 'AbortError' || controller.signal.aborted) return;
      const elapsed = Date.now() - startedAt;
      const minThinkWait = Math.max(0, 520 - elapsed);
      thinkTimerRef.current = window.setTimeout(() => {
        streamReply(fallback.text, fallback.actions);
      }, minThinkWait);
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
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
    if (action.type === 'toggle_lang') {
      onToggleLang?.();
      return;
    }
    if (action.type === 'open_cv') {
      onOpenCv?.();
      return;
    }
    if (action.type === 'open_cmd') {
      onOpenCmd?.();
      return;
    }
    if (action.type === 'start_smart_contact') {
      startSmartContact();
      return;
    }
    if (action.type === 'cancel_smart_contact') {
      setContactFlow(null);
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
    setContactFlow(null);
    setAiPhase('idle');
    setMessages([copy.initialMessage]);
    setHasInteracted(false);
  };

  const activeStatus =
    aiPhase === 'thinking'
      ? 'thinking'
      : aiPhase === 'writing' || (isOpen && input.trim().length > 0)
        ? 'writing'
        : 'idle';

  const statusLabel =
    activeStatus === 'idle' && liveReady ? 'GROQ LIVE' : copy.status[activeStatus];

  return (
    <div className="ai-assistant-root">
      {isOpen && (
        <section
          id="ai-assistant-panel"
          className="ai-chat-panel"
          role="dialog"
          aria-label={copy.dialogAria}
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
                <div className="ai-chat-sub">{copy.subtitle}</div>
              </div>
            </div>

            <div className="ai-chat-header-actions">
              {hasInteracted && (
                <button
                  type="button"
                  className="ai-icon-btn"
                  onClick={handleReset}
                  title={copy.resetTitle}
                  aria-label={copy.resetAria}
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
                title={copy.closeTitle}
                aria-label={copy.closeAria}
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
                <div className="ai-msg-bubble ai-typing-bubble" aria-label={copy.thinkingAria}>
                  <span className="ai-typing-label">{copy.thinkingLabel}</span>
                  <span className="ai-typing-dot" />
                  <span className="ai-typing-dot" />
                  <span className="ai-typing-dot" />
                </div>
              </div>
            )}
          </div>

          <div className="ai-quick-prompts" aria-label={copy.promptsAria}>
            {copy.quickPrompts.map((item) => (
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
              placeholder={copy.inputPlaceholder}
              aria-label={copy.inputAria}
              maxLength={280}
            />
            <button
              type="submit"
              className="ai-send-btn"
              disabled={!input.trim() || isBusy}
              aria-label={copy.sendLabel}
              title={copy.sendLabel}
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
        aria-label={isOpen ? copy.closeBtnAria : copy.openAria}
      >
        <Ai3DIcon
          isOpen={isOpen}
          aiPhase={aiPhase}
          isSpeaking={isHovered && !isOpen && typedCount < copy.hoverGreeting.length}
          isListening={isOpen && aiPhase === 'idle' && input.length > 0}
          isWaving={isHovered || welcomeWave}
        />
        {isHovered && !isOpen && (
          <div className="ai-speech-bubble" aria-hidden="true">
            <div className="ai-speech-header">
              <span className="ai-tooltip-dot" />
              <span className="ai-speech-tag">NOVA // AI</span>
            </div>
            <div className="ai-speech-text">
              {copy.hoverGreeting.slice(0, typedCount)}
              <span className={`ai-speech-caret ${typedCount >= copy.hoverGreeting.length ? 'is-done' : ''}`} />
            </div>
          </div>
        )}
      </button>
    </div>
  );
}
