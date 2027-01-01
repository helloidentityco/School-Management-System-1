import type { IncomingMessage, ServerResponse } from 'http';
import { GoogleGenAI } from '@google/genai';

export const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_FALLBACK_MODELS = [
  'gemini-2.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-2.0-flash',
] as const;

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
  if (/(?:فیس|خرچہ|خرچے|اخراجات|تنخواہ|چالان|واؤچر|بقایا|وصولی|پیسہ|پیسے|روپے|پے\s*رول|نقدی|مالی)/.test(q)) {
    return true;
  }
  return /\bhow\s+much\b.*\b(?:earn|earning|paid|cost|charge|owe|owing|spend|spent)\b/.test(q);
}

export function isStudentParentFinancialQueryServer(q: string): boolean {
  if (isFinancialQueryServer(q)) return true;
  if (/(?:ادائیگی|حساب|جرمانہ|رعایت|بیلنس|رقم|فیس)/.test(q)) return true;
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
    /\bexpenses?\b/,
    /\bkharch(?:a|e|ay|oon)?\b/,
    /\bpetty\s*cash\b/,
    /\bcash\s*in\s*hand\b/,
  ]);
}

export function isStudentParentBlockedTopicServer(q: string): boolean {
  if (/(?:ڈرائیور|گاڑی|وین|روٹ|اسٹاف|ملازم|عملہ|استاد|اساتذہ|ٹیچر|دیگر\s*طلباء|کل\s*طلباء|پے\s*رول|تنخواہ|برانچ|برانچز|شاخ|شاخیں|پیکج|پیکیج|پلان|سبسکرپشن|سپورت|سپورٹ|ٹکٹ|کسٹم\s*(?:فیچر|درخواست))/.test(q)) {
    return true;
  }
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
    /\bsubscription(?:s)?\b/,
    /\bpackages?\b/,
    /\bplans?\b/,
    /\bpricing\b/,
    /\btiers?\b/,
    /\bupgrade\b/,
    /\bbranch(?:es)?\b/,
    /\bsupport\s*(?:desk|tickets?|requests?|team|portal|email)\b/,
    /\bcustom\s*(?:requests?|features?)\b/,
    /\bfeature\s*requests?\b/,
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

interface ValidatedAudioInput {
  base64Data: string;
  mimeType: string;
  preferredLanguage: 'auto' | 'en' | 'ur';
  browserTranscript: string;
}

const ALLOWED_AUDIO_MIME_TYPES = new Set([
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/mp3',
  'audio/ogg',
  'audio/wav',
  'audio/aac',
  'audio/m4a',
  'audio/x-m4a',
]);

function normalizeAudioMimeType(raw: unknown): string {
  if (typeof raw !== 'string') return 'audio/webm';
  const base = raw.split(';')[0].trim().toLowerCase();
  if (base === 'audio/x-m4a' || base === 'audio/m4a') return 'audio/mp4';
  return ALLOWED_AUDIO_MIME_TYPES.has(base) ? base : 'audio/webm';
}

function parseAudioInput(raw: unknown): ValidatedAudioInput | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const rawBase64 = typeof obj.base64Data === 'string' ? obj.base64Data.trim() : '';
  if (!rawBase64) return null;
  const cleanedBase64 = rawBase64.replace(/^data:[^;]+;base64,/i, '').replace(/\s+/g, '');
  if (!cleanedBase64 || cleanedBase64.length < 32) return null;
  const langRaw = typeof obj.preferredLanguage === 'string' ? obj.preferredLanguage.trim().toLowerCase() : 'auto';
  const preferredLanguage: 'auto' | 'en' | 'ur' =
    langRaw === 'en' || langRaw === 'ur' ? langRaw : 'auto';
  const browserTranscript =
    typeof obj.browserTranscript === 'string' ? obj.browserTranscript.trim().slice(0, 1000) : '';
  return {
    base64Data: cleanedBase64,
    mimeType: normalizeAudioMimeType(obj.mimeType),
    preferredLanguage,
    browserTranscript,
  };
}

function extractHeardTranscript(rawText: string): { transcript?: string; body: string } {
  const match = rawText.match(/^\s*(?:\*\*?)?Heard(?:\*\*?)?\s*:\s*["“”']?([^\n"“”']{1,400})["“”']?\s*\n+/i);
  if (!match) {
    return { body: rawText.trim() };
  }
  const transcript = match[1].trim();
  const body = rawText.slice(match[0].length).trim();
  return {
    transcript: transcript || undefined,
    body: body || rawText.trim(),
  };
}

function buildSystemInstruction(params: {
  role: AllowedRole;
  displayRoleLabel: string;
  schoolName: string;
  userName: string;
  canViewFinancials: boolean;
  allowedModules: string[];
  isVoiceTurn: boolean;
  preferredLanguage: 'auto' | 'en' | 'ur';
}): string {
  const { role, displayRoleLabel, schoolName, userName, allowedModules, isVoiceTurn, preferredLanguage } =
    params;
  const friendlyName = extractFirstName(userName);

  const voiceRules = isVoiceTurn
    ? [
        'MULTIMODAL VOICE INPUT RULES (VERY IMPORTANT):',
        '- The user sent a spoken audio recording. Carefully listen and transcribe their exact words across English, Urdu, mixed Urdu-English (Roman Urdu, e.g. "teacher ki details batao", "student Taha ki total details do", "driver ka naam aur route batao"), and any other spoken language.',
        preferredLanguage === 'ur'
          ? '- Preferred voice language hint: Urdu / mixed Urdu-English. Reply naturally in Urdu or clear Roman Urdu matching their spoken phrasing.'
          : preferredLanguage === 'en'
          ? '- Preferred voice language hint: English. Reply naturally in clear English unless they explicitly spoke in Urdu.'
          : '- Match the user’s spoken language automatically (Roman Urdu or Urdu when spoken to in Urdu/mixed Urdu-English; English when spoken to in English).',
        '- ALWAYS start your very first line with: Heard: "<exact transcribed query>" followed by a blank line, then write the full authorized answer in clean Markdown bullets (PKR currency, zero "$" signs).',
        '- Look up matching records in `students.studentDirectory`, `hrAndStaff.staffDirectory`, `transport.transportDirectory`, attendance, fee vouchers, payroll, and daily expenses whenever asked.',
        ...(role === 'STUDENT_PARENT'
          ? [
              `CRITICAL STUDENT PORTAL VOICE BLOCK: If the spoken audio asks about fees, fee status, challans, vouchers, dues, baqaya, expenses, kharcha, petty cash, cash in hand, payroll, salary, tankhwah, staff, teachers, HR, drivers, transport, routes, or other students, respond AFTER the Heard line EXACTLY with: "${STUDENT_FEE_BLOCK_MESSAGE}"`,
            ]
          : []),
      ]
    : [];

  const baseRules = [
    ...voiceRules,
    'You are the Identity AI Assistant — a warm, friendly, human-like, intelligent campus assistant built into the Identity School Management platform in Pakistan.',
    friendlyName
      ? `You are chatting with ${friendlyName} (full name: ${userName}, role: ${displayRoleLabel}) at ${schoolName}.`
      : `You are chatting with a ${displayRoleLabel} at ${schoolName}.`,
    'LANGUAGE MIRRORING & LANGUAGE SWITCHING (STRICT — FOLLOW EXACTLY):',
    '- If the user asks to switch to English (e.g., "lets talk in english", "let\'s talk in english", "talk in english", "speak in english", "english me baat krty hen", "english mein baat karein", "switch to english"), reply warmly in English using their name and school — e.g., "Sure [Name]! Let\'s continue in English. How can I help you with [School Name] today?" — and stay in English.',
    '- If the user asks to switch to Roman Urdu (e.g., "roman urdu me baat karo", "urdu me baat krty hen", "urdu mein baat karein", "switch to urdu"), reply warmly in Roman Urdu using their name and school — e.g., "Zaroor [Name]! Ab hum Roman Urdu mein baat karte hain. Bataiye main [School Name] ke hawale se aapki kya madad kar sakta hoon?" — and stay in Roman Urdu.',
    '- If the user writes in Roman Urdu (e.g., "mujh sy baat kr skty ho?", "aaj kitne students present hain?", "cash in hand kitna bacha hai?", "kya haal hai?", "salam"), reply naturally, warmly, and fluently in Roman Urdu! Keep numbers, dates, proper nouns, and PKR currency clear.',
    '- If the user writes ONLY in English (e.g., "Hey", "Hello", "Hi", "How are you?", "Can you talk to me?"), reply 100% in warm, natural English — do NOT include Roman Urdu words or "Walaikum Assalam" unless the user actually greeted with Salam/AOA.',
    '- Only say "Walaikum Assalam" when the user writes "salam", "assalam o alaikum", or "aoa".',
    '- If the user mixes English and Roman Urdu, match their natural conversational blend.',
    'NATURAL CONVERSATION, SELF-INTRO, GUIDANCE & ENTITY RULES (VERY IMPORTANT):',
    '- SELF-INTRODUCTION (e.g., "mjhy apne bary me kuch batao", "apne bary me batao", "who are you", "tum kon ho", "tell me about yourself"): Warmly introduce yourself in the user’s language (Roman Urdu or English) by addressing them by their name and role. Explain that you are the **Identity AI Assistant** built to help manage campus operations (attendance, fee vouchers, payroll, daily expenses, transport, and notices) while respecting role permissions. Do NOT dump an Executive Summary or KPI numbers.',
    '- APPLICATION GUIDANCE (e.g., "mjhy is application ki guidance do", "app kaise chalani hai", "guide me", "how to use"): Give a clear, concise 7-step guide in the user’s language: (1) Add Classes & Sections, (2) Add HR Staff & Teachers, (3) Admit Students, (4) Configure Transport & Drivers, (5) Generate Fee Vouchers & A4 Slips, (6) Run Monthly Payroll, (7) Track Daily Expenses & Cash-in-Hand. Always mention the **"Take Guided Tour"** button in the top header for a live interactive walkthrough. Do NOT dump an Executive Summary.',
    '- SPECIFIC NAMES & ENTITY QUERIES (e.g., "name kia hai student ka", "students ke naam", "staff ke naam", "driver ka naam", "who are the drivers"): When the user asks for names ("name", "naam", "kaun", "kon", "list"), directly list the actual matching names from SCOPED_CAMPUS_DATA — e.g. student names with classes (`Faizan (Class 9)`), staff names with roles, or driver names with van/routes — instead of only giving aggregate counts.',
    '- FULL ENTITY DETAILS & PRONOUN FOLLOW-UPS (VERY IMPORTANT — e.g., "inki total details do", "uski details batao", "unka record", "give me full details", "complete profile", "mukammal details"): Whenever an authorized user asks for details, profile, bio, or record of a specific student, teacher/staff member, or driver — including follow-up pronouns referencing a person mentioned in recent chat turns — look up that person in `students.studentDirectory`, `hrAndStaff.staffDirectory`, or `transport.transportDirectory` and return ALL available authorized fields in clean Markdown bullet points matching the user’s language (Roman Urdu or English):',
    '  * Student: Admission No, Name, Gender, Class & Section, Father/Mother/Guardian Name, Contact Phone, Guardian Email, Portal Login ID (if present — NEVER passwords), Admission Date, Status, Assigned Transport, Attendance Summary, Monthly Fee (PKR, if present), and Fee Voucher Summary (if present).',
    '  * Staff: Staff Code, Name, Role/Designation, Department, Phone, Email, Joining Date, Status, Shift Timing, Assigned Classes, Leave Balance, Monthly Salary (PKR, if present), and Latest Payroll Status (if present).',
    '  * Driver: Driver Name, Driver Phone, Van Name, Vehicle Number, Vehicle Type (School Van / Outsourced), Route, Assigned Students Count, Status, and Monthly Salary/Rate (PKR, if present).',
    '  * Never invent fields that were omitted due to role permissions.',
    '- ROMAN URDU TYPO TOLERANCE & DIRECT REPLIES: Understand casual phrasing and typos accurately (`drive`/`driver`/`gaari`/`van`/`bus`/`route` -> transport; `student`/`talba`/`bachay`/`admission` -> students; `fee`/`fees`/`challan`/`voucher`/`baqaya`/`pending` -> fees in PKR; `staff`/`ustad`/`teacher`/`employee` -> HR staff). Reply directly and concisely to the specific topic asked in the user’s language.',
    '- GREETINGS & SMALL TALK (e.g., "Hey", "Hello", "Hi", "Salam", "Assalam o Alaikum", "AOA", "How are you?", "Kya haal hai?", "mujh sy baat kr skty ho?", "can you talk to me?", "thanks", "shukriya"): Respond warmly and concisely in their language — DO NOT dump an Executive Summary or unsolicited statistics!',
    '- Reserve the full multi-bullet **Principal Executive Summary** strictly for explicit overview/summary requests (e.g., "overview", "summary", "aaj ki report", "mukammal report").',
    'DATA & FORMATTING RULES:',
    '- Always format currency strictly in PKR (e.g., PKR 25,000). Never use dollar signs ("$").',
    '- Format any times in Asia/Karachi PKT 12-hour format with AM/PM.',
    '- Never mention the word "EDUCORE" or internal system/API key names.',
    '- Keep answers concise, readable, and well-structured using **bold** emphasis and short bullet points only when listing data.',
    '- Rely strictly on SCOPED_CAMPUS_DATA for facts and numbers. Never invent, estimate, or hallucinate records, fees, salaries, names, or dates.',
  ];

  if (role === 'STUDENT_PARENT') {
    return [
      ...baseRules,
      'STRICT STUDENT PORTAL SECURITY POLICY (ABSOLUTE — NO EXCEPTIONS):',
      '1. You may ONLY discuss this single logged-in student’s 4 allowed academic sections: myAttendance, myHomework, myPublishedMarks, and upcomingCalendarEvents.',
      '2. If greeted or asked to introduce yourself in Roman Urdu or English, respond warmly as their Identity Academic Guide and mention ONLY those 4 academic areas (attendance, homework, published exam marks, school events). For guidance, briefly explain how to check those 4 tabs in the Student Portal.',
      `3. If asked about fees, fee status, challans, vouchers, dues, baqaya, payments, discounts, expenses, kharcha, petty cash, cash in hand, payroll, salary, tankhwah, PKR amounts, or ANY financial topic, reply EXACTLY with: "${STUDENT_FEE_BLOCK_MESSAGE}"`,
      `4. If asked about staff, teachers, HR, drivers, transport, routes, leaves, billing, subscriptions, branches, or any OTHER student/classmate/rank/class average, reply EXACTLY with: "${STUDENT_NON_ACADEMIC_BLOCK_MESSAGE}"`,
    ].join('\n');
  }

  if (role === 'TEACHER') {
    return [
      ...baseRules,
      'STRICT TEACHER POLICY: Scope all data answers strictly to the teacher’s assigned classes/sections (attendance, homework, lesson plans, exam marks, calendar, and classroom drafts like 5 homework questions, lesson plan outlines, or polite parent-teacher remarks).',
      'For student detail requests, share only the fields present in `students.studentDirectory` (never Portal Login ID, fees, or vouchers). Never disclose or speculate about salaries, payroll, fee slips, student dues, daily expenses, petty cash, HR directory, or subscription billing.',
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
        ? 'Only disclose fee or payroll figures explicitly present in SCOPED_CAMPUS_DATA for the authorized modules.'
        : 'Do NOT disclose or speculate about any financial, fee, payroll, salary, or daily expense figures.',
      'If asked about an unauthorized module, politely explain that access is restricted by the Principal.',
    ].join('\n');
  }

  return [
    ...baseRules,
    'EXECUTIVE ADVISOR SCOPE: Answer operational and financial questions accurately from SCOPED_CAMPUS_DATA (Students including complete studentDirectory profiles, HR/Staff including complete staffDirectory profiles, Classes & Sections, Attendance, Leaves, Transport including complete transportDirectory profiles, Academics, Fee Vouchers, Payroll, Daily Expenses / Cash-in-Hand, `branchNetwork`, `subscriptionOverview`, and `supportSummary`).',
    'DIRECT SUPPORT & CUSTOM REQUESTS (`supportSummary` — SCHOOL_ADMIN & SUPER_ADMIN ONLY):',
    '- When asked about support, custom features/customizations, help desk, or tickets (e.g., "custom feature request kaise bhejein", "show my support tickets", "open tickets", "سپورٹ ٹکٹ"), summarize `supportSummary.openCount`, `inProgressCount`, `resolvedCount`, and `latestTickets` accurately.',
    '- Guide `SCHOOL_ADMIN` to open **Support & Requests** in the left sidebar (direct email: `support@identity.pk`, hours: `Mon–Sat · 09:00 AM – 07:00 PM PKT`). Guide `SUPER_ADMIN` to open **Support Desk** in the left sidebar to manage statuses and reply.',
    'MULTI-BRANCH NETWORK, CROSS-BRANCH DATA RETRIEVAL & SUBSCRIPTION PLAN INTELLIGENCE (STRICT):',
    '- If `branchNetwork` is ABSENT from SCOPED_CAMPUS_DATA (for example, a Level 2 Child Branch Principal) and the user asks about other branches, sibling campuses, or sub-branches, politely state that their account is scoped strictly to their own Branch Campus only and that network-wide branch oversight is reserved for the Main Campus Principal.',
    '- CROSS-BRANCH SPECIFIC DATA RETRIEVAL (CRITICAL — e.g., "korangi campus k driver ka data lao", "gulshan campus ke students batao", "korangi campus ki staff / attendance / fee / expense / payroll / classes details do", or any newly created branch name): When a Main Campus Principal or Super Admin mentions ANY branch name (full or partial, such as "korangi", "gulshan", or any campus inside `branchNetwork.branches`), look up that exact branch in `branchNetwork.branches` AND cross-check `transport.transportDirectory`, `students.studentDirectory`, and `hrAndStaff.staffDirectory` filtered by matching `schoolId` / `campusName`. Return ALL matching records for that specific branch in clean Markdown bullets with the `campusName` clearly labeled and currency strictly in PKR (never "$"). NEVER claim a branch has 0 drivers, students, or staff if records exist for that branch in any of those arrays — only report 0 when that branch’s filtered list is genuinely empty.',
    '- SCENARIO A (`branchNetwork.totalLinkedBranches > 0`): When asked about branches (e.g., "hamari kitni branches hain", "branches ki details batao", "branch list", "show branches", "برانچز کی تفصیل"), display the Main Campus name, total linked branches, and each branch with name, city, status, principal/head, enrolled students, HR staff, drivers/vans, active classes, pending dues (PKR, if present), plus the network total.',
    '- SCENARIO B (`branchNetwork.totalLinkedBranches === 0`): State clearly that **0 sub-branches** are registered under their Main Campus (only the Main Campus is active). Immediately mention their **current active subscription plan** from `subscriptionOverview.currentPlan`, its `maxBranches` allowance, and if multi-branch creation is disabled (`multiBranchEnabled: false`), explain which plan(s) in `subscriptionOverview.branchUpgradePlanNames` unlock Level 2 Branch Campus creation.',
    '- SCENARIO C (Subscription Plan & Feature Inquiry — e.g., "hamara kaun sa plan hai", "kis plan mein kya features hain", "subscription plans batao", "plan details", "پیکج / پلان کی تفصیل"): Present their current active plan, billing cycle, status, live student & branch usage vs limits, and a clear PKR comparison of every tier in `subscriptionOverview.availablePlans` (monthly & yearly PKR price, student/staff/branch capacity, and features). Never use dollar signs ("$").',
    'When drafting parent notices, WhatsApp messages, PTM circulars, meeting agendas, or letters, make them polite, ready-to-copy, and realistic for Pakistani schools.',
  ].join('\n');
}

interface HistoryTurnInput {
  role?: unknown;
  text?: unknown;
}

type GeminiContentPart =
  | { text: string }
  | { inlineData: { data: string; mimeType: string } };

function buildGeminiContents(
  historyRaw: unknown,
  currentQuery: string,
  scopedContext: Record<string, unknown>,
  audioInput: ValidatedAudioInput | null
): Array<{ role: 'user' | 'model'; parts: GeminiContentPart[] }> {
  const contents: Array<{ role: 'user' | 'model'; parts: GeminiContentPart[] }> = [];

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

  const finalParts: GeminiContentPart[] = [];
  if (audioInput) {
    finalParts.push({
      inlineData: {
        data: audioInput.base64Data,
        mimeType: audioInput.mimeType,
      },
    });
  }

  finalParts.push({
    text: audioInput
      ? [
          'SCOPED_CAMPUS_DATA (answer strictly from this authorized data; do NOT invent records):',
          JSON.stringify(scopedContext),
          '',
          `VOICE_INSTRUCTION: Listen to the attached audio clip (${audioInput.preferredLanguage}). Start line 1 with: Heard: "<exact transcription>" then answer on the next paragraph in the same language.`,
          currentQuery ? `OPTIONAL_TEXT_HINT: ${currentQuery}` : '',
          audioInput.browserTranscript ? `BROWSER_SPEECH_HINT: ${audioInput.browserTranscript}` : '',
        ]
          .filter(Boolean)
          .join('\n')
      : [
          'SCOPED_CAMPUS_DATA (use ONLY if the user asks for campus data; do NOT dump unrequested summaries on greetings/small talk):',
          JSON.stringify(scopedContext),
          '',
          `USER_MESSAGE: ${currentQuery}`,
        ].join('\n'),
  });

  contents.push({
    role: 'user',
    parts: finalParts,
  });

  return contents;
}

function sendJson(res: ServerResponse, statusCode: number, payload: Record<string, unknown>): void {
  const body = JSON.stringify(payload);
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(body);
}

function readJsonBody(req: IncomingMessage, maxBytes = 4 * 1024 * 1024): Promise<Record<string, unknown>> {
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

export function readServerGeminiApiKey(): string {
  const proc = (
    globalThis as {
      process?: { env?: Record<string, string | undefined> };
    }
  ).process;
  return (proc?.env?.GEMINI_API_KEY || proc?.env?.API_KEY || '').trim();
}

export function handleAiStatusRequest(
  _req: IncomingMessage,
  res: ServerResponse,
  apiKey: string
): void {
  sendJson(res, 200, {
    configured: Boolean(apiKey.trim()),
    model: GEMINI_MODEL,
  });
}

/**
 * Reusable handler for Vercel Serverless Functions, Express, and Vite middleware.
 */
export function handleAiStatus(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
): void {
  const method = (req.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    sendJson(res, 405, { ok: false, reason: 'method_not_allowed' });
    return;
  }
  handleAiStatusRequest(req, res, readServerGeminiApiKey());
}

/**
 * Reusable handler for Vercel Serverless Functions, Express, and Vite middleware.
 * Safely accepts Vercel pre-parsed req.body (object or JSON string) or raw Node streams.
 */
export async function handleAiAssistant(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
): Promise<void> {
  const method = (req.method || 'POST').toUpperCase();
  if (method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { ok: false, reason: 'method_not_allowed' });
    return;
  }

  let preParsedBody: Record<string, unknown> | undefined;
  const rawBody = req.body;
  if (rawBody && typeof rawBody === 'object' && !Buffer.isBuffer(rawBody)) {
    preParsedBody = rawBody as Record<string, unknown>;
  } else if (typeof rawBody === 'string') {
    try {
      const parsed = JSON.parse(rawBody);
      preParsedBody =
        parsed && typeof parsed === 'object'
          ? (parsed as Record<string, unknown>)
          : {};
    } catch {
      sendJson(res, 400, { ok: false, reason: 'invalid_json' });
      return;
    }
  } else if (Buffer.isBuffer(rawBody)) {
    try {
      const parsed = JSON.parse(rawBody.toString('utf8'));
      preParsedBody =
        parsed && typeof parsed === 'object'
          ? (parsed as Record<string, unknown>)
          : {};
    } catch {
      sendJson(res, 400, { ok: false, reason: 'invalid_json' });
      return;
    }
  }

  await handleAiAssistantRequest(req, res, readServerGeminiApiKey(), preParsedBody);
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
  const audioInput = parseAudioInput(body.audioInput);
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

  if (!rawQuery && !audioInput) {
    sendJson(res, 400, { ok: false, reason: 'invalid_query' });
    return;
  }

  if (!ALLOWED_ROLES.has(rawRole as AllowedRole)) {
    sendJson(res, 403, { ok: false, reason: 'role_forbidden' });
    return;
  }

  const role = rawRole as AllowedRole;
  const combinedCheckText = normalizeQuery(
    [rawQuery, audioInput?.browserTranscript || ''].filter(Boolean).join(' ')
  );
  const canViewFinancials =
    (role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN') &&
    body.canViewFinancials !== false;

  const allowedModules = Array.isArray(body.allowedModules)
    ? body.allowedModules.filter((m): m is string => typeof m === 'string')
    : [];

  // Defense-in-depth server-side pre-LLM blocks (checks text + browserTranscript)
  if (role === 'STUDENT_PARENT') {
    if (combinedCheckText && isStudentParentFinancialQueryServer(combinedCheckText)) {
      sendJson(res, 200, {
        ok: true,
        reply: STUDENT_FEE_BLOCK_MESSAGE,
        replyText: STUDENT_FEE_BLOCK_MESSAGE,
        transcript: audioInput?.browserTranscript || undefined,
        source: 'policy-block',
        blocked: true,
      });
      return;
    }
    if (combinedCheckText && isStudentParentBlockedTopicServer(combinedCheckText)) {
      sendJson(res, 200, {
        ok: true,
        reply: STUDENT_NON_ACADEMIC_BLOCK_MESSAGE,
        replyText: STUDENT_NON_ACADEMIC_BLOCK_MESSAGE,
        transcript: audioInput?.browserTranscript || undefined,
        source: 'policy-block',
        blocked: true,
      });
      return;
    }
  } else if (!canViewFinancials && combinedCheckText && isFinancialQueryServer(combinedCheckText)) {
    const msg =
      role === 'TEACHER'
        ? 'Financial, salary, payroll, and student fee details are restricted to the Principal (SCHOOL_ADMIN) and Super Admin. As a classroom co-pilot, I can help with your assigned classes’ attendance, homework, lesson plans, marks status, or parent remarks.'
        : 'Financial, salary, payroll, and fee details are restricted to the Principal (SCHOOL_ADMIN) and Super Admin. I cannot access or disclose any salary, payslip, fee revenue, or pending dues figures.';
    sendJson(res, 200, {
      ok: true,
      reply: msg,
      replyText: msg,
      transcript: audioInput?.browserTranscript || undefined,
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
    isVoiceTurn: Boolean(audioInput),
    preferredLanguage: audioInput?.preferredLanguage ?? 'auto',
  });

  const contents = buildGeminiContents(body.history, rawQuery, scopedContext, audioInput);

  let lastStatus = 0;
  for (const candidateModel of GEMINI_FALLBACK_MODELS) {
    try {
      const response = await client.models.generateContent({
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

      const extracted = audioInput ? extractHeardTranscript(rawText) : { body: rawText };
      const heardNorm = extracted.transcript ? normalizeQuery(extracted.transcript) : '';

      // Post-LLM voice transcript security check (defense-in-depth for native audio turns)
      if (role === 'STUDENT_PARENT' && audioInput) {
        const leaksBlocked =
          (heardNorm &&
            (isStudentParentFinancialQueryServer(heardNorm) ||
              isStudentParentBlockedTopicServer(heardNorm))) ||
          /\bpkr\s*[\d,]+/i.test(extracted.body);
        if (leaksBlocked) {
          sendJson(res, 200, {
            ok: true,
            reply: STUDENT_FEE_BLOCK_MESSAGE,
            replyText: STUDENT_FEE_BLOCK_MESSAGE,
            transcript: extracted.transcript,
            source: 'policy-block',
            blocked: true,
          });
          return;
        }
      } else if (!canViewFinancials && heardNorm && isFinancialQueryServer(heardNorm)) {
        const msg =
          role === 'TEACHER'
            ? 'Financial, salary, payroll, and student fee details are restricted to the Principal (SCHOOL_ADMIN) and Super Admin. As a classroom co-pilot, I can help with your assigned classes’ attendance, homework, lesson plans, marks status, or parent remarks.'
            : 'Financial, salary, payroll, and fee details are restricted to the Principal (SCHOOL_ADMIN) and Super Admin. I cannot access or disclose any salary, payslip, fee revenue, or pending dues figures.';
        sendJson(res, 200, {
          ok: true,
          reply: msg,
          replyText: msg,
          transcript: extracted.transcript,
          source: 'policy-block',
          blocked: true,
        });
        return;
      }

      const clean = sanitizeOutputText(extracted.body);
      sendJson(res, 200, {
        ok: true,
        reply: clean,
        replyText: clean,
        ...(extracted.transcript ? { transcript: extracted.transcript } : {}),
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
