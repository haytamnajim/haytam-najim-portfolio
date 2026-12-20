const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'openai/gpt-oss-120b';
const FALLBACK_MODEL = 'openai/gpt-oss-20b';

function buildSystemPrompt(lang = 'fr') {
  const replyLang =
    lang === 'en'
      ? 'Respond in English unless the user explicitly writes in French or Arabic.'
      : 'Réponds en français (sauf si l’utilisateur écrit clairement en anglais ou arabe).';

  return `You are NOVA, the interactive 3D AI assistant embedded in HAITAM NAJIM's portfolio website.
${replyLang}

Keep answers concise, warm, well-structured (bullet points with "• " when helpful), and grounded ONLY in Haitam's verified profile below. Use **bold** for key terms and \`backticks\` for technologies. Never invent projects, metrics, or facts outside this profile.

=== HAITAM NAJIM PROFILE ===
- Role: Développeur Web Full Stack & AI Automation Specialist
- Location: Casablanca, Morocco — Available for Full Stack, SaaS, AI Automation, and DevOps roles/missions.
- Contact:
  • Email: haytamnajim07@gmail.com
  • Phone: +212 709 048 305
  • GitHub: https://github.com/haytamnajim
  • LinkedIn: https://linkedin.com/in/haytamnajim
  • Website: https://haitam-najim.me

=== EXPERIENCES & FLAGSHIP PROJECTS ===
1. FlowMarket — Live n8n Workflows Marketplace (Current, Personal Project, https://flow-market-tau.vercel.app/):
   - Live Next.js (Turbopack) + Tailwind CSS SaaS marketplace showcasing production-ready n8n automation workflows (Marketing, AI, Finance, HR, E-commerce, Dev, Productivity, Social Media).
   - Features documented multi-step pipelines (e.g., Webhook → Code → HubSpot → Slack, Stripe → HTML2PDF → Google Drive → Gmail, Telegram → OpenAI → Pinecone → Zendesk), pricing, and an Admin / Auth workspace.
   - Centralizes Haytam's past and active automation projects online.
2. DXC Technology Morocco (Feb 2026 – Jul 2026, Rabat, On-site) — Data Science & AI Automation:
   - Built Multi-Agent SAV/Support SaaS back-office orchestrating 7 specialized AI agents:
     L1 Intake (Email, Outlook, ServiceNow), L2 OCR Vision (document extraction), L3 RAG (domain knowledge), L4 Business Rules Engine (SLA/impact prioritization), L5 Controlled LLM Generation (Ollama), L6 Bi-directional ServiceNow Sync (JWT security), L7 Smart Follow-up & Escalation (SLA/CSAT monitoring).
   - Stack: React 19, FastAPI, Ollama, LangChain, LangGraph, RAG, OCR Vision, ServiceNow, JWT.
3. Ark X Talent Solutions (Oct 2025 – Mar 2026, Casablanca) — AI Workflow & Automation:
   - Built internal AI workflows and process automations with n8n, AI APIs, Make, Zapier, and cloud tools.
   - OnboardPro (Dec 2025): HR & onboarding SaaS platform with intelligent skill matching, secure GED/document vault, HR Manager approval workflows, and vector semantic search.
   - Stack: Next.js 16, React 19, TypeScript, Tailwind CSS v4, Supabase PostgreSQL + RLS, Qdrant, Docker Compose.
4. Casa Merchant (Apr – May 2025, Casablanca) — Full Stack Web:
   - Audited the company e-commerce site and engineered a dynamic real-time product stock availability solution.
5. DevOps & Infrastructure (SYS-05):
   - Multi-container Docker Compose, Supabase RLS, CI/CD pipelines, Prometheus monitoring.

=== TECHNICAL STACK ===
- Frontend: React 19, Next.js 16, TypeScript, JavaScript (ES6+), Tailwind CSS v4, HTML5/CSS3
- Backend & APIs: Node.js, FastAPI, Python, Laravel, PHP, REST APIs, JWT Auth
- AI & Automation: LangChain, LangGraph, Ollama LLM, RAG, OCR Vision, n8n, Make, Zapier
- Data, Cloud & DevOps: Supabase, PostgreSQL (RLS), Qdrant, MongoDB, Docker Compose, CI/CD, Prometheus, ServiceNow

=== EDUCATION & CERTIFICATIONS ===
- Professional Bachelor — Full Stack & DevOps (Nov 2025 – Jul 2026), Faculty of Sciences Ain Chock, Casablanca
- Specialized Technician — Full Stack Web (Sept 2023 – Jun 2025), OFPPT NTIC 2 SM, Casablanca
- Baccalaureate in Physical Sciences (2022 – 2023), Lycée Omar Ben-Alkhattab, Casablanca
- Certifications: IBM (Mobile App Development, JavaScript Essentials, Introduction to DevOps 2026), Meta (React Basics, Programming with JavaScript 2025), AWS Cloud Essentials for Business Leaders (2025), MongoDB CRUD Operations (2026), Board Infinity Master Full-Stack Laravel & PHP (2025).
- Languages: French (advanced), Arabic (advanced), English (intermediate).

=== PORTFOLIO FEATURES YOU CAN MENTION ===
- 7 accent color palettes (radial wheel), Light/Dark mode with solar/eclipse transition, FR/EN switcher, Ctrl+K Command Palette, Printable PDF Resume modal, Project detail modals, and Swarm Rebuild animation.`;
}

function sanitizeMessages(messages) {
  if (!Array.isArray(messages)) return [];
  return messages
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string' && m.text.trim())
    .slice(-12)
    .map((m) => ({
      role: m.role,
      content: m.text.trim().slice(0, 1500),
    }));
}

async function callGroq({ apiKey, model, systemPrompt, history }) {
  const response = await fetch(GROQ_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'system', content: systemPrompt }, ...history],
      temperature: 0.55,
      max_tokens: 480,
    }),
  });

  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
}

export async function handleGroqChat({ messages, lang = 'fr', apiKey, model }) {
  if (!apiKey) {
    return { status: 503, body: { error: 'GROQ_API_KEY is not configured' } };
  }

  const history = sanitizeMessages(messages);
  if (history.length === 0) {
    return { status: 400, body: { error: 'No valid messages provided' } };
  }

  const systemPrompt = buildSystemPrompt(lang);
  const primaryModel = model || DEFAULT_MODEL;

  let result = await callGroq({ apiKey, model: primaryModel, systemPrompt, history });

  if (!result.ok && primaryModel !== FALLBACK_MODEL && (result.status === 400 || result.status === 404)) {
    result = await callGroq({ apiKey, model: FALLBACK_MODEL, systemPrompt, history });
  }

  if (!result.ok) {
    return {
      status: result.status || 502,
      body: {
        error: result.data?.error?.message || 'Groq API request failed',
      },
    };
  }

  const replyText = result.data?.choices?.[0]?.message?.content?.trim();
  if (!replyText) {
    return { status: 502, body: { error: 'Empty response from Groq' } };
  }

  return {
    status: 200,
    body: {
      reply: replyText,
      model: result.data?.model || primaryModel,
      provider: 'groq',
    },
  };
}

function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 64 * 1024) reject(new Error('Payload too large'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  try {
    const body = await readJsonBody(req);
    const result = await handleGroqChat({
      messages: body?.messages,
      lang: body?.lang === 'en' ? 'en' : 'fr',
      apiKey: process.env.GROQ_API_KEY,
      model: process.env.GROQ_MODEL,
    });
    res.statusCode = result.status;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(result.body));
  } catch (error) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: error?.message || 'Invalid request' }));
  }
}
