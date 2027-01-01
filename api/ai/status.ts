import type { IncomingMessage, ServerResponse } from 'http';

const PRIMARY_MODEL = 'gemini-2.5-flash';

function getServerApiKey(): string {
  const proc = (
    globalThis as {
      process?: { env?: Record<string, string | undefined> };
    }
  ).process;
  return (proc?.env?.GEMINI_API_KEY || proc?.env?.API_KEY || '').trim();
}

function sendJson(res: ServerResponse, statusCode: number, payload: Record<string, unknown>): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export default function handler(
  req: IncomingMessage,
  res: ServerResponse
): void {
  const method = (req.method || 'GET').toUpperCase();

  if (method === 'OPTIONS') {
    res.setHeader('Allow', 'GET, HEAD, OPTIONS');
    res.statusCode = 204;
    res.end();
    return;
  }

  if (method !== 'GET' && method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD, OPTIONS');
    sendJson(res, 405, {
      error: 'Method not allowed',
      code: 'METHOD_NOT_ALLOWED',
    });
    return;
  }

  const apiKey = getServerApiKey();
  sendJson(res, 200, {
    configured: Boolean(apiKey),
    model: PRIMARY_MODEL,
    runtime: 'vercel-serverless',
  });
}
