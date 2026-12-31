import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import type { IncomingMessage, ServerResponse } from 'http';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { handleAiAssistantRequest, handleAiStatusRequest } from './aiServerMiddleware';

function createIdentityAiPlugin(apiKey: string): Plugin {
  const attachMiddleware = (
    middlewares: {
      use: (
        fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void
      ) => void;
    }
  ) => {
    middlewares.use((req, res, next) => {
      const urlPath = (req.url || '').split('?')[0];
      if (urlPath === '/api/ai/status' && req.method === 'GET') {
        handleAiStatusRequest(req, res, apiKey);
        return;
      }
      if (urlPath === '/api/ai/assistant' && req.method === 'POST') {
        void handleAiAssistantRequest(req, res, apiKey);
        return;
      }
      next();
    });
  };

  return {
    name: 'identity-ai-server-middleware',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // Keep GEMINI_API_KEY strictly server-side (never injected into client `define` bundle)
  const serverGeminiApiKey = (
    env.GEMINI_API_KEY ||
    process.env.GEMINI_API_KEY ||
    env.API_KEY ||
    process.env.API_KEY ||
    ''
  ).trim();

  return {
    plugins: [
      react(),
      tailwindcss(),
      createIdentityAiPlugin(serverGeminiApiKey),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
