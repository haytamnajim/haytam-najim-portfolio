import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { handleGroqChat } from './api/chat.js';

function groqDevApiPlugin(env) {
  return {
    name: 'groq-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/chat', async (req, res, next) => {
        if (req.method !== 'POST') {
          next();
          return;
        }
        try {
          let raw = '';
          for await (const chunk of req) {
            raw += chunk;
          }
          const body = raw ? JSON.parse(raw) : {};
          const result = await handleGroqChat({
            messages: body?.messages,
            lang: body?.lang === 'en' ? 'en' : 'fr',
            apiKey: env.GROQ_API_KEY || process.env.GROQ_API_KEY,
            model: env.GROQ_MODEL || process.env.GROQ_MODEL,
          });
          res.statusCode = result.status;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(result.body));
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: err?.message || 'Local Groq proxy error' }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), groqDevApiPlugin(env)],
  };
});
