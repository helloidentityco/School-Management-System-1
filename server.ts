import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { handleAiAssistantRequest, handleAiStatusRequest } from './aiServerMiddleware';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

function getGeminiApiKey(): string {
  return (process.env.GEMINI_API_KEY || process.env.API_KEY || '').trim();
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '512kb' }));

  app.get('/api/ai/status', (req: Request, res: Response) => {
    handleAiStatusRequest(req, res, getGeminiApiKey());
  });

  app.post('/api/ai/assistant', async (req: Request, res: Response) => {
    await handleAiAssistantRequest(
      req,
      res,
      getGeminiApiKey(),
      req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : undefined
    );
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Identity server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error(
    'Failed to start Identity server:',
    err instanceof Error ? err.message : 'Unknown error'
  );
  process.exit(1);
});
