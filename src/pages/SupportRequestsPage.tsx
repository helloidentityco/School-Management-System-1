import React, { useMemo, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  LifeBuoy,
  Mail,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useTenant } from '../context/TenantContext';
import {
  SUPPORT_DESK_EMAIL,
  SUPPORT_DESK_HOURS,
  SUPPORT_TICKET_CATEGORIES,
  SupportTicket,
  SupportTicketAuthorRole,
  SupportTicketCategory,
  SupportTicketPriority,
  SupportTicketStatus,
  getAssociateFirstAllowedRoute,
  hasSupportPermission,
} from '../lib/types';

function getSupportAuthorRoleLabel(role?: SupportTicketAuthorRole): string {
  switch (role) {
    case 'SUPER_ADMIN':
      return 'Platform Support Team';
    case 'ASSOCIATE_ADMIN':
      return 'Platform Associate';
    case 'SCHOOL_ASSOCIATE_ADMIN':
      return 'Associate Admin';
    case 'SCHOOL_ADMIN':
    default:
      return 'Principal';
  }
}

type StatusFilter = 'ALL' | SupportTicketStatus;
type PriorityFilter = 'ALL' | SupportTicketPriority;

const STATUS_BADGE_STYLES: Record<SupportTicketStatus, string> = {
  Open: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/15 dark:text-amber-300',
  'In Progress':
    'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-500/35 dark:bg-blue-500/15 dark:text-blue-300',
  Resolved:
    'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300',
};

const PRIORITY_BADGE_STYLES: Record<SupportTicketPriority, string> = {
  Urgent:
    'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-300',
  Normal:
    'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-600/40 dark:bg-slate-800/70 dark:text-slate-300',
};

async function copyEmailToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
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

export function SupportRequestsPage() {
  const {
    activeRole,
    currentUser,
    activeSchool,
    schools,
    isDriverSession,
    supportTickets,
    createSupportTicket,
    replyToSupportTicket,
    updateSupportTicketStatus,
  } = useTenant();

  // Defense-in-depth RBAC guard: SCHOOL_ADMIN, SUPER_ADMIN, or Associate Admins with 'support' permission
  const isPlatformSupport = activeRole === 'SUPER_ADMIN' || activeRole === 'ASSOCIATE_ADMIN';
  const isSchoolSubmitter =
    activeRole === 'SCHOOL_ADMIN' || activeRole === 'SCHOOL_ASSOCIATE_ADMIN';
  const isAllowed = !isDriverSession && hasSupportPermission(currentUser);

  const [emailCopied, setEmailCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  // Principal New Request Form state
  const [category, setCategory] = useState<SupportTicketCategory>('New Feature / Customization');
  const [priority, setPriority] = useState<SupportTicketPriority>('Normal');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('ALL');
  const [schoolFilter, setSchoolFilter] = useState<string>('ALL');

  // Inline reply drafts keyed by ticket ID
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyErrors, setReplyErrors] = useState<Record<string, string>>({});

  const stats = useMemo(() => {
    let open = 0;
    let inProgress = 0;
    let resolved = 0;
    for (const t of supportTickets) {
      if (t.status === 'Open') open += 1;
      else if (t.status === 'In Progress') inProgress += 1;
      else resolved += 1;
    }
    return { total: supportTickets.length, open, inProgress, resolved };
  }, [supportTickets]);

  const schoolOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of schools) {
      map.set(s.id, s.name);
    }
    for (const t of supportTickets) {
      if (!map.has(t.schoolId)) {
        map.set(t.schoolId, t.campusName || t.schoolName);
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [schools, supportTickets]);

  const filteredTickets = useMemo(() => {
    return supportTickets.filter((t) => {
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      if (isPlatformSupport && priorityFilter !== 'ALL' && t.priority !== priorityFilter)
        return false;
      if (isPlatformSupport && schoolFilter !== 'ALL' && t.schoolId !== schoolFilter) return false;
      return true;
    });
  }, [supportTickets, statusFilter, priorityFilter, schoolFilter, isPlatformSupport]);

  if (!isAllowed) {
    if (activeRole === 'ASSOCIATE_ADMIN') {
      const firstAllowed = getAssociateFirstAllowedRoute(currentUser?.associatePermissions);
      return <Navigate to={firstAllowed === '/login' ? '/dashboard' : firstAllowed} replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  const handleCopyEmail = async () => {
    const ok = await copyEmailToClipboard(SUPPORT_DESK_EMAIL);
    if (!ok) return;
    setEmailCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setEmailCopied(false);
      copyTimerRef.current = null;
    }, 2200);
  };

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSuccessBanner(null);

    if (!subject.trim() || !description.trim()) {
      setFormError('Please enter both a subject and detailed description for your request.');
      return;
    }

    const result = createSupportTicket({
      category,
      priority,
      subject,
      description,
    });

    if (!result.ok || !result.ticket) {
      setFormError(result.error || 'Could not submit your request. Please try again.');
      return;
    }

    setSubject('');
    setDescription('');
    setCategory('New Feature / Customization');
    setPriority('Normal');
    setStatusFilter('ALL');
    setSuccessBanner(
      `Request ${result.ticket.ticketCode} has been logged and routed directly to the Identity Platform Support Desk.`
    );
  };

  const handleSendReply = (ticket: SupportTicket) => {
    const draft = (replyDrafts[ticket.id] || '').trim();
    if (!draft) {
      setReplyErrors((prev) => ({
        ...prev,
        [ticket.id]: 'Please enter a reply message before sending.',
      }));
      return;
    }
    const result = replyToSupportTicket(ticket.id, draft);
    if (!result.ok) {
      setReplyErrors((prev) => ({
        ...prev,
        [ticket.id]: result.error || 'Failed to send reply.',
      }));
      return;
    }
    setReplyDrafts((prev) => ({ ...prev, [ticket.id]: '' }));
    setReplyErrors((prev) => {
      const next = { ...prev };
      delete next[ticket.id];
      return next;
    });
  };

  const handleStatusChange = (ticketId: string, nextStatus: SupportTicketStatus) => {
    updateSupportTicketStatus(ticketId, nextStatus);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#DCE4F2] bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-6 dark:border-[#4F75FF]/25 dark:bg-[#0B1437]">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#081C5C] text-[#A3E635] dark:bg-[#B4F73E] dark:text-[#04071A]">
            <LifeBuoy className="h-5 w-5" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold tracking-tight text-[#081C5C] sm:text-2xl dark:text-[#F8FAFC]">
              {isPlatformSupport ? 'Platform Support Desk' : 'Support & Custom Requests'}
            </h1>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm dark:text-[#A3B3D3]">
              {isPlatformSupport
                ? 'Cross-school inbox for feature customizations, setup assistance, billing help, and technical escalations.'
                : `${activeSchool.name} · Direct Platform Support`}
            </p>
          </div>
        </div>

        {/* Summary Counters */}
        <div className="flex flex-wrap items-center gap-2 tabular-nums">
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-center dark:border-amber-500/30 dark:bg-amber-500/12">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-amber-700 dark:text-amber-300">
              Open
            </p>
            <p className="text-base font-bold text-amber-900 dark:text-amber-200">{stats.open}</p>
          </div>
          <div className="rounded-xl border border-blue-200 bg-blue-50/80 px-3 py-2 text-center dark:border-blue-500/30 dark:bg-blue-500/12">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-blue-700 dark:text-blue-300">
              In Progress
            </p>
            <p className="text-base font-bold text-blue-900 dark:text-blue-200">
              {stats.inProgress}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-center dark:border-emerald-500/30 dark:bg-emerald-500/12">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
              Resolved
            </p>
            <p className="text-base font-bold text-emerald-900 dark:text-emerald-200">
              {stats.resolved}
            </p>
          </div>
        </div>
      </div>

      {/* Direct Support Channel Card + (School Submitter) New Request Form */}
      {isSchoolSubmitter ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Direct Support Channel Card */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-[#DCE4F2] bg-[#081C5C] p-5 text-white shadow-xs dark:border-[#4F75FF]/30 dark:bg-[#0B1437]">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#A3E635]">
                <ShieldCheck className="h-4 w-4" />
                <span>Direct Support Channel</span>
              </div>
              <h2 className="mt-2 font-display text-lg font-bold text-white">
                Identity Platform Support Desk
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-white/80">
                Reach our platform engineering and onboarding team directly for custom school
                workflows, print layout tweaks, data setup, or priority technical issues.
              </p>

              <div className="mt-4 rounded-xl border border-white/15 bg-white/10 p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-medium text-white/75">
                  <Mail className="h-3.5 w-3.5 text-[#A3E635]" />
                  <span>Official Support Email</span>
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-white">
                    {SUPPORT_DESK_EMAIL}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopyEmail()}
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-[#A3E635] px-2.5 text-xs font-bold text-[#04071A] transition-colors hover:bg-[#b6f249] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap"
                  >
                    {emailCopied ? (
                      <>
                        <Check className="h-3.5 w-3.5 stroke-[2.75]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="mt-3 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-xs text-white/90">
                <Clock className="h-4 w-4 shrink-0 text-[#A3E635]" />
                <span>Support Hours: {SUPPORT_DESK_HOURS}</span>
              </div>

              <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#A3E635]/25 bg-[#A3E635]/10 px-3.5 py-2.5 text-[11px] leading-relaxed text-white/90">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A3E635]" />
                <span>
                  Access is restricted to Principals, Super Admin, and authorized Associate Admins.
                  Teachers, Drivers, and Student Portals have no access to this module.
                </span>
              </div>
            </div>
          </div>

          {/* New Request / Customization Form */}
          <div className="lg:col-span-8">
            <form
              onSubmit={handleSubmitRequest}
              className="rounded-2xl border border-[#DCE4F2] bg-white p-5 shadow-xs sm:p-6 dark:border-[#4F75FF]/25 dark:bg-[#0B1437]"
            >
              <div className="mb-4 flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-bold text-[#081C5C] sm:text-lg dark:text-[#F8FAFC]">
                    Submit a New Request / Customization
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-[#889BC2]">
                    Request new features, print customizations, technical fixes, or billing support.
                  </p>
                </div>
              </div>

              {successBanner && (
                <div
                  role="status"
                  className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs text-emerald-900 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-200"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{successBanner}</span>
                </div>
              )}

              {formError && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-800 dark:border-rose-500/35 dark:bg-rose-500/15 dark:text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="support-category"
                    className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#E2E8F0]"
                  >
                    Category
                  </label>
                  <select
                    id="support-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as SupportTicketCategory)}
                    className="h-10 w-full rounded-xl border border-[#D4D8E8] bg-[#F8FAFF] px-3 text-sm text-[#060B23] focus:border-[#081C5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2F5BFF]/20 dark:border-[#4F75FF]/30 dark:bg-[#05081A] dark:text-[#F8FAFC] dark:focus:border-[#B4F73E]"
                  >
                    {SUPPORT_TICKET_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#E2E8F0]">
                    Priority
                  </label>
                  <div className="grid h-10 grid-cols-2 gap-2">
                    {(['Normal', 'Urgent'] as const).map((level) => {
                      const active = priority === level;
                      return (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setPriority(level)}
                          className={`rounded-xl border text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F5BFF] ${
                            active
                              ? level === 'Urgent'
                                ? 'border-rose-500 bg-rose-50 text-rose-800 dark:border-rose-400 dark:bg-rose-500/20 dark:text-rose-200'
                                : 'border-[#081C5C] bg-[#081C5C] text-white dark:border-[#B4F73E] dark:bg-[#B4F73E] dark:text-[#04071A]'
                              : 'border-[#D4D8E8] bg-[#F8FAFF] text-slate-600 hover:bg-slate-100 dark:border-[#4F75FF]/25 dark:bg-[#05081A] dark:text-[#A3B3D3]'
                          }`}
                        >
                          {level}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <label
                  htmlFor="support-subject"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#E2E8F0]"
                >
                  Subject <span className="text-rose-500">*</span>
                </label>
                <input
                  id="support-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Custom report card format for Matric classes"
                  required
                  className="h-10 w-full rounded-xl border border-[#D4D8E8] bg-[#F8FAFF] px-3.5 text-sm text-[#060B23] placeholder:text-slate-400 focus:border-[#081C5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2F5BFF]/20 dark:border-[#4F75FF]/30 dark:bg-[#05081A] dark:text-[#F8FAFC] dark:placeholder:text-[#6F82A8] dark:focus:border-[#B4F73E]"
                />
              </div>

              <div className="mt-4">
                <label
                  htmlFor="support-description"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-[#E2E8F0]"
                >
                  Request Details <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="support-description"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe any new feature, custom print layout, data import, or technical issue you need help with..."
                  required
                  className="w-full resize-y rounded-xl border border-[#D4D8E8] bg-[#F8FAFF] px-3.5 py-2.5 text-sm text-[#060B23] placeholder:text-slate-400 focus:border-[#081C5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2F5BFF]/20 dark:border-[#4F75FF]/30 dark:bg-[#05081A] dark:text-[#F8FAFC] dark:placeholder:text-[#6F82A8] dark:focus:border-[#B4F73E]"
                />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-[11px] text-slate-500 dark:text-[#889BC2]">
                  Submitted tickets are saved directly to your school thread and reviewed by the
                  platform owner.
                </p>
                <button
                  type="submit"
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#081C5C] px-5 text-xs font-bold text-white transition-colors hover:bg-[#0023BC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635] dark:bg-[#A3E635] dark:text-[#04071A] dark:hover:bg-[#b6f249]"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Submit Request</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DCE4F2] bg-white px-5 py-3.5 shadow-xs dark:border-[#4F75FF]/25 dark:bg-[#0B1437]">
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-[#A3B3D3]">
            <Mail className="h-4 w-4 text-[#081C5C] dark:text-[#A3E635]" />
            <span>
              Official Channel: <strong className="text-[#081C5C] dark:text-white">{SUPPORT_DESK_EMAIL}</strong> ({SUPPORT_DESK_HOURS})
            </span>
          </div>
          <button
            type="button"
            onClick={() => void handleCopyEmail()}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#D4D8E8] bg-[#F8FAFF] px-3 text-xs font-semibold text-[#081C5C] hover:bg-[#EEF2FF] dark:border-[#4F75FF]/30 dark:bg-[#05081A] dark:text-[#A3E635]"
          >
            {emailCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{emailCopied ? 'Copied' : 'Copy Email'}</span>
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#DCE4F2] bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-[#4F75FF]/25 dark:bg-[#0B1437]">
        <div className="flex flex-wrap items-center gap-1.5">
          {(['ALL', 'Open', 'In Progress', 'Resolved'] as const).map((status) => {
            const active = statusFilter === status;
            const label = status === 'ALL' ? `All (${stats.total})` : status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#081C5C] text-white dark:bg-[#A3E635] dark:text-[#04071A]'
                    : 'border border-[#D4D8E8] bg-[#F8FAFF] text-slate-600 hover:bg-slate-100 dark:border-[#4F75FF]/25 dark:bg-[#05081A] dark:text-[#A3B3D3]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {isPlatformSupport && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by priority"
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value as PriorityFilter)}
              className="h-9 rounded-lg border border-[#D4D8E8] bg-[#F8FAFF] px-2.5 text-xs font-medium text-[#060B23] dark:border-[#4F75FF]/30 dark:bg-[#05081A] dark:text-[#F8FAFC]"
            >
              <option value="ALL">All Priorities</option>
              <option value="Urgent">Urgent</option>
              <option value="Normal">Normal</option>
            </select>
            <select
              aria-label="Filter by school"
              value={schoolFilter}
              onChange={(e) => setSchoolFilter(e.target.value)}
              className="h-9 max-w-[220px] rounded-lg border border-[#D4D8E8] bg-[#F8FAFF] px-2.5 text-xs font-medium text-[#060B23] dark:border-[#4F75FF]/30 dark:bg-[#05081A] dark:text-[#F8FAFC]"
            >
              <option value="ALL">All Schools</option>
              {schoolOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Ticket History & Conversation Threads */}
      <div className="space-y-4">
        {filteredTickets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#CBD5E1] bg-white p-10 text-center dark:border-[#4F75FF]/30 dark:bg-[#0B1437]">
            <MessageSquare className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm font-semibold text-[#081C5C] dark:text-[#F8FAFC]">
              No support tickets match the selected filter
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-[#889BC2]">
              {isSchoolSubmitter
                ? 'Submit a new request above whenever your campus needs customizations or help.'
                : 'Adjust the status, priority, or school filter to view other inquiries.'}
            </p>
          </div>
        ) : (
          filteredTickets.map((ticket) => {
            const draftValue = replyDrafts[ticket.id] || '';
            const replyErr = replyErrors[ticket.id];

            return (
              <article
                key={ticket.id}
                className="rounded-2xl border border-[#DCE4F2] bg-white p-5 shadow-xs sm:p-6 dark:border-[#4F75FF]/25 dark:bg-[#0B1437]"
              >
                {/* Ticket Header */}
                <div className="flex flex-col gap-3 border-b border-[#E2E8F0] pb-4 sm:flex-row sm:items-start sm:justify-between dark:border-[#4F75FF]/20">
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 tabular-nums">
                      <span className="rounded-md bg-[#081C5C] px-2 py-0.5 text-[11px] font-bold text-white dark:bg-[#2F5BFF]">
                        {ticket.ticketCode}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_STYLES[ticket.status]}`}
                      >
                        {ticket.status}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${PRIORITY_BADGE_STYLES[ticket.priority]}`}
                      >
                        {ticket.priority}
                      </span>
                      <span className="rounded-md border border-[#DCE4F2] bg-[#F4F7FC] px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-[#4F75FF]/25 dark:bg-[#070B22] dark:text-[#A3B3D3]">
                        {ticket.category}
                      </span>
                    </div>

                    <h3 className="font-display text-base font-bold text-[#060B23] dark:text-[#F8FAFC]">
                      {ticket.subject}
                    </h3>

                    <p className="text-xs text-slate-500 tabular-nums dark:text-[#889BC2]">
                      <strong className="text-slate-700 dark:text-[#E2E8F0]">
                        {ticket.campusName || ticket.schoolName}
                      </strong>{' '}
                      · Submitted by {ticket.submittedByName} ({getSupportAuthorRoleLabel(ticket.submittedByRole)}
                      {ticket.submittedByEmail ? ` · ${ticket.submittedByEmail}` : ''}) ·{' '}
                      {ticket.createdAt}
                    </p>
                  </div>

                  {/* Status Controls */}
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {isPlatformSupport ? (
                      <select
                        aria-label={`Update status for ${ticket.ticketCode}`}
                        value={ticket.status}
                        onChange={(e) =>
                          handleStatusChange(ticket.id, e.target.value as SupportTicketStatus)
                        }
                        className="h-8 rounded-lg border border-[#D4D8E8] bg-[#F8FAFF] px-2.5 text-xs font-semibold text-[#081C5C] focus:border-[#081C5C] focus:outline-none dark:border-[#4F75FF]/35 dark:bg-[#05081A] dark:text-[#A3E635]"
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                      </select>
                    ) : (
                      ticket.status !== 'Resolved' && (
                        <button
                          type="button"
                          onClick={() => handleStatusChange(ticket.id, 'Resolved')}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25 whitespace-nowrap"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Mark Resolved</span>
                        </button>
                      )
                    )}
                  </div>
                </div>

                {/* Original Description */}
                <p className="mt-3.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-[#E2E8F0]">
                  {ticket.description}
                </p>

                {/* Conversation Thread */}
                <div className="mt-5 space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFF] p-4 dark:border-[#4F75FF]/20 dark:bg-[#070B22]">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-[#081C5C] dark:text-[#A3E635]">
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>Support Replies ({ticket.replies.length})</span>
                  </p>

                  {ticket.replies.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-[#889BC2]">
                      No replies yet. Our platform support team will respond here shortly.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {ticket.replies.map((reply) => {
                        const isFromOwner =
                          reply.authorRole === 'SUPER_ADMIN' ||
                          reply.authorRole === 'ASSOCIATE_ADMIN';
                        return (
                          <div
                            key={reply.id}
                            className={`rounded-xl border p-3 text-xs leading-relaxed ${
                              isFromOwner
                                ? 'border-[#C7D2FE] bg-white text-[#060B23] dark:border-[#4F75FF]/35 dark:bg-[#0B1437] dark:text-[#F8FAFC]'
                                : 'border-[#E2E8F0] bg-[#EEF2FF]/60 text-[#060B23] dark:border-[#4F75FF]/20 dark:bg-[#101C4C]/60 dark:text-[#E2E8F0]'
                            }`}
                          >
                            <div className="mb-1 flex flex-wrap items-center justify-between gap-2 tabular-nums">
                              <span className="font-bold text-[#081C5C] dark:text-[#A3E635]">
                                {reply.authorName}{' '}
                                <span className="font-medium text-slate-500 dark:text-[#889BC2]">
                                  · {getSupportAuthorRoleLabel(reply.authorRole)}
                                </span>
                              </span>
                              <span className="text-[11px] text-slate-400 dark:text-[#6F82A8]">
                                {reply.createdAt}
                              </span>
                            </div>
                            <p className="whitespace-pre-wrap">{reply.message}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Inline Reply Box (Platform Support can always reply; Campus submitters can reply while Open / In Progress) */}
                  {(isPlatformSupport || ticket.status !== 'Resolved') && (
                    <div className="mt-3 space-y-2 border-t border-[#E2E8F0] pt-3 dark:border-[#4F75FF]/20">
                      <textarea
                        rows={2}
                        value={draftValue}
                        onChange={(e) => {
                          const val = e.target.value;
                          setReplyDrafts((prev) => ({ ...prev, [ticket.id]: val }));
                          if (replyErrors[ticket.id]) {
                            setReplyErrors((prev) => {
                              const next = { ...prev };
                              delete next[ticket.id];
                              return next;
                            });
                          }
                        }}
                        placeholder={
                          isPlatformSupport
                            ? 'Write an official Identity Support Team reply...'
                            : 'Add a follow-up note or clarification...'
                        }
                        className="w-full resize-y rounded-xl border border-[#D4D8E8] bg-white px-3 py-2 text-xs text-[#060B23] placeholder:text-slate-400 focus:border-[#081C5C] focus:outline-none focus:ring-2 focus:ring-[#2F5BFF]/20 dark:border-[#4F75FF]/30 dark:bg-[#05081A] dark:text-[#F8FAFC] dark:placeholder:text-[#6F82A8]"
                      />
                      {replyErr && (
                        <p className="text-[11px] font-medium text-rose-600 dark:text-rose-400">
                          {replyErr}
                        </p>
                      )}
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => handleSendReply(ticket)}
                          className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#081C5C] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#0023BC] dark:bg-[#A3E635] dark:text-[#04071A] dark:hover:bg-[#b6f249]"
                        >
                          <Send className="h-3 w-3" />
                          <span>{isPlatformSupport ? 'Send Official Reply' : 'Post Follow-Up'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
