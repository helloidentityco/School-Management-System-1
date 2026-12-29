import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Check,
  Copy,
  FileText,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  AiAssistantContextSnapshot,
  generateEduCoreAiResponse,
  getSuggestedPromptsForRole,
} from '../../lib/aiAssistantEngine';
import { UserRole, canViewFinancials } from '../../lib/types';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  copyableDraft?: string;
  draftTitle?: string;
  suggestedFollowUps?: string[];
}

function getRoleModeBadgeLabel(role: UserRole): string {
  switch (role) {
    case 'SUPER_ADMIN':
    case 'SCHOOL_ADMIN':
      return 'Full Advisor';
    case 'STAFF_ADMIN':
      return 'Operational Helper';
    case 'ASSOCIATE_ADMIN':
      return 'Associate Admin';
    case 'TEACHER':
      return 'Classroom Co-Pilot';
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
    return `Hi! I'm your AI Assistant for ${schoolName} (${displayRoleLabel}). Ask me for live enrollment, today's attendance, pending leaves, transport vans, PKR payroll or fee dues, or ask me to draft parent notices and letters.`;
  }
  if (role === 'STAFF_ADMIN') {
    return `Hi! I'm your AI Assistant for ${schoolName} (${displayRoleLabel}). Ask me about student counts, dynamic classes & sections, HR roles, today's attendance, pending leaves, transport drivers, or routine office drafts.`;
  }
  return `Hi! I'm your AI Assistant for ${schoolName} (${displayRoleLabel}). I'm scoped to your assigned classes for today's attendance, homework, lesson plans, marks status, and classroom drafts.`;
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
    activeCalendarEvents,
    activeDriverPayslips,
    activeStaffPayslips,
    activeFeeSlips,
  } = useTenant();

  const isStudentParent = activeRole === 'STUDENT_PARENT';
  const canFinancial = canViewFinancials(activeRole);

  // Scoped composite key: campus + activeRole + user identity ensures complete isolation
  const userIdentityKey = useMemo(() => {
    const raw =
      currentUser?.id ||
      currentUser?.email ||
      currentStaffMember?.id ||
      'session';
    return raw.trim().toLowerCase().replace(/[^a-z0-9@._-]/g, '_');
  }, [currentUser?.id, currentUser?.email, currentStaffMember?.id]);

  const storageKey = useMemo(() => {
    if (isStudentParent) return '';
    return `educore_ai_chat_${activeSchool.id}_${activeRole}_${userIdentityKey}`;
  }, [isStudentParent, activeSchool.id, activeRole, userIdentityKey]);

  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    storageKey ? loadChatHistory(storageKey) : []
  );
  const [inputValue, setInputValue] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const thinkingTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  // Reload isolated chat history whenever campus, role, or logged-in user changes
  useEffect(() => {
    if (thinkingTimerRef.current !== null) {
      window.clearTimeout(thinkingTimerRef.current);
      thinkingTimerRef.current = null;
    }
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
      if (thinkingTimerRef.current !== null) {
        window.clearTimeout(thinkingTimerRef.current);
      }
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  // Build live campus snapshot defensively; strip financial arrays if !canFinancial
  const snapshot = useMemo<AiAssistantContextSnapshot>(
    () => ({
      activeRole,
      activeDisplayRoleLabel,
      canViewFinancials: canFinancial,
      schoolId: activeSchool.id,
      schoolName: activeSchool.name,
      schoolCity: activeSchool.city,
      activeUser: currentUser,
      currentStaffMember,
      students: activeStudents,
      staffMembers: activeStaffMembers,
      classSectionsByCampus,
      classSectionsBySchool,
      campusStaffRoles,
      staffRolesBySchool,
      drivers: activeDrivers,
      attendance: {
        studentAttendance: activeStudentAttendance,
        employeeAttendance: activeEmployeeAttendance,
      },
      studentAttendance: activeStudentAttendance,
      employeeAttendance: activeEmployeeAttendance,
      leaves: activeLeaveRequests,
      homework: activeHomeworkItems,
      lessonPlans: activeLessonPlans,
      marks: activeExamMarks,
      calendarEvents: activeCalendarEvents,
      staffPayslips: canFinancial ? activeStaffPayslips : [],
      driverPayslips: canFinancial ? activeDriverPayslips : [],
      feeSlips: canFinancial ? activeFeeSlips : [],
    }),
    [
      activeRole,
      activeDisplayRoleLabel,
      canFinancial,
      activeSchool.id,
      activeSchool.name,
      activeSchool.city,
      currentUser,
      currentStaffMember,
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
      activeCalendarEvents,
      activeStaffPayslips,
      activeDriverPayslips,
      activeFeeSlips,
    ]
  );

  const suggestedPrompts = useMemo(
    () => getSuggestedPromptsForRole(activeRole, canFinancial),
    [activeRole, canFinancial]
  );

  const sendPrompt = useCallback(
    (rawPrompt: string) => {
      const trimmed = rawPrompt.trim();
      if (!trimmed || isThinking || isStudentParent) return;

      const userMessage: ChatMessage = {
        id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: 'user',
        text: trimmed,
        timestamp: new Date().toISOString(),
      };

      const snapshotAtSend = snapshot;
      const keyAtSend = storageKey;

      setMessages((prev) => [...prev, userMessage]);
      setInputValue('');
      setIsThinking(true);

      if (thinkingTimerRef.current !== null) {
        window.clearTimeout(thinkingTimerRef.current);
      }

      thinkingTimerRef.current = window.setTimeout(() => {
        thinkingTimerRef.current = null;
        // Abort safely if campus/role/user changed mid-response
        if (keyAtSend !== storageKey) {
          setIsThinking(false);
          return;
        }
        const aiResult = generateEduCoreAiResponse(trimmed, snapshotAtSend);
        const assistantMessage: ChatMessage = {
          id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          sender: 'assistant',
          text: aiResult.replyText,
          timestamp: new Date().toISOString(),
          copyableDraft: aiResult.copyableDraft,
          draftTitle: aiResult.draftTitle,
          suggestedFollowUps: aiResult.suggestedFollowUps,
        };
        setMessages((prev) => [...prev, assistantMessage]);
        setIsThinking(false);
      }, 180);
    },
    [isThinking, isStudentParent, snapshot, storageKey]
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendPrompt(inputValue);
  };

  const handleClearChat = () => {
    if (thinkingTimerRef.current !== null) {
      window.clearTimeout(thinkingTimerRef.current);
      thinkingTimerRef.current = null;
    }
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

  // Strict Role Gate: STUDENT_PARENT renders nothing at all
  if (isStudentParent) {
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
          aria-label="Open Campus AI Assistant"
          className="print:hidden fixed bottom-4 right-4 z-30 inline-flex h-11 w-11 items-center justify-center gap-2.5 rounded-full bg-[#0023BC] p-0 text-sm font-semibold text-white shadow-lg shadow-[#0023BC]/30 transition-all duration-150 hover:bg-[#001B91] hover:shadow-xl hover:shadow-[#0023BC]/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F00F] focus-visible:ring-offset-2 sm:bottom-5 sm:right-5 sm:h-12 sm:w-auto sm:px-4"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#B8F00F] text-[#000000]">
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
          aria-labelledby="educore-ai-drawer-title"
        >
          {/* Backdrop */}
          <div
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
            className="fixed inset-0 bg-[#000000]/40 backdrop-blur-[1px] transition-opacity"
          />

          {/* Drawer Sheet */}
          <section className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#D4D8E8] bg-white shadow-2xl">
            {/* Header */}
            <header className="flex shrink-0 items-start justify-between gap-3 border-b border-[#D4D8E8] bg-[#0023BC] px-4 py-3.5 text-white">
              <div className="flex min-w-0 items-start gap-2.5">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#B8F00F] text-[#000000]">
                  <Bot className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2
                      id="educore-ai-drawer-title"
                      className="font-display text-sm font-bold tracking-tight text-white"
                    >
                      Campus AI Assistant
                    </h2>
                    <span className="inline-flex items-center rounded-md bg-[#B8F00F] px-2 py-0.5 text-[10px] font-bold text-[#000000] whitespace-nowrap">
                      {roleModeBadge}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-white/80">
                    {activeSchool.name} · {activeDisplayRoleLabel}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={handleClearChat}
                  disabled={messages.length === 0 && !isThinking}
                  title="Clear Chat"
                  aria-label="Clear Chat"
                  className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-medium text-white/85 transition-colors hover:bg-white/15 hover:text-white disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F00F]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Clear</span>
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
            <div className="flex-1 overflow-y-auto bg-[#F8FAFF] px-4 py-4 space-y-4">
              {messages.length === 0 ? (
                <div className="rounded-xl border border-[#D4D8E8] bg-white p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#0023BC]">
                    <Sparkles className="h-4 w-4 shrink-0" />
                    <span>{activeDisplayRoleLabel} · {roleModeBadge}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#000000]">
                    {getRoleGreetingDescription(
                      activeRole,
                      activeSchool.name,
                      activeDisplayRoleLabel
                    )}
                  </p>
                  <p className="mt-2 text-xs text-slate-500">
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
                            ? 'bg-[#0023BC] text-white'
                            : 'border border-[#D4D8E8] bg-white text-[#000000]'
                        }`}
                      >
                        <div className="break-words tabular-nums">
                          {renderFormattedText(msg.text)}
                        </div>

                        {/* Copyable Draft Card */}
                        {!isUser && msg.copyableDraft && (
                          <div className="mt-3 rounded-xl border border-[#C7D2FE] bg-[#F8FAFF] p-3">
                            <div className="flex items-center justify-between gap-2 border-b border-[#D4D8E8] pb-2">
                              <div className="flex min-w-0 items-center gap-1.5 text-xs font-bold text-[#0023BC]">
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
                                className="inline-flex h-7 items-center gap-1 rounded-md bg-[#B8F00F] px-2.5 text-[11px] font-bold text-[#000000] transition-colors hover:bg-[#A6DB09] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]"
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
                            <pre className="mt-2 whitespace-pre-wrap break-words font-sans text-xs leading-relaxed text-[#000000]">
                              {msg.copyableDraft}
                            </pre>
                          </div>
                        )}
                      </div>

                      <span className="mt-1 px-1 text-[10px] text-slate-400 tabular-nums">
                        {isUser ? 'You' : 'Identity AI'}
                        {msg.timestamp ? ` · ${formatMessageTime(msg.timestamp)}` : ''}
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
                                className="rounded-lg border border-[#C7D2FE] bg-[#EEF2FF] px-2.5 py-1 text-left text-xs font-medium text-[#0023BC] transition-colors hover:border-[#0023BC] hover:bg-[#E0E7FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/40"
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
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-[#D4D8E8] bg-white px-3.5 py-2.5 text-xs font-medium text-slate-600">
                    <span className="inline-flex gap-1" aria-hidden="true">
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0023BC]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0023BC] [animation-delay:120ms]" />
                      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#0023BC] [animation-delay:240ms]" />
                    </span>
                    <span>Checking live campus data...</span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Action Chips & Input Footer */}
            <footer className="shrink-0 border-t border-[#D4D8E8] bg-white p-3 space-y-2.5">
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
                      className="shrink-0 rounded-lg border border-[#D4D8E8] bg-[#F4F6FC] px-2.5 py-1.5 text-xs font-medium text-[#000000] transition-colors hover:border-[#0023BC] hover:bg-[#EEF2FF] hover:text-[#0023BC] disabled:opacity-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/35"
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
                  placeholder="Ask about campus data or request a draft..."
                  aria-label="Ask Campus AI Assistant"
                  className="h-10 min-w-0 flex-1 rounded-xl border border-[#D4D8E8] bg-[#F8FAFF] px-3.5 text-sm text-[#000000] placeholder:text-slate-400 transition-colors focus:border-[#0023BC] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0023BC]/20"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isThinking}
                  aria-label="Send message"
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0023BC] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#001B91] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F00F]"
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
