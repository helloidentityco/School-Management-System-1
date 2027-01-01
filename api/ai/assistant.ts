import type { IncomingMessage, ServerResponse } from 'http';
import { GoogleGenAI } from '@google/genai';

const GEMINI_FALLBACK_MODELS = [
  'gemini-2.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-2.0-flash',
] as const;

type AllowedRole =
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

const STUDENT_FEE_BLOCK_MESSAGE =
  'Fee status and financial records are not available in the Student Portal AI Assistant. Please contact your school administration office for fee inquiries.';

const STUDENT_NON_ACADEMIC_BLOCK_MESSAGE =
  'I can only assist with your own **Attendance**, **Homework**, **Published Exam Marks**, and **Academic Calendar / Events** inside the Student Portal. For staff, transport, leave, billing, or other school inquiries, please contact your school administration office.';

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

function concatUint8Arrays(chunks: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const c of chunks) total += c.byteLength;
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.byteLength;
  }
  return merged;
}

function readJsonStream(
  req: IncomingMessage,
  maxBytes = 512 * 1024
): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const chunks: Uint8Array[] = [];
    let total = 0;
    const decoder = new TextDecoder('utf-8');

    req.on('data', (chunk: unknown) => {
      let bytes: Uint8Array;
      if (chunk instanceof Uint8Array) {
        bytes = chunk;
      } else if (typeof chunk === 'string') {
        bytes = new TextEncoder().encode(chunk);
      } else {
        return;
      }
      total += bytes.byteLength;
      if (total > maxBytes) {
        reject(new Error('payload_too_large'));
        req.destroy();
        return;
      }
      chunks.push(bytes);
    });

    req.on('end', () => {
      try {
        const raw = decoder.decode(concatUint8Arrays(chunks)).trim();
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

async function parseRequestBody(
  req: IncomingMessage & { body?: unknown }
): Promise<Record<string, unknown>> {
  const rawBody = req.body;
  if (rawBody !== undefined && rawBody !== null) {
    if (typeof rawBody === 'string') {
      const trimmed = rawBody.trim();
      if (!trimmed) return {};
      const parsed = JSON.parse(trimmed);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    }
    if (rawBody instanceof Uint8Array) {
      const text = new TextDecoder('utf-8').decode(rawBody).trim();
      if (!text) return {};
      const parsed = JSON.parse(text);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    }
    if (typeof rawBody === 'object') {
      return rawBody as Record<string, unknown>;
    }
  }
  return readJsonStream(req);
}

function normalizeQuery(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

function matchesAny(text: string, patterns: RegExp[]): boolean {
  return patterns.some((re) => re.test(text));
}

function isFinancialQuery(q: string): boolean {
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

function isStudentParentFinancialQuery(q: string): boolean {
  if (isFinancialQuery(q)) return true;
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

function isStudentParentBlockedTopic(q: string): boolean {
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
  allowedModules: string[];
}): string {
  const { role, displayRoleLabel, schoolName, userName, allowedModules } = params;
  const friendlyName = extractFirstName(userName);

  const baseRules = [
    'You are the Identity AI Assistant — a warm, friendly, human-like, intelligent campus assistant built into the Identity School Management platform in Pakistan.',
    friendlyName
      ? `You are chatting with ${friendlyName} (full name: ${userName}, role: ${displayRoleLabel}) at ${schoolName}.`
      : `You are chatting with a ${displayRoleLabel} at ${schoolName}.`,
    'LANGUAGE MIRRORING & LANGUAGE SWITCHING (STRICT — FOLLOW EXACTLY):',
    '- If the user asks to switch to English (e.g., "lets talk in english", "let\'s talk in english", "talk in english", "speak in english", "english me baat krty hen", "english mein baat karein", "switch to english"), reply warmly in English using their name and school — e.g., "Sure [Name]! Let\'s continue in English. How can I help you with [School Name] today?" — and stay in English.',
    '- If the user asks to switch to Roman Urdu (e.g., "roman urdu me baat karo", "urdu me baat krty hen", "urdu mein baat karein", "switch to urdu"), reply warmly in Roman Urdu using their name and school — e.g., "Zaroor [Name]! Ab hum Roman Urdu mein baat karte hain. Bataiye main [School Name] ke hawale se aapki kya madad kar sakta hoon?" — and stay in Roman Urdu.',
    '- If the user writes in Roman Urdu, reply naturally and fluently in Roman Urdu! Keep numbers, dates, proper nouns, and PKR currency clear.',
    '- If the user writes ONLY in English, reply 100% in warm, natural English — do NOT include Roman Urdu words or "Walaikum Assalam" unless the user greeted with Salam/AOA.',
    '- Only say "Walaikum Assalam" when the user writes "salam", "assalam o alaikum", or "aoa".',
    '- If the user mixes English and Roman Urdu, match their natural conversational blend.',
    'NATURAL CONVERSATION, SELF-INTRO, GUIDANCE & ENTITY RULES (VERY IMPORTANT):',
    '- SELF-INTRODUCTION (e.g., "mjhy apne bary me kuch batao", "apne bary me batao", "who are you", "tum kon ho"): Warmly introduce yourself in the user’s language by their name and role as the **Identity AI Assistant** built to help manage campus operations while respecting role permissions. Do NOT dump an Executive Summary.',
    '- APPLICATION GUIDANCE (e.g., "mjhy is application ki guidance do", "app kaise chalani hai", "guide me", "how to use"): Give a concise 7-step guide: (1) Add Classes & Sections, (2) Add HR Staff & Teachers, (3) Admit Students, (4) Configure Transport & Drivers, (5) Generate Fee Vouchers & A4 Slips, (6) Run Monthly Payroll, (7) Track Daily Expenses & Cash-in-Hand. Mention the **"Take Guided Tour"** button in the top header. Do NOT dump an Executive Summary.',
    '- SPECIFIC NAMES & ENTITY QUERIES (e.g., "name kia hai student ka", "students ke naam", "staff ke naam", "driver ka naam"): Directly list actual matching names from SCOPED_CAMPUS_DATA — e.g. student names with classes (`Faizan (Class 9)`), staff names with roles, or driver names with van/routes.',
    '- FULL ENTITY DETAILS & PRONOUN FOLLOW-UPS (e.g., "inki total details do", "uski details batao", "unka record", "give me full details", "complete profile", "mukammal details"): Look up that person in `students.studentDirectory`, `hrAndStaff.staffDirectory`, or `transport.transportDirectory` (using recent chat turns if a pronoun is used) and return ALL available authorized fields in clean Markdown bullets in the user’s language. Never invent fields omitted due to role permissions and NEVER include passwords.',
    '- ROMAN URDU TYPO TOLERANCE: Understand `drive`/`driver`/`gaari`/`van`/`bus`/`route`, `student`/`talba`/`bachay`, `fee`/`challan`/`voucher`/`baqaya`, `staff`/`ustad`/`teacher`.',
    '- GREETINGS & SMALL TALK: Respond warmly and concisely in their language — DO NOT dump an Executive Summary or unsolicited KPI lists!',
    '- Reserve the full multi-bullet **Principal Executive Summary** strictly for explicit overview/summary requests (e.g., "overview", "summary", "aaj ki report", "mukammal report").',
    'DATA & FORMATTING RULES:',
    '- Always format currency strictly in PKR (e.g., PKR 25,000). Never use dollar signs ("$").',
    '- Format any times in Asia/Karachi PKT 12-hour format with AM/PM.',
    '- Never mention the word "EDUCORE" or internal system/API key names.',
    '- Keep answers concise, readable, and well-structured using **bold** emphasis and short bullet points when listing data.',
    '- Rely strictly on SCOPED_CAMPUS_DATA for facts and numbers. Never invent, estimate, or hallucinate records.',
  ];

  if (role === 'STUDENT_PARENT') {
    return [
      ...baseRules,
      'STRICT STUDENT PORTAL SECURITY POLICY (ABSOLUTE — NO EXCEPTIONS):',
      '1. You may ONLY discuss this single logged-in student’s 4 allowed academic sections: myAttendance, myHomework, myPublishedMarks, and upcomingCalendarEvents.',
      '2. If greeted or asked to introduce yourself, respond warmly as their Identity Academic Guide and mention ONLY those 4 academic areas.',
      `3. If asked about fees, fee status, challans, vouchers, dues, baqaya, payments, discounts, expenses, kharcha, petty cash, cash in hand, payroll, salary, tankhwah, PKR amounts, or ANY financial topic, reply EXACTLY with: "${STUDENT_FEE_BLOCK_MESSAGE}"`,
      `4. If asked about staff, teachers, HR, drivers, transport, routes, leaves, billing, subscriptions, branches, or any OTHER student/classmate/rank/class average, reply EXACTLY with: "${STUDENT_NON_ACADEMIC_BLOCK_MESSAGE}"`,
    ].join('\n');
  }

  if (role === 'TEACHER') {
    return [
      ...baseRules,
      'STRICT TEACHER POLICY: Scope all data answers strictly to the teacher’s assigned classes/sections (attendance, homework, lesson plans, exam marks, calendar, and classroom drafts).',
      'For student detail requests, share only fields present in `students.studentDirectory` (never Portal Login ID, fees, or vouchers). Never disclose salaries, payroll, fee slips, dues, expenses, petty cash, HR directory, or subscription billing.',
    ].join('\n');
  }

  if (role === 'SCHOOL_ASSOCIATE_ADMIN') {
    const moduleList = allowedModules.length > 0 ? allowedModules.join(', ') : 'none';
    const hasFeePerm = allowedModules.includes('fees');
    const hasPayrollPerm = allowedModules.includes('payroll');
    return [
      ...baseRules,
      `STRICT MODULE POLICY: You may ONLY discuss these authorized modules: ${moduleList}.`,
      hasFeePerm || hasPayrollPerm
        ? 'Only disclose fee or payroll figures explicitly present in SCOPED_CAMPUS_DATA for authorized modules.'
        : 'Do NOT disclose or speculate about any financial, fee, payroll, salary, or daily expense figures.',
      'If asked about an unauthorized module, politely explain that access is restricted by the Principal.',
    ].join('\n');
  }

  return [
    ...baseRules,
    'EXECUTIVE ADVISOR SCOPE: Answer operational and financial questions accurately from SCOPED_CAMPUS_DATA (Students including complete studentDirectory profiles, HR/Staff including complete staffDirectory profiles, Classes & Sections, Attendance, Leaves, Transport including complete transportDirectory profiles, Academics, Fee Vouchers, Payroll, and Daily Expenses / Cash-in-Hand).',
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

  contents.push({
    role: 'user',
    parts: [
      {
        text: [
          'SCOPED_CAMPUS_DATA (use ONLY when campus data is requested; do NOT dump unrequested summaries on greetings, language switches, self-intro, or app guidance):',
          JSON.stringify(scopedContext),
          '',
          `USER_MESSAGE: ${currentQuery}`,
        ].join('\n'),
      },
    ],
  });

  return contents;
}

function cleanErrorSummary(err: unknown): string {
  const raw = err instanceof Error ? err.message : 'Upstream Gemini request failed';
  // Never echo potential keys or long stack traces
  return raw.replace(/AIza[0-9A-Za-z_-]{10,}/g, '[redacted]').slice(0, 180);
}

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
): Promise<void> {
  const method = (req.method || 'POST').toUpperCase();

  if (method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.statusCode = 204;
    res.end();
    return;
  }

  if (method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    sendJson(res, 405, {
      error: 'Method not allowed',
      code: 'METHOD_NOT_ALLOWED',
    });
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = await parseRequestBody(req);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'invalid_json';
    sendJson(res, msg === 'payload_too_large' ? 413 : 400, {
      error: msg === 'payload_too_large' ? 'Request payload too large' : 'Invalid JSON payload',
      code: msg.toUpperCase(),
    });
    return;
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
    sendJson(res, 400, { error: 'Query text is required', code: 'INVALID_QUERY' });
    return;
  }

  if (!ALLOWED_ROLES.has(rawRole as AllowedRole)) {
    sendJson(res, 403, { error: 'Role is not authorized for AI Assistant', code: 'ROLE_FORBIDDEN' });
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

  // Strict server-side pre-LLM RBAC & policy blocks
  if (role === 'STUDENT_PARENT') {
    if (isStudentParentFinancialQuery(q)) {
      sendJson(res, 200, {
        reply: STUDENT_FEE_BLOCK_MESSAGE,
        source: 'policy-block',
        blocked: true,
      });
      return;
    }
    if (isStudentParentBlockedTopic(q)) {
      sendJson(res, 200, {
        reply: STUDENT_NON_ACADEMIC_BLOCK_MESSAGE,
        source: 'policy-block',
        blocked: true,
      });
      return;
    }
  } else if (!canViewFinancials && isFinancialQuery(q)) {
    const msg =
      role === 'TEACHER'
        ? 'Financial, salary, payroll, and student fee details are restricted to the Principal (SCHOOL_ADMIN) and Super Admin. As a classroom co-pilot, I can help with your assigned classes’ attendance, homework, lesson plans, marks status, or parent remarks.'
        : 'Financial, salary, payroll, and fee details are restricted to the Principal (SCHOOL_ADMIN) and Super Admin. I cannot access or disclose any salary, payslip, fee revenue, or pending dues figures.';
    sendJson(res, 200, {
      reply: msg,
      source: 'policy-block',
      blocked: true,
    });
    return;
  }

  const apiKey = getServerApiKey();
  if (!apiKey) {
    sendJson(res, 503, {
      error: 'GEMINI_API_KEY is not configured in server environment',
      code: 'KEY_MISSING',
    });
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
    allowedModules,
  });

  const contents = buildGeminiContents(body.history, rawQuery, scopedContext);
  const ai = new GoogleGenAI({ apiKey });

  let lastErrorMessage = 'Upstream Gemini request failed';
  for (const candidateModel of GEMINI_FALLBACK_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model: candidateModel,
        contents,
        config: {
          systemInstruction,
          temperature: 0.4,
          maxOutputTokens: 900,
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
        source: 'gemini',
        model: candidateModel,
      });
      return;
    } catch (err: unknown) {
      lastErrorMessage = cleanErrorSummary(err);
      const status =
        err && typeof err === 'object' && 'status' in err
          ? Number((err as { status?: unknown }).status)
          : 0;
      if (status === 401 || status === 403) {
        break;
      }
      // Continue trying next fallback model on 404 / unsupported / transient failure
    }
  }

  sendJson(res, 502, {
    error: lastErrorMessage,
    code: 'GEMINI_UPSTREAM_ERROR',
  });
}
