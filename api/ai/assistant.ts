import type { IncomingMessage, ServerResponse } from 'http';
import { handleAiAssistant } from '../../aiServerMiddleware';

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
): Promise<void> {
  await handleAiAssistant(req, res);
}
