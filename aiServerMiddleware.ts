import type { IncomingMessage, ServerResponse } from 'http';
import { GoogleGenAI } from '@google/genai';

export const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const GEMINI_FALLBACK_MODELS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-helium'] as const;

export type AllowedRole =
  | 'SUPER_ADMIN'
  | 'SCHOOL_ADMIN'
  | 'SCHOOL_ASSOCIATE_ADMIN'
  | 'TEACHER'
  | 'STUDENT_PARENT';

const ALLOWED_ROLES = new Set<AllowedRole>([
  'SUPER_ADMIN',
  'SCHOOL_ADMIN',
  'SCHOOL_ASSOCIATE_ADMIN',
  'TEACHER',
  'STUDENT_PARENT',
]);

export const STUDENT_FEE_BLOCK_MESSAGE =
  'Fee status and financial records are not available in the Student Portal AI Assistant. Please contact your school administration office for fee inquiries.';

export const STUDENT_NON_ACADEMIC_BLOCK_MESSAGE =
  'I can only assist with your own **Attendance**, **Homework**, **Published Exam Marks**, and **Academic Calendar / Events** inside the Student Portal. For staff, transport, leave, billing, or other school inquiries, please contact your school administration office.';

let cachedClient: GoogleGenAI | null = null;
let cachedKey = '';

function getClient(apiKey: string): GoogleGenAI | null {
  const trimmed = apiKey.trim();
  if (!trimmed) return null;
  if (!cachedClient || cachedKey !== trimmed) {
    cachedClient = new GoogleGenAI({
      apiKey: trimmed,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
    cachedKey = trimmed;
  }
  return cachedClient;
}

function normalizeQuery(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

function matchesAny(text: string, patterns: RegExp[]): boolean {
  return patterns.some((re) => re.test(text));
}

export function isFinancialQueryServer(q: string): boolean {
  const hasMoneyTerm = matchesAny(q, [
    /\bsalar(?:y|ies)\b/,
    /\bpayroll\b/,
    /\bpayslips?\b/,
    /\btankhw(?:a|ah)\b/,
    /\bwages?\b/,
    /\bcompensation\b/,
    /\bpay\s*(?:slip|slips|roll|scale|check|cheque|ment|ments|able|out)\b/,
    /\b(?:monthly|staff|teacher|driver|van|his|her|their|total|pending|net|base)\s+pay\b/,
    /\bkitn[aei]\s+pay\b/,
    /\bfees?\b/,
    /\bfee\s*slips?\b/,
    /\btuition\b/,
    /\bvouchers?\b/,
    /\bchallans?\b/,
    /\bdues\b/,
    /\bbaqaya\b/,
    /\bqist\b/,
    /\bcollection(?:s)?\b/,
    /\bcollected\b/,
    /\brevenue\b/,
    /\bincome\b/,
    /\bwasooli\b/,
    /\bkamai\b/,
    /\bpais(?:a|e|ay)\b/,
    /\brupees?\b/,
    /\brupay\b/,
    /\bpkr\b/,
    /\bbudget\b/,
    /\bprofit\b/,
    /\bearning(?:s)?\b/,
    /\bbonuses?\b|\bbonus\b/,
    /\bdeductions?\b/,
    /\bfinancial(?:s)?\b/,
    /\bfinance\b/,
    /\bexpenses?\b/,
    /\bdaily\s*expenses?\b/,
    /\bkharch(?:a|e|ay|oon)?\b/,
    /\bpetty\s*cash\b/,
    /\bcash\s*in\s*hand\b/,
    /\bhard\s*cash\b/,
    /\baccount\s*balance\b/,
    /\bbalance\s*due\b/,
    /\bunpaid\b(?!\s+leaves?\b)/,
  ]);
  if (hasMoneyTerm) return true;
  return /\bhow\s+much\b.*\b(?:earn|earning|paid|cost|charge|owe|owing|spend|spent)\b/.test(q);
}

export function isStudentParentFinancialQueryServer(q: string): boolean {
  if (isFinancialQueryServer(q)) return true;
  return matchesAny(q, [
    /\bpayment\b/,
    /\bpayments\b/,
    /\bbalance\b/,
    /\bpaid\b/,
    /\bunpaid\b/,
    /\boverdue\b/,
    /\bamount\b/,
    /\binstallment\b/,
    /\bdiscount\b/,
    /\bscholars?hip\b/,
    /\bfine\b/,
    /\breceipt\b/,
    /\binvoice\b/,
    /\bbill\b/,
    /\bkitni\s*fee\b/,
    /\bfee\s*status\b/,
    /\baccount\b/,
    /\bhisab\b/,
  ]);
}

export function isStudentParentBlockedTopicServer(q: string): boolean {
  return matchesAny(q, [
    /\bstaff\b/,
    /\bemployee\b/,
    /\bhr\b/,
    /\bteacher\s*(?:salary|salaries|attendance|phone|contact|list)\b/,
    /\bdrivers?\b/,
    /\btransport\b/,
    /\bvans?\b/,
    /\bgaari\b/,
    /\bbus(?:es)?\b/,
    /\broute\b/,
    /\bleaves?\b/,
    /\bchutti\s*(?:apply|request)\b/,
    /\bbilling\b/,
    /\bsubscription\b/,
    /\bplan\b/,
    /\bbranch(?:es)?\b/,
    /\ball\s*students\b/,
    /\bother\s*students?\b/,
    /\bclassmates?\b/,
    /\bpeers?\b/,
    /\bfriends?\b/,
    /\btoppers?\b/,
    /\brank(?:ing|s)?\b/,
    /\bhighest\s*marks\b/,
    /\bclass\s*average\b/,
    /\bcompare\b/,
    /\btotal\s*students\b/,
    /\bhow\s*many\s*students\b/,
    /\bschool\s*total\b/,
    /\bprincipal\s*(?:number|phone|email|salary)\b/,
    /\bassociate\s*admin\b/,
  ]);
}

function sanitizeOutputText(text: string): string {
  return text
    .replace(/\bEDUCORE\b/gi, 'Identity')
    .replace(/\$(\s?\d[\d,]*(?:\.\d+)?)/g, 'PKR $1')
    .trim();
}

function sanitizeStudentContext(raw: unknown): Record<string, unknown> {
  const src = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    schoolName: typeof src.schoolName === 'string' ? src.schoolName : 'Active Campus',
    studentProfile: src.studentProfile ?? null,
    myAttendance: src.myAttendance ?? null,
    myHomework: src.myHomework ?? null,
    myPublishedMarks: src.myPublishedMarks ?? null,
    upcomingCalendarEvents: src.upcomingCalendarEvents ?? null,
  };
}

function extractFirstName(fullName: string): string {
  const cleaned = fullName.trim();
  if (!cleaned) return '';
  // Preserve title like "Dr. Ayesha" if present
  const parts = cleaned.split(/\s+/);
  if (/^(dr|mr|mrs|ms|miss|prof|sir|madam)\.?$/i.test(parts[0]) && parts[1]) {
    return `${parts[0]} ${parts[1]}`;
  }
  return parts[0];
}

function buildSystemInstruction(params: {
  role: AllowedRole;
  displayRoleLabel: string;
  schoolName: string;
  userName: string;
  canViewFinancials: boolean;
  allowedModules: string[];
}): string {
  const { role, displayRoleLabel, schoolName, userName, canViewFinancials, allowedModules } =
    params;
  const friendlyName = extractFirstName(userName);

  const baseRules = [
    'You are the Identity AI Assistant — a warm, friendly, human-like, intelligent campus assistant built into the Identity School Management platform in Pakistan.',
    friendlyName
      ? `You are chatting with ${friendlyName} (full name: ${userName}, role: ${displayRoleLabel}) at ${schoolName}.`
      : `You are chatting with a ${displayRoleLabel} at ${schoolName}.`,
    'LANGUAGE MIRRORING (STRICT — FOLLOW EXACTLY):',
    '- If the user writes in Roman Urdu (e.g., "mujh sy baat kr skty ho?", "aaj kitne students present hain?", "cash in hand kitna bacha hai?", "kya haal hai?", "salam"), reply naturally, warmly, and fluently in Roman Urdu! Keep numbers, dates, proper nouns, and PKR currency clear.',
    '- If the user writes ONLY in English (e.g., "Hey", "Hello", "Hi", "How are you?", "Can you talk to me?"), reply 100% in warm, natural English — do NOT include Roman Urdu words or "Walaikum Assalam" unless the user actually greeted with Salam/AOA.',
    '- Only say "Walaikum Assalam" when the user writes "salam", "assalam o alaikum", or "aoa".',
    '- If the user mixes English and Roman Urdu, match their natural conversational blend.',
    'NATURAL CONVERSATION & GREETING RULES (VERY IMPORTANT):',
    '- If the user sends a greeting, small talk, or casual question (e.g., "Hey", "Hello", "Hi", "Salam", "Assalam o Alaikum", "AOA", "How are you?", "Kya haal hai?", "Kaise ho?", "mujh sy baat kr skty ho?", "can you talk to me?", "who are you?", "thanks", "shukriya"), DO NOT dump an Executive Summary, KPI list, or unsolicited statistics!',
    '- Respond warmly, naturally, and concisely in their language — address them by their friendly name when known, confirm you can chat and help, and optionally mention 2–3 brief examples of things they can ask.',
    '- Only give a full Campus Overview / Executive Summary when the user explicitly asks for an overview, summary, report, or today’s status.',
    'DATA & FORMATTING RULES:',
    '- Always format currency strictly in PKR (e.g., PKR 25,000). Never use dollar signs ("$").',
    '- Format any times in Asia/Karachi PKT 12-hour format with AM/PM.',
    '- Never mention the word "EDUCORE" or internal system/API key names.',
    '- Keep answers concise, readable, and well-structured using **bold** emphasis and short bullet points only when listing data.',
    '- Rely strictly on SCOPED_CAMPUS_DATA for facts and numbers. Never invent, estimate, or hallucinate records, fees, salaries, or dates.',
  ];

  if (role === 'STUDENT_PARENT') {
    return [
      ...baseRules,
      'STRICT STUDENT PORTAL SECURITY POLICY (ABSOLUTE — NO EXCEPTIONS):',
      '1. You may ONLY discuss this single logged-in student’s 4 allowed academic sections: myAttendance, myHomework, myPublishedMarks, and upcomingCalendarEvents.',
      '2. If greeted in Roman Urdu or English, respond warmly as their Academic Study Guide and mention ONLY those 4 academic areas (attendance, homework, published exam marks, school events).',
      `3. If asked about fees, fee status, challans, vouchers, dues, baqaya, payments, discounts, expenses, kharcha, petty cash, cash in hand, payroll, salary, tankhwah, PKR amounts, or ANY financial topic, reply EXACTLY with: "${STUDENT_FEE_BLOCK_MESSAGE}"`,
      `4. If asked about staff, teachers, HR, drivers, transport, routes, leaves, billing, subscriptions, branches, or any OTHER student/classmate/rank/class average, reply EXACTLY with: "${STUDENT_NON_ACADEMIC_BLOCK_MESSAGE}"`,
    ].join('\n');
  }

  if (role === 'TEACHER') {
    return [
      ...baseRules,
      'STRICT TEACHER POLICY: Scope all data answers strictly to the teacher’s assigned classes/sections (attendance, homework, lesson plans, exam marks, calendar, and classroom drafts like 5 homework questions, lesson plan outlines, or polite parent-teacher remarks).',
      'Never disclose or speculate about salaries, payroll, fee slips, student dues, daily expenses, petty cash, or subscription billing.',
    ].join('\n');
  }

  if (role === 'SCHOOL_ASSOCIATE_ADMIN') {
    const moduleList = allowedModules.length > 0 ? allowedModules.join(', ') : 'none';
    return [
      ...baseRules,
      `STRICT MODULE POLICY: You may ONLY discuss these authorized modules: ${moduleList}.`,
      canViewFinancials
        ? 'Only discuss financial figures explicitly present in SCOPED_CAMPUS_DATA.'
        : 'Do NOT disclose or speculate about any financial, fee, payroll, salary, or daily expense figures.',
      'If asked about an unauthorized module, politely explain that access is restricted by the Principal.',
    ].join('\n');
  }

  return [
    ...baseRules,
    'EXECUTIVE ADVISOR SCOPE: Answer operational and financial questions accurately from SCOPED_CAMPUS_DATA (Students, HR/Staff, Classes & Sections, Attendance, Leaves, Transport, Academics, Fee Vouchers, Payroll, and Daily Expenses / Cash-in-Hand).',
    'When drafting parent notices, WhatsApp messages, PTM circulars, meeting agendas, or letters, make them polite, ready-to-copy, and realistic for Pakistani schools.',
  ].join('\n');
}

interface HistoryTurnInput {
  role?: unknown;
  text?: unknown;
}

function buildGeminiContents(
  historyRaw: unknown,
  currentQuery: string,
  scopedContext: Record<string, unknown>
): Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> {
  const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];

  if (Array.isArray(historyRaw)) {
    for (const item of historyRaw.slice(-10) as HistoryTurnInput[]) {
      if (!item || typeof item !== 'object') continue;
      const role = item.role === 'assistant' ? 'model' : item.role === 'user' ? 'user' : null;
      const text = typeof item.text === 'string' ? item.text.trim() : '';
      if (!role || !text) continue;
      contents.push({
        role,
        parts: [{ text: text.slice(0, 1200) }],
      });
    }
  }

  const finalTurnText = [
    'SCOPED_CAMPUS_DATA (use ONLY if the user asks for campus data; do NOT dump unrequested summaries on greetings/small talk):',
    JSON.stringify(scopedContext),
    '',
    `USER_MESSAGE: ${currentQuery}`,
  ].join('\n');

  contents.push({
    role: 'user',
    parts: [{ text: finalTurnText }],
  });

  return contents;
}

function sendJson(res: ServerResponse, statusCode: number, payload: Record<string, unknown>): void {
  const body = JSON.stringify(payload);
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(body);
}

function readJsonBody(req: IncomingMessage, maxBytes = 512 * 1024): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;

    req.on('data', (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      total += buf.length;
      if (total > maxBytes) {
        reject(new Error('payload_too_large'));
        req.destroy();
        return;
      }
      chunks.push(buf);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8').trim();
        if (!raw) {
          resolve({});
          return;
        }
        const parsed = JSON.parse(raw);
        resolve(parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {});
      } catch {
        reject(new Error('invalid_json'));
      }
    });

    req.on('error', () => reject(new Error('stream_error')));
  });
}

export function handleAiStatusRequest(_req: IncomingMessage, res: ServerResponse, apiKey: string): void {
  sendJson(res, 200, {
    configured: Boolean(apiKey.trim()),
    model: GEMINI_MODEL,
  });
}

export async function handleAiAssistantRequest(
  req: IncomingMessage,
  res: ServerResponse,
  apiKey: string,
  preParsedBody?: Record<string, unknown>
): Promise<void> {
  let body: Record<string, unknown>;
  if (preParsedBody && typeof preParsedBody === 'object') {
    body = preParsedBody;
  } else {
    try {
      body = await readJsonBody(req);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'invalid_json';
      sendJson(res, msg === 'payload_too_large' ? 413 : 400, { ok: false, reason: msg });
      return;
    }
  }

  const rawQuery = typeof body.query === 'string' ? body.query.trim() : '';
  const rawRole = typeof body.role === 'string' ? body.role.trim() : '';
  const displayRoleLabel =
    typeof body.displayRoleLabel === 'string' && body.displayRoleLabel.trim()
      ? body.displayRoleLabel.trim()
      : rawRole;
  const schoolName =
    typeof body.schoolName === 'string' && body.schoolName.trim()
      ? body.schoolName.trim()
      : 'Active Campus';
  const userName = typeof body.userName === 'string' ? body.userName.trim() : '';

  if (!rawQuery) {
    sendJson(res, 400, { ok: false, reason: 'invalid_query' });
    return;
  }

  if (!ALLOWED_ROLES.has(rawRole as AllowedRole)) {
    sendJson(res, 403, { ok: false, reason: 'role_forbidden' });
    return;
  }

  const role = rawRole as AllowedRole;
  const q = normalizeQuery(rawQuery);
  const canViewFinancials =
    (role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN') &&
    body.canViewFinancials !== false;

  const allowedModules = Array.isArray(body.allowedModules)
    ? body.allowedModules.filter((m): m is string => typeof m === 'string')
    : [];

  // Defense-in-depth server-side pre-LLM blocks
  if (role === 'STUDENT_PARENT') {
    if (isStudentParentFinancialQueryServer(q)) {
      sendJson(res, 200, {
        ok: true,
        reply: STUDENT_FEE_BLOCK_MESSAGE,
        replyText: STUDENT_FEE_BLOCK_MESSAGE,
        source: 'policy-block',
        blocked: true,
      });
      return;
    }
    if (isStudentParentBlockedTopicServer(q)) {
      sendJson(res, 200, {
        ok: true,
        reply: STUDENT_NON_ACADEMIC_BLOCK_MESSAGE,
        replyText: STUDENT_NON_ACADEMIC_BLOCK_MESSAGE,
        source: 'policy-block',
        blocked: true,
      });
      return;
    }
  } else if (!canViewFinancials && isFinancialQueryServer(q)) {
    const msg =
      role === 'TEACHER'
        ? 'Financial, salary, payroll, and student fee details are restricted to the Principal (SCHOOL_ADMIN) and Super Admin. As a classroom co-pilot, I can help with your assigned classes’ attendance, homework, lesson plans, marks status, or parent remarks.'
        : 'Financial, salary, payroll, and fee details are restricted to the Principal (SCHOOL_ADMIN) and Super Admin. I cannot access or disclose any salary, payslip, fee revenue, or pending dues figures.';
    sendJson(res, 200, {
      ok: true,
      reply: msg,
      replyText: msg,
      source: 'policy-block',
      blocked: true,
    });
    return;
  }

  const client = getClient(apiKey);
  if (!client) {
    sendJson(res, 503, { ok: false, reason: 'missing_key' });
    return;
  }

  const scopedContext =
    role === 'STUDENT_PARENT'
      ? sanitizeStudentContext(body.scopedContext)
      : body.scopedContext && typeof body.scopedContext === 'object'
      ? (body.scopedContext as Record<string, unknown>)
      : {};

  const systemInstruction = buildSystemInstruction({
    role,
    displayRoleLabel,
    schoolName,
    userName,
    canViewFinancials,
    allowedModules,
  });

  const contents = buildGeminiContents(body.history, rawQuery, scopedContext);

  let lastStatus = 0;
  for (const candidateModel of GEMINI_FALLBACK_MODELS) {
    try {
      const response = await client.models.generateContent({
        model: candidateModel,
        contents,
        config: {
          systemInstruction,
          temperature: 0.45,
          maxOutputTokens: 650,
        },
      });

      const rawText = typeof response?.text === 'string' ? response.text.trim() : '';
      if (!rawText) {
        continue;
      }

      const clean = sanitizeOutputText(rawText);
      sendJson(res, 200, {
        ok: true,
        reply: clean,
        replyText: clean,
        source: 'gemini',
        model: candidateModel,
      });
      return;
    } catch (err: unknown) {
      const status =
        err && typeof err === 'object' && 'status' in err
          ? Number((err as { status?: unknown }).status)
          : 0;
      lastStatus = status;
      if (status === 401 || status === 403) {
        break;
      }
      // Continue trying fallback model on 404 (model unavailable for key) or 503 (temporary spike)
    }
  }

  const reason =
    lastStatus === 429
      ? 'rate_limited'
      : lastStatus === 401 || lastStatus === 403
      ? 'invalid_key'
      : 'upstream_error';
  sendJson(res, 502, { ok: false, reason });
}
