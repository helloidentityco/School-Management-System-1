import type { IncomingMessage, ServerResponse } from 'http';
import { handleAiStatus } from '../../aiServerMiddleware';

export default function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
): void {
  handleAiStatus(req, res);
}
