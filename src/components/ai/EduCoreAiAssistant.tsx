import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Check,
  Copy,
  FileText,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  AiAssistantContextSnapshot,
  getSuggestedPromptsForRole,
} from '../../lib/aiAssistantEngine';
import {
  AiResponseSource,
  AssistantHistoryTurn,
  askIdentityAssistant,
  fetchGeminiStatus,
} from '../../lib/geminiAssistantService';
import {
  SCHOOL_ASSOCIATE_MODULES,
  SchoolAssociateModuleKey,
  UserRole,
  canViewFinancials,
} from '../../lib/types';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  copyableDraft?: string;
  draftTitle?: string;
  suggestedFollowUps?: string[];
  source?: AiResponseSource;
  fallbackReason?: 'missing_key' | 'offline_or_error';
}

function getRoleModeBadgeLabel(role: UserRole): string {
  switch (role) {
    case 'SUPER_ADMIN':
    case 'SCHOOL_ADMIN':
      return 'Full Advisor';
    case 'SCHOOL_ASSOCIATE_ADMIN':
      return 'Operational Helper';
    case 'ASSOCIATE_ADMIN':
      return 'Platform Associate';
    case 'TEACHER':
      return 'Classroom Co-Pilot';
    case 'STUDENT_PARENT':
      return 'Student Academic Guide';
    default:
      return 'Restricted';
  }
}

function getRoleGreetingDescription(
  role: UserRole,
  schoolName: string,
  displayRoleLabel: string
): string {
  if (role === 'SUPER_ADMIN' || role === 'SCHOOL_ADMIN') {
    return `Hi! I'm your Identity AI Assistant for ${schoolName} (${displayRoleLabel}). Ask me for live enrollment, today's attendance, pending leaves, transport vans, PKR payroll or fee dues, or ask me to draft parent notices and letters.`;
  }
  if (role === 'SCHOOL_ASSOCIATE_ADMIN') {
    return `Hi! I'm your Identity AI Assistant for ${schoolName} (${displayRoleLabel}). Ask me about your authorized campus modules, attendance, leaves, transport, or routine office drafts.`;
  }
  if (role === 'STUDENT_PARENT') {
    return `Hi! I'm your Identity AI Assistant for ${schoolName}. Ask me about your Attendance Summary, Pending Homework, Published Exam Marks, or Upcoming School Events. Fee and financial details are handled by the school office.`;
  }
  return `Hi! I'm your Identity AI Assistant for ${schoolName} (${displayRoleLabel}). I'm scoped to your assigned classes for today's attendance, homework, lesson plans, marks status, and classroom drafts.`;
}

function formatMessageTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

/**
 * Safely renders lightweight **bold** emphasis and multi-line text without raw HTML injection.
 */
function renderFormattedText(text: string): React.ReactNode {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <React.Fragment key={`line-${lineIdx}`}>
        {parts.map((part, partIdx) => {
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return (
              <strong key={`seg-${lineIdx}-${partIdx}`} className="font-semibold">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <React.Fragment key={`seg-${lineIdx}-${partIdx}`}>{part}</React.Fragment>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
}

function loadChatHistory(storageKey: string): ChatMessage[] {
  if (typeof window === 'undefined' || !storageKey) return [];
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (m): m is ChatMessage =>
        Boolean(
          m &&
            typeof m === 'object' &&
            typeof m.id === 'string' &&
            (m.sender === 'user' || m.sender === 'assistant') &&
            typeof m.text === 'string'
        )
    );
  } catch {
    return [];
  }
}

function saveChatHistory(storageKey: string, messages: ChatMessage[]): void {
  if (typeof window === 'undefined' || !storageKey) return;
  try {
    if (messages.length === 0) {
      window.localStorage.removeItem(storageKey);
    } else {
      window.localStorage.setItem(storageKey, JSON.stringify(messages.slice(-50)));
    }
  } catch {
    // Ignore storage quota errors gracefully
  }
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below for sandboxed iframe environments
    }
  }
  if (typeof document !== 'undefined') {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }
  return false;
}

export function EduCoreAiAssistant() {
  const {
    activeRole,
    activeDisplayRoleLabel,
    activeSchool,
    currentUser,
    currentStaffMember,
    currentStudent,
    isDriverSession,
    isTenantLocked,
    hasCampusPermission,
    activeStudents,
    activeStaffMembers,
    classSectionsByCampus,
    classSectionsBySchool,
    campusStaffRoles,
    staffRolesBySchool,
    activeDrivers,
    activeStudentAttendance,
    activeEmployeeAttendance,
    activeLeaveRequests,
    activeHomeworkItems,
    activeLessonPlans,
    activeExamMarks,
    calendarEvents,
    activeCalendarEvents,
    activeDriverPayslips,
    activeStaffPayslips,
    activeFeeSlips,
    activeCashLedgerEntries,
  } = useTenant();

  const isStudentParent = activeRole === 'STUDENT_PARENT';
  const isCampusAssociate = activeRole === 'SCHOOL_ASSOCIATE_ADMIN';
  const isHiddenSession =
    isTenantLocked || isDriverSession || activeRole === 'ASSOCIATE_ADMIN';
  const canFinancial = canViewFinancials(activeRole);

  // Scoped composite key: campus + activeRole + user/student identity ensures complete isolation
  const userIdentityKey = useMemo(() => {
    const raw = isStudentParent
      ? currentStudent?.id || currentUser?.id || currentUser?.email || 'student'
      : currentUser?.id || currentUser?.email || currentStaffMember?.id || 'session';
    return raw.trim().toLowerCase().replace(/[^a-z0-9@._-]/g, '_');
  }, [isStudentParent, currentStudent?.id, currentUser?.id, currentUser?.email, currentStaffMember?.id]);

  const studentCampusId = currentStudent?.schoolId || activeSchool.id;

  const storageKey = useMemo(() => {
    if (isHiddenSession) return '';
    const scopeCampus = isStudentParent ? studentCampusId : activeSchool.id;
    return `educore_ai_chat_${scopeCampus}_${activeRole}_${userIdentityKey}`;
  }, [isHiddenSession, isStudentParent, studentCampusId, activeSchool.id, activeRole, userIdentityKey]);

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    storageKey ? loadChatHistory(storageKey) : []
  );
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [engineStatus, setEngineStatus] = useState<
    'checking' | 'gemini' | 'key-missing' | 'api-fallback'
  >('checking');
  const [engineDiagnostic, setEngineDiagnostic] = useState<string>('');

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const activeRequestIdRef = useRef(0);
  const storageKeyRef = useRef(storageKey);

  useEffect(() => {
    storageKeyRef.current = storageKey;
  }, [storageKey]);

  // Check Gemini API availability from server route (never reads or exposes key in browser)
  useEffect(() => {
    if (isHiddenSession) return;
    let cancelled = false;
    fetchGeminiStatus().then((status) => {
      if (!cancelled) {
        setEngineStatus(status.status);
        setEngineDiagnostic(status.diagnostic || '');
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isHiddenSession, isOpen]);

  // Reload isolated chat history whenever campus, role, or logged-in user changes
  useEffect(() => {
    activeRequestIdRef.current += 1;
    setIsThinking(false);
    setInputValue('');
    setCopiedMessageId(null);

    if (!storageKey) {
      setMessages([]);
      setIsOpen(false);
      return;
    }
    setMessages(loadChatHistory(storageKey));
  }, [storageKey]);

  // Persist scoped chat history
  useEffect(() => {
    if (!storageKey) return;
    saveChatHistory(storageKey, messages);
  }, [storageKey, messages]);

  // Escape key dismisses drawer
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Focus input cleanly when drawer opens
  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 80);
    return () => window.clearTimeout(timer);
  }, [isOpen]);

  // Auto-scroll to latest message
  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [isOpen, messages, isThinking]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      activeRequestIdRef.current += 1;
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Build live snapshot defensively; hard-allowlist for STUDENT_PARENT and respect campusPermissions for SCHOOL_ASSOCIATE_ADMIN
  const snapshot = useMemo<AiAssistantContextSnapshot>(() => {
    if (isStudentParent) {
      const stu = currentStudent ?? null;
      const stuSchoolId = stu?.schoolId || activeSchool.id;
      const stuClassLower = (stu?.className ?? '').trim().toLowerCase();
      const stuSecLower = (stu?.section ?? '').trim().toLowerCase();

      const onlyMyAttendance = stu
        ? activeStudentAttendance.filter(
            (r) => r.schoolId === stuSchoolId && r.studentId === stu.id
          )
        : [];

      const onlyMyHomework = stu
        ? activeHomeworkItems.filter((hw) => {
            if (hw.schoolId !== stuSchoolId) return false;
            if (hw.className.trim().toLowerCase() !== stuClassLower) return false;
            const hwSec = (hw.section ?? '').trim().toLowerCase();
            return !hwSec || hwSec === 'all' || hwSec === stuSecLower;
          })
        : [];

      const onlyMyPublishedMarks = stu
        ? activeExamMarks.filter(
            (m) =>
              m.schoolId === stuSchoolId &&
              m.studentId === stu.id &&
              m.status === 'Published'
          )
        : [];

      const myCampusCalendar = calendarEvents.filter((ev) => ev.schoolId === stuSchoolId);

      return {
        activeRole,
        activeDisplayRoleLabel,
        canViewFinancials: false,
        schoolId: stuSchoolId,
        schoolName: activeSchool.name,
        schoolCity: activeSchool.city,
        activeUser: currentUser,
        currentStaffMember: null,
        currentStudent: stu,
        students: stu ? [stu] : [],
        staffMembers: [],
        campusStaffRoles: [],
        drivers: [],
        studentAttendance: onlyMyAttendance,
        employeeAttendance: [],
        leaves: [],
        homework: onlyMyHomework,
        lessonPlans: [],
        marks: onlyMyPublishedMarks,
        calendarEvents: myCampusCalendar,
        staffPayslips: [],
        driverPayslips: [],
        feeSlips: [],
        cashLedgerEntries: [],
        allowedCampusModules: [],
        payroll: [],
        payslips: [],
      };
    }

    const allowedCampusModules: SchoolAssociateModuleKey[] = isCampusAssociate
      ? SCHOOL_ASSOCIATE_MODULES.filter((mod) => hasCampusPermission(mod.key)).map(
          (mod) => mod.key
        )
      : SCHOOL_ASSOCIATE_MODULES.map((mod) => mod.key);

    const allowStudents = !isCampusAssociate || hasCampusPermission('students');
    const allowHr = !isCampusAssociate || hasCampusPermission('hr');
    const allowClasses = !isCampusAssociate || hasCampusPermission('classes');
    const allowAttendance = !isCampusAssociate || hasCampusPermission('attendance');
    const allowLeaves = !isCampusAssociate || hasCampusPermission('leaves');
    const allowTransport = !isCampusAssociate || hasCampusPermission('transport');
    const allowAcademics = !isCampusAssociate || hasCampusPermission('academics');
    const allowCalendar = !isCampusAssociate || hasCampusPermission('calendar');

    return {
      activeRole,
      activeDisplayRoleLabel,
      canViewFinancials: canFinancial,
      schoolId: activeSchool.id,
      schoolName: activeSchool.name,
      schoolCity: activeSchool.city,
      activeUser: currentUser,
      currentStaffMember,
      students: allowStudents ? activeStudents : [],
      staffMembers: allowHr ? activeStaffMembers : [],
      classSectionsByCampus: allowClasses ? classSectionsByCampus : undefined,
      classSectionsBySchool: allowClasses ? classSectionsBySchool : undefined,
      campusStaffRoles: allowHr ? campusStaffRoles : [],
      staffRolesBySchool: allowHr ? staffRolesBySchool : undefined,
      drivers: allowTransport ? activeDrivers : [],
      attendance: {
        studentAttendance: allowAttendance ? activeStudentAttendance : [],
        employeeAttendance: allowAttendance ? activeEmployeeAttendance : [],
      },
      studentAttendance: allowAttendance ? activeStudentAttendance : [],
      employeeAttendance: allowAttendance ? activeEmployeeAttendance : [],
      leaves: allowLeaves ? activeLeaveRequests : [],
      homework: allowAcademics ? activeHomeworkItems : [],
      lessonPlans: allowAcademics ? activeLessonPlans : [],
      marks: allowAcademics ? activeExamMarks : [],
      calendarEvents: allowCalendar ? activeCalendarEvents : [],
      staffPayslips: canFinancial ? activeStaffPayslips : [],
      driverPayslips: canFinancial ? activeDriverPayslips : [],
      feeSlips: canFinancial ? activeFeeSlips : [],
      cashLedgerEntries: canFinancial ? activeCashLedgerEntries : [],
      allowedCampusModules,
    };
  }, [
    isStudentParent,
    isCampusAssociate,
    hasCampusPermission,
    activeRole,
    activeDisplayRoleLabel,
    canFinancial,
    activeSchool.id,
    activeSchool.name,
    activeSchool.city,
    currentUser,
    currentStaffMember,
    currentStudent,
    activeStudents,
    activeStaffMembers,
    classSectionsByCampus,
    classSectionsBySchool,
    campusStaffRoles,
    staffRolesBySchool,
    activeDrivers,
    activeStudentAttendance,
    activeEmployeeAttendance,
    activeLeaveRequests,
    activeHomeworkItems,
    activeLessonPlans,
    activeExamMarks,
    calendarEvents,
    activeCalendarEvents,
    activeStaffPayslips,
    activeDriverPayslips,
    activeFeeSlips,
    activeCashLedgerEntries,
  ]);

  const suggestedPrompts = useMemo(
    () => getSuggestedPromptsForRole(activeRole, canFinancial),
    [activeRole, canFinancial]
  );

  const sendPrompt = useCallback(
    (rawPrompt: string) => {
      const trimmed = rawPrompt.trim();
      if (!trimmed || isThinking || isHiddenSession) return;

      const userMessage: ChatMessage = {
        id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: 'user',
        text: trimmed,
        timestamp: new Date().toISOString(),
      };

      const historyAtSend: AssistantHistoryTurn[] = messages.slice(-10).map((m) => ({
        role: m.sender,
        text: m.text,
      }));
      const snapshotAtSend = snapshot;
      const keyAtSend = storageKey;
      const requestId = activeRequestIdRef.current + 1;
      activeRequestIdRef.current = requestId;

      setMessages((prev) => [...prev, userMessage]);
      setInputValue('');
      setIsThinking(true);

      void askIdentityAssistant(trimmed, snapshotAtSend, historyAtSend).then((aiResult) => {
        // Abort safely if campus/role/user changed or user started a New Chat mid-response
        if (requestId !== activeRequestIdRef.current || keyAtSend !== storageKeyRef.current) {
          return;
        }
        if (aiResult.source === 'gemini') {
          setEngineStatus('gemini');
          setEngineDiagnostic('');
        } else if (aiResult.source === 'local-fallback') {
          if (aiResult.fallbackReason === 'missing_key') {
            setEngineStatus('key-missing');
            setEngineDiagnostic(
              aiResult.diagnostic || 'Server AI API key is not configured'
            );
          } else {
            setEngineStatus('api-fallback');
            setEngineDiagnostic(
              aiResult.diagnostic || 'Live AI endpoint unreachable; running local engine'
            );
          }
        }
        const assistantMessage: ChatMessage = {
          id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sender: 'assistant',
          text: aiResult.replyText,
          timestamp: new Date().toISOString(),
          copyableDraft: aiResult.copyableDraft,
          draftTitle: aiResult.draftTitle,
          suggestedFollowUps: aiResult.suggestedFollowUps,
          source: aiResult.source,
          fallbackReason: aiResult.fallbackReason,
        };
        setMessages((prev) => [...prev, assistantMessage]);
        setIsThinking(false);
      });
    },
    [isThinking, isHiddenSession, messages, snapshot, storageKey]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendPrompt(inputValue);
  };

  const handleClearChat = () => {
    activeRequestIdRef.current += 1;
    setIsThinking(false);
    setMessages([]);
    setCopiedMessageId(null);
    if (storageKey && typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
    }
    inputRef.current?.focus();
  };

  const handleCopyDraft = async (messageId: string, draftText: string) => {
    const ok = await copyTextToClipboard(draftText);
    if (!ok) return;
    setCopiedMessageId(messageId);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedMessageId(null);
      copyTimerRef.current = null;
    }, 2000);
  };

  // Strict Session Gate: Hidden for Driver, Platform Associate Admin, and locked-out tenants
  if (isHiddenSession) {
    return null;
  }

  const roleModeBadge = getRoleModeBadgeLabel(activeRole);
  const lastAssistantId = [...messages]
    .reverse()
    .find((m) => m.sender === 'assistant')?.id;

  return (
    <>
      {/* Floating Action Launcher */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Identity AI Assistant"
          className="print:hidden fixed bottom-4 right-4 z-30 inline-flex h-11 w-11 items-center justify-center gap-2.5 rounded-full border border-[#4F75FF]/35 bg-[#0B1E5B] p-0 text-sm font-semibold text-white shadow-lg shadow-[#0B1E5B]/35 transition-all duration-200 hover:bg-[#0023BC] hover:shadow-[0_0_22px_rgba(47,91,255,0.42)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4F73E] focus-visible:ring-offset-2 sm:bottom-5 sm:right-5 sm:h-12 sm:w-auto sm:px-4 dark:border-[#4F75FF]/40 dark:bg-[#0B1437] dark:hover:border-[#B4F73E]/60 dark:hover:bg-[#101C4C] dark:hover:shadow-[0_0_24px_rgba(180,247,62,0.3)]"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#B4F73E] text-[#04071A]">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="hidden sm:inline whitespace-nowrap">AI Assistant</span>
        </button>
      )}

      {/* Slide-Over Chat Drawer */}
      {isOpen && (
        <div
          className="print:hidden fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="identity-ai-drawer-title"
        >
          {/* Backdrop */}
          <div
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 bg-[#000000]/45 backdrop-blur-[1px] transition-opacity"
          />

          {/* Drawer Sheet */}
          <section className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#D4D8E8] bg-white shadow-2xl dark:border-[#4F75FF]/25 dark:bg-[#070B22]">
            {/* Header */}
            <header className="flex shrink-0 items-start justify-between gap-3 border-b border-[#D4D8E8]/30 bg-[#0B1E5B] px-4 py-3.5 text-white dark:border-[#4F75FF]/25 dark:bg-[#0B1437]">
              <div className="flex min-w-0 items-start gap-2.5">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#B4F73E] text-[#04071A]">
                  <Bot className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id="identity-ai-drawer-title"
                      className="font-display text-sm font-bold tracking-tight text-white"
                    >
                      Identity AI Assistant
                    </h2>
                    <span className="inline-flex items-center rounded-md bg-[#B4F73E] px-2 py-0.5 text-[10px] font-bold text-[#04071A] whitespace-nowrap">
                      {roleModeBadge}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-white/80">
                    {activeSchool.name} ·{' '}
                    {isStudentParent && currentStudent
                      ? `${currentStudent.name} (${currentStudent.className})`
                      : activeDisplayRoleLabel}
                  </p>
                  <div
                    title={
                      engineStatus === 'gemini'
                        ? 'Live Gemini AI connected via server endpoint'
                        : engineStatus === 'checking'
                        ? 'Checking live AI endpoint availability'
                        : engineDiagnostic || 'Using deterministic local campus engine'
                    }
                    className="mt-1 inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-white/10 px-2 py-0.5 text-[10px] font-medium text-white/95"
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        engineStatus === 'gemini'
                          ? 'bg-[#B4F73E]'
                          : engineStatus === 'checking'
                          ? 'animate-pulse bg-sky-300'
                          : 'bg-amber-300'
                      }`}
                    />
                    <span>
                      {engineStatus === 'gemini'
                        ? 'Gemini AI Connected'
                        : engineStatus === 'checking'
                        ? 'Connecting...'
                        : engineStatus === 'key-missing'
                        ? 'Key Missing · Local Mode'
                        : 'API Fallback · Local Mode'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={handleClearChat}
                  disabled={messages.length === 0 && !isThinking}
                  title="New Chat"
                  aria-label="New Chat"
                  className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-white/85 transition-colors hover:bg-white/15 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F00F] whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">New Chat</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close AI Assistant"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/85 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F00F]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </header>

            {/* Chat Messages Body */}
            <div className="flex-1 overflow-y-auto bg-[#F8FAFF] px-4 py-4 space-y-4 dark:bg-[#05081A]">
              {messages.length === 0 ? (
                <div className="rounded-xl border border-[#D4D8E8] bg-white p-4 dark:border-[#4F75FF]/25 dark:bg-[#0B1437]">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#0023BC] dark:text-[#B4F73E]">
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span>{activeDisplayRoleLabel} · {roleModeBadge}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#000000] dark:text-[#E2E8F0]">
                    {getRoleGreetingDescription(
                      activeRole,
                      activeSchool.name,
                      activeDisplayRoleLabel
                    )}
                  </p>
                  <p className="mt-2 text-xs text-slate-500 dark:text-[#889BC2]">
                    Try a quick prompt below or type a question in English or Roman Urdu.
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isUser = msg.sender === 'user';
                  const isLatestAssistant = !isUser && msg.id === lastAssistantId;

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                          isUser
                            ? 'bg-[#0B1E5B] text-white dark:bg-[#2F5BFF]'
                            : 'border border-[#D4D8E8] bg-white text-[#000000] dark:border-[#4F75FF]/25 dark:bg-[#0B1437] dark:text-[#F8FAFC]'
                        }`}
                      >
                        <div className="break-words tabular-nums">
                          {renderFormattedText(msg.text)}
                        </div>

                        {/* Copyable Draft Card */}
                        {!isUser && msg.copyableDraft && (
                          <div className="mt-3 rounded-xl border border-[#C7D2FE] bg-[#F8FAFF] p-3 dark:border-[#4F75FF]/30 dark:bg-[#070B22]">
                            <div className="flex items-center justify-between gap-2 border-b border-[#D4D8E8] pb-2 dark:border-[#4F75FF]/20">
                              <div className="flex min-w-0 items-center gap-1.5 text-xs font-bold text-[#0023BC] dark:text-[#B4F73E]">
                                <FileText className="h-3.5 w-3.5 shrink-0" />
                                <span className="truncate">
                                  {msg.draftTitle || 'Ready-to-Copy Draft'}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  handleCopyDraft(msg.id, msg.copyableDraft as string)
                                }
                                className="inline-flex h-7 items-center gap-1 rounded-md bg-[#B4F73E] px-2.5 text-[11px] font-bold text-[#04071A] transition-colors hover:bg-[#a6ea30] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]"
                              >
                                {copiedMessageId === msg.id ? (
                                  <>
                                    <Check className="h-3 w-3 stroke-[2.75]" />
                                    <span>Copied!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" />
                                    <span>Copy Draft</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <pre className="mt-2 whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-[#000000] dark:text-[#E2E8F0]">
                              {msg.copyableDraft}
                            </pre>
                          </div>
                        )}
                      </div>

                      <span className="mt-1 inline-flex flex-wrap items-center gap-1.5 px-1 text-[10px] text-slate-400 tabular-nums dark:text-[#6F82A8]">
                        <span>
                          {isUser ? 'You' : 'Identity AI'}
                          {msg.timestamp ? ` · ${formatMessageTime(msg.timestamp)}` : ''}
                        </span>
                        {!isUser && msg.source === 'local-fallback' && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                            Offline / Local Campus Mode
                          </span>
                        )}
                      </span>

                      {/* Suggested Follow-Ups under Latest Assistant Message */}
                      {isLatestAssistant &&
                        !isThinking &&
                        msg.suggestedFollowUps &&
                        msg.suggestedFollowUps.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {msg.suggestedFollowUps.map((followUp) => (
                              <button
                                key={followUp}
                                type="button"
                                onClick={() => sendPrompt(followUp)}
                                className="rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] px-2.5 py-1 text-left text-xs font-medium text-[#0023BC] transition-colors hover:border-[#0023BC] hover:bg-[#E0E7FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/40 dark:border-[#4F75FF]/35 dark:bg-[#0B1437] dark:text-[#B4F73E] dark:hover:border-[#B4F73E]/60"
                              >
                                {followUp}
                              </button>
                            ))}
                          </div>
                        )}
                    </div>
                  );
                })
              )}

              {/* Brief Thinking Micro-Indicator */}
              {isThinking && (
                <div className="flex items-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-[#D4D8E8] bg-white px-3.5 py-2.5 text-xs font-medium text-slate-600 dark:border-[#4F75FF]/25 dark:bg-[#0B1437] dark:text-[#A3B3D3]">
                    <span className="inline-flex gap-1" aria-hidden="true">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0023BC] dark:bg-[#B4F73E]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0023BC] dark:bg-[#B4F73E] [animation-delay:120ms]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0023BC] dark:bg-[#B4F73E] [animation-delay:240ms]" />
                    </span>
                    <span>
                      {isStudentParent
                        ? 'Checking your academic records...'
                        : engineStatus === 'gemini'
                        ? 'Thinking with Gemini AI...'
                        : 'Checking live campus data...'}
                    </span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Action Chips & Input Footer */}
            <footer className="shrink-0 border-t border-[#D4D8E8] bg-white p-3 space-y-2.5 dark:border-[#4F75FF]/25 dark:bg-[#0B1437]">
              {suggestedPrompts.length > 0 && (
                <div
                  aria-label="Quick prompts"
                  className="flex items-center gap-1.5 overflow-x-auto pb-1"
                >
                  {suggestedPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={isThinking}
                      onClick={() => sendPrompt(prompt)}
                      className="shrink-0 rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] px-2.5 py-1.5 text-xs font-medium text-[#000000] transition-colors hover:border-[#0023BC] hover:bg-[#EEF2FF] hover:text-[#0023BC] disabled:opacity-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/35 dark:border-[#4F75FF]/30 dark:bg-[#070B22] dark:text-[#E2E8F0] dark:hover:border-[#B4F73E]/60 dark:hover:text-[#B4F73E]"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}

              <form onSubmit={handleSubmit} className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder={
                    isStudentParent
                      ? 'Ask about attendance, homework, marks, or events...'
                      : 'Ask about campus data or request a draft...'
                  }
                  aria-label="Ask Identity AI Assistant"
                  className="h-10 min-w-0 flex-1 rounded-xl border border-[#D4D8E8] bg-[#F8FAFF] px-3.5 text-sm text-[#000000] placeholder:text-slate-400 transition-colors focus:border-[#0023BC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20 dark:border-[#4F75FF]/30 dark:bg-[#05081A] dark:text-[#F8FAFC] dark:placeholder:text-[#6F82A8] dark:focus:border-[#B4F73E]/60 dark:focus:bg-[#070B22]"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isThinking}
                  aria-label="Send message"
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0B1E5B] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0023BC] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B4F73E] dark:bg-[#B4F73E] dark:text-[#04071A] dark:hover:bg-[#a6ea30]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send</span>
                </button>
              </form>
            </footer>
          </section>
        </div>
      )}
    </>
  );
}
