import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  CalendarDays,
  CheckCheck,
  CheckCircle2,
  Clock,
  CreditCard,
} from 'lucide-react';
import { useTenant } from '../../context/TenantContext';
import {
  AppNotification,
  buildNotificationScopeKey,
  deriveNotifications,
  loadReadNotificationIds,
  saveReadNotificationIds,
} from '../../lib/notifications';

function renderNotificationIcon(item: AppNotification) {
  if (item.category === 'payment') {
    return <CreditCard className="h-4 w-4" />;
  }
  if (item.category === 'trial') {
    return item.severity === 'danger' ? (
      <AlertTriangle className="h-4 w-4" />
    ) : (
      <Clock className="h-4 w-4" />
    );
  }
  return <CalendarDays className="h-4 w-4" />;
}

function getIconToneClasses(severity: AppNotification['severity']): string {
  if (severity === 'success') {
    return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300';
  }
  if (severity === 'danger') {
    return 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300';
  }
  if (severity === 'warning') {
    return 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300';
  }
  return 'bg-[#EEF2FF] text-[#0023BC] dark:bg-[#0023BC]/25 dark:text-[#93AEFF]';
}

export function NotificationBell() {
  const {
    activeRole,
    activeSchool,
    schools,
    tenantPayments,
    leaveRequests,
    activeLeaveRequests,
    currentUser,
    currentStaffMember,
    currentStudent,
  } = useTenant();
  const navigate = useNavigate();

  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const userScopeId = useMemo(() => {
    if (activeRole === 'STUDENT_PARENT') {
      return currentStudent?.id ?? currentUser?.email ?? 'student';
    }
    if (activeRole === 'TEACHER') {
      return currentStaffMember?.id ?? currentUser?.email ?? 'teacher';
    }
    return currentUser?.email ?? activeRole;
  }, [activeRole, currentStudent?.id, currentStaffMember?.id, currentUser?.email]);

  const scopeKey = useMemo(
    () => buildNotificationScopeKey(activeRole, activeSchool.id, userScopeId),
    [activeRole, activeSchool.id, userScopeId]
  );

  const [readIds, setReadIds] = useState<Set<string>>(() =>
    loadReadNotificationIds(scopeKey)
  );

  useEffect(() => {
    setReadIds(loadReadNotificationIds(scopeKey));
    setOpen(false);
  }, [scopeKey]);

  const notifications = useMemo(
    () =>
      deriveNotifications({
        activeRole,
        activeSchool,
        schools,
        tenantPayments,
        leaveRequests,
        activeLeaveRequests,
        currentUser,
        currentStaffMember,
        currentStudent,
      }),
    [
      activeRole,
      activeSchool,
      schools,
      tenantPayments,
      leaveRequests,
      activeLeaveRequests,
      currentUser,
      currentStaffMember,
      currentStudent,
    ]
  );

  const unreadCount = useMemo(
    () => notifications.reduce((count, item) => count + (readIds.has(item.id) ? 0 : 1), 0),
    [notifications, readIds]
  );

  const markAsRead = useCallback(
    (id: string) => {
      setReadIds((prev) => {
        if (prev.has(id)) return prev;
        const next = new Set(prev);
        next.add(id);
        saveReadNotificationIds(scopeKey, next);
        return next;
      });
    },
    [scopeKey]
  );

  const handleMarkAllAsRead = useCallback(() => {
    if (notifications.length === 0) return;
    setReadIds((prev) => {
      const next = new Set(prev);
      notifications.forEach((n) => next.add(n.id));
      saveReadNotificationIds(scopeKey, next);
      return next;
    });
  }, [notifications, scopeKey]);

  const handleItemClick = useCallback(
    (item: AppNotification) => {
      markAsRead(item.id);
      setOpen(false);
      navigate(item.href);
    },
    [markAsRead, navigate]
  );

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const badgeLabel = unreadCount > 9 ? '9+' : String(unreadCount);

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={
          unreadCount > 0
            ? `Notifications (${unreadCount} unread)`
            : 'Notifications'
        }
        aria-expanded={open}
        aria-haspopup="dialog"
        className={`relative inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0023BC]/35 ${
          open
            ? 'border-[#0023BC] bg-[#EEF2FF] text-[#0023BC] dark:border-[#B8F00F] dark:bg-[#0023BC]/30 dark:text-[#B8F00F]'
            : 'border-[#D4D8E8] bg-white text-slate-600 hover:bg-[#F4F6FC] hover:text-[#0023BC] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
        }`}
      >
        <Bell className="h-[18px] w-[18px]" />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -right-1.5 -top-1.5 inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#0023BC] px-1 text-[10px] font-bold leading-none tabular-nums text-white ring-2 ring-white dark:bg-[#B8F00F] dark:text-[#000000] dark:ring-slate-900"
          >
            {badgeLabel}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40 bg-[#000000]/25 backdrop-blur-[1px] sm:hidden"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-label="Notifications panel"
            className="fixed inset-x-3 top-[60px] z-50 flex max-h-[75dvh] flex-col overflow-hidden rounded-2xl border border-[#D4D8E8] bg-white shadow-xl shadow-slate-900/15 sm:absolute sm:inset-x-auto sm:right-0 sm:top-11 sm:w-[380px] sm:max-h-[460px] dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/40"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#D4D8E8] bg-[#F4F6FC] px-4 py-3 dark:border-slate-700 dark:bg-slate-800/80">
              <div className="flex min-w-0 items-center gap-2">
                <h2 className="truncate text-sm font-bold text-[#000000] dark:text-white">
                  Notifications
                </h2>
                {unreadCount > 0 && (
                  <span className="inline-flex shrink-0 items-center rounded-full bg-[#EEF2FF] px-2 py-0.5 text-[10px] font-bold tabular-nums text-[#0023BC] whitespace-nowrap dark:bg-[#B8F00F]/20 dark:text-[#B8F00F]">
                    {unreadCount} unread
                  </span>
                )}
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllAsRead}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold text-[#0023BC] transition-colors hover:bg-[#EEF2FF] whitespace-nowrap dark:text-[#B8F00F] dark:hover:bg-slate-700"
                >
                  <CheckCheck className="h-3.5 w-3.5 shrink-0" />
                  <span>Mark all read</span>
                </button>
              )}
            </div>

            {/* Scrollable List */}
            {notifications.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-bold text-[#000000] dark:text-white">
                  You're all caught up!
                </p>
                <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                  No new alerts for your current role and campus.
                </p>
              </div>
            ) : (
              <ul className="flex-1 divide-y divide-[#D4D8E8]/70 overflow-y-auto overscroll-y-contain sm:max-h-[380px] dark:divide-slate-800">
              {notifications.map((item) => {
                const isUnread = !readIds.has(item.id);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleItemClick(item)}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0023BC]/35 ${
                        isUnread
                          ? 'bg-[#EEF2FF]/65 hover:bg-[#EEF2FF] dark:bg-[#0023BC]/15 dark:hover:bg-[#0023BC]/25'
                          : 'bg-white hover:bg-[#F4F6FC] dark:bg-slate-900 dark:hover:bg-slate-800/70'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${getIconToneClasses(
                          item.severity
                        )}`}
                      >
                        {renderNotificationIcon(item)}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={`truncate text-xs ${
                              isUnread
                                ? 'font-bold text-[#000000] dark:text-white'
                                : 'font-semibold text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {item.title}
                          </p>
                          <span className="shrink-0 text-[10px] font-medium text-[#64748B] dark:text-slate-400">
                            {item.dateLabel}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-1 text-[11px] text-[#64748B] dark:text-slate-400">
                          {item.subtitle}
                        </p>
                      </div>

                      <span
                        aria-hidden="true"
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full transition-opacity ${
                          isUnread
                            ? 'bg-[#0023BC] opacity-100 dark:bg-[#B8F00F]'
                            : 'opacity-0'
                        }`}
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          </div>
        </>
      )}
    </div>
  );
}
