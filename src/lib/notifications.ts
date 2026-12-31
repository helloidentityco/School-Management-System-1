import {
  LeaveRequest,
  School,
  StaffMember,
  StudentRecord,
  TenantPaymentRecord,
  UserRole,
  formatIsoDateReadable,
  formatPKR,
  getCountdownParts,
  getLeaveDisplayBadge,
  isLeaveApproved,
} from './types';

export const READ_NOTIFICATIONS_STORAGE_KEY = 'educore_read_notifications_v1';
const MAX_STORED_READ_IDS = 500;

export type NotificationCategory = 'payment' | 'trial' | 'leave';
export type NotificationSeverity = 'info' | 'warning' | 'danger' | 'success';

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  severity: NotificationSeverity;
  title: string;
  subtitle: string;
  dateLabel: string;
  timestampMs: number;
  href: string;
}

export interface DeriveNotificationsParams {
  activeRole: UserRole;
  activeSchool: School;
  schools: School[];
  tenantPayments: TenantPaymentRecord[];
  leaveRequests: LeaveRequest[];
  activeLeaveRequests: LeaveRequest[];
  currentUser?: { campusPermissions?: string[] } | null;
  currentStaffMember: StaffMember | null;
  currentStudent: StudentRecord | null;
  nowMs?: number;
}

type ReadNotificationsMap = Record<string, string[]>;

function parseTimestampMs(raw?: string | null, fallbackMs = 0): number {
  if (!raw) return fallbackMs;
  const parsed = Date.parse(raw);
  return Number.isFinite(parsed) ? parsed : fallbackMs;
}

export function formatRelativeDate(
  timestampMs: number,
  isoFallback?: string | null,
  nowMs = Date.now()
): string {
  if (timestampMs > 0) {
    const diffMs = nowMs - timestampMs;
    if (diffMs >= 0) {
      const minutes = Math.floor(diffMs / 60_000);
      if (minutes < 1) return 'Just now';
      if (minutes < 60) return `${minutes}m ago`;
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return `${hours}h ago`;
      const days = Math.floor(hours / 24);
      if (days <= 7) return `${days}d ago`;
    }
  }
  if (isoFallback && /^\d{4}-\d{2}-\d{2}/.test(isoFallback)) {
    return formatIsoDateReadable(isoFallback.slice(0, 10));
  }
  if (timestampMs > 0) {
    return new Date(timestampMs).toLocaleDateString('en-PK', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }
  return 'Recent';
}

export function buildNotificationScopeKey(
  role: UserRole,
  activeSchoolId: string,
  userScopeId: string
): string {
  const campusSegment = role === 'SUPER_ADMIN' ? 'ALL' : activeSchoolId || 'unknown';
  return `${role}::${campusSegment}::${userScopeId || 'default'}`;
}

function readStorageMap(): ReadNotificationsMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(READ_NOTIFICATIONS_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const result: ReadNotificationsMap = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (Array.isArray(value)) {
        result[key] = value.filter((item): item is string => typeof item === 'string');
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function loadReadNotificationIds(scopeKey: string): Set<string> {
  const map = readStorageMap();
  return new Set(map[scopeKey] ?? []);
}

export function saveReadNotificationIds(scopeKey: string, ids: Iterable<string>): void {
  if (typeof window === 'undefined') return;
  try {
    const map = readStorageMap();
    const deduped = Array.from(new Set(ids));
    map[scopeKey] = deduped.slice(-MAX_STORED_READ_IDS);
    window.localStorage.setItem(READ_NOTIFICATIONS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function formatLeaveDays(daysCount: number): string {
  return `${daysCount} ${daysCount === 1 ? 'day' : 'days'}`;
}

function formatLeaveRange(req: LeaveRequest): string {
  if (!req.fromDate) return formatLeaveDays(req.daysCount);
  if (!req.toDate || req.toDate === req.fromDate) {
    return formatIsoDateReadable(req.fromDate);
  }
  return `${formatIsoDateReadable(req.fromDate)} - ${formatIsoDateReadable(req.toDate)}`;
}

/**
 * Derives RBAC-scoped notifications directly from live TenantContext state.
 * Zero mock or hard-coded notifications are injected.
 */
export function deriveNotifications({
  activeRole,
  activeSchool,
  schools,
  tenantPayments,
  leaveRequests,
  activeLeaveRequests,
  currentUser,
  currentStaffMember,
  currentStudent,
  nowMs = Date.now(),
}: DeriveNotificationsParams): AppNotification[] {
  const items: AppNotification[] = [];
  const schoolNameById = new Map<string, string>();
  schools.forEach((s) => schoolNameById.set(s.id, s.name));

  if (activeRole === 'SUPER_ADMIN') {
    // 1. Pending subscription payment requests across all campuses
    for (const pay of tenantPayments) {
      if (pay.status !== 'Pending') continue;
      const campusName = schoolNameById.get(pay.schoolId) ?? 'Campus';
      const refCode = pay.referenceCode || pay.referenceNo;
      const rawDate = pay.submittedAt || pay.paymentDate || pay.paidDate;
      const ts = parseTimestampMs(rawDate, nowMs);
      items.push({
        id: `sa-pay-pending-${pay.id}`,
        category: 'payment',
        severity: 'warning',
        title: `Pending Payment · ${refCode}`,
        subtitle: `${campusName} · ${formatPKR(pay.amount)} via ${pay.method}`,
        dateLabel: formatRelativeDate(ts, rawDate, nowMs),
        timestampMs: ts,
        href: '/dashboard/billing',
      });
    }

    // 2. Expiring or expired 7-day trials across active campuses
    for (const school of schools) {
      if (!school.isActive) continue;
      if (school.subscriptionStatus === 'active') continue;
      const countdown = getCountdownParts(school.trialEndsAt, nowMs);
      const isExpired = school.subscriptionStatus === 'expired' || countdown.isExpired;
      const isExpiringSoon =
        school.subscriptionStatus === 'trial' &&
        !countdown.isExpired &&
        countdown.daysLeftCeil <= 2;

      if (!isExpired && !isExpiringSoon) continue;
      const daysWord = countdown.daysLeftCeil === 1 ? 'day' : 'days';
      const ts = isExpired ? nowMs : parseTimestampMs(school.trialEndsAt, nowMs);
      items.push({
        id: `sa-trial-${isExpired ? 'expired' : 'expiring'}-${school.id}-${school.trialEndsAt.slice(0, 10)}`,
        category: 'trial',
        severity: isExpired ? 'danger' : 'warning',
        title: isExpired
          ? `Trial Expired · ${school.name}`
          : `Trial Ending Soon · ${school.name}`,
        subtitle: isExpired
          ? '7-day trial ended · review campus activation'
          : `${countdown.daysLeftCeil} ${daysWord} left in 7-day free trial`,
        dateLabel: isExpired ? 'Expired' : `${countdown.daysLeftCeil}d left`,
        timestampMs: ts,
        href: '/dashboard/schools',
      });
    }

    // 3. Pending leave requests across campuses
    for (const req of leaveRequests) {
      if (req.status !== 'Pending') continue;
      const campusName = schoolNameById.get(req.schoolId) ?? 'Campus';
      const applicantLabel = req.applicantType === 'EMPLOYEE' ? 'Staff' : 'Student';
      const ts = parseTimestampMs(req.fromDate, 0);
      items.push({
        id: `sa-leave-pending-${req.id}`,
        category: 'leave',
        severity: 'info',
        title: `${applicantLabel} Leave Pending · ${req.applicantName}`,
        subtitle: `${campusName} · ${req.leaveType} (${formatLeaveDays(req.daysCount)})`,
        dateLabel: formatIsoDateReadable(req.fromDate),
        timestampMs: ts,
        href: '/dashboard/leaves',
      });
    }
  } else if (activeRole === 'SCHOOL_ADMIN') {
    // 1. Pending student & staff leave requests for active campus
    for (const req of activeLeaveRequests) {
      if (req.schoolId !== activeSchool.id || req.status !== 'Pending') continue;
      const applicantLabel = req.applicantType === 'EMPLOYEE' ? 'Staff' : 'Student';
      const ts = parseTimestampMs(req.fromDate, 0);
      items.push({
        id: `school-leave-pending-${req.id}`,
        category: 'leave',
        severity: 'info',
        title: `${applicantLabel} Leave Pending · ${req.applicantName}`,
        subtitle: `${req.applicantMeta} · ${req.leaveType} (${formatLeaveDays(req.daysCount)})`,
        dateLabel: formatIsoDateReadable(req.fromDate),
        timestampMs: ts,
        href: '/dashboard/leaves',
      });
    }

    // 2. Own campus subscription payment status updates
    for (const pay of tenantPayments) {
      if (pay.schoolId !== activeSchool.id) continue;
      const refCode = pay.referenceCode || pay.referenceNo;
      const rawDate = pay.reviewedAt || pay.submittedAt || pay.paymentDate || pay.paidDate;
      const ts = parseTimestampMs(rawDate, 0);

      if (pay.status === 'Pending') {
        items.push({
          id: `school-pay-pending-${pay.id}-${pay.submittedAt || pay.paidDate}`,
          category: 'payment',
          severity: 'warning',
          title: `Payment Awaiting Review · ${refCode}`,
          subtitle: `${formatPKR(pay.amount)} via ${pay.method} pending verification`,
          dateLabel: formatRelativeDate(ts, rawDate, nowMs),
          timestampMs: ts,
          href: '/dashboard/billing',
        });
      } else if (pay.status === 'Paid') {
        items.push({
          id: `school-pay-paid-${pay.id}-${pay.reviewedAt || pay.paidDate}`,
          category: 'payment',
          severity: 'success',
          title: `Payment Approved · ${refCode}`,
          subtitle: `${formatPKR(pay.amount)}${pay.planName ? ` · ${pay.planName}` : ' settled'}`,
          dateLabel: formatRelativeDate(ts, rawDate, nowMs),
          timestampMs: ts,
          href: '/dashboard/billing',
        });
      } else if (pay.status === 'Rejected') {
        items.push({
          id: `school-pay-rejected-${pay.id}-${pay.reviewedAt || pay.paidDate}`,
          category: 'payment',
          severity: 'danger',
          title: `Payment Rejected · ${refCode}`,
          subtitle: pay.rejectionReason
            ? `${formatPKR(pay.amount)} · ${pay.rejectionReason}`
            : `${formatPKR(pay.amount)} needs correction and resubmission`,
          dateLabel: formatRelativeDate(ts, rawDate, nowMs),
          timestampMs: ts,
          href: '/dashboard/billing',
        });
      }
    }

    // 3. Trial expiring / expired warning for active campus
    const countdown = getCountdownParts(activeSchool.trialEndsAt, nowMs);
    const isExpired =
      activeSchool.subscriptionStatus === 'expired' ||
      (activeSchool.subscriptionStatus === 'trial' && countdown.isExpired);
    const isExpiringSoon =
      activeSchool.subscriptionStatus === 'trial' &&
      !countdown.isExpired &&
      countdown.daysLeftCeil <= 3;

    if (isExpired || isExpiringSoon) {
      const daysWord = countdown.daysLeftCeil === 1 ? 'day' : 'days';
      items.push({
        id: `school-trial-${isExpired ? 'expired' : 'expiring'}-${activeSchool.id}-${activeSchool.trialEndsAt.slice(0, 10)}`,
        category: 'trial',
        severity: isExpired ? 'danger' : 'warning',
        title: isExpired ? 'Free Trial Expired' : 'Free Trial Ending Soon',
        subtitle: isExpired
          ? `Select a PKR plan to restore full access for ${activeSchool.name}`
          : `${countdown.daysLeftCeil} ${daysWord} left · upgrade to keep full access`,
        dateLabel: isExpired ? 'Expired' : `${countdown.daysLeftCeil}d left`,
        timestampMs: nowMs,
        href: '/dashboard/billing',
      });
    }
  } else if (activeRole === 'SCHOOL_ASSOCIATE_ADMIN') {
    const canManageLeaves = Boolean(currentUser?.campusPermissions?.includes('leaves'));
    if (canManageLeaves) {
      for (const req of activeLeaveRequests) {
        if (req.schoolId !== activeSchool.id || req.status !== 'Pending') continue;
        const applicantLabel = req.applicantType === 'EMPLOYEE' ? 'Staff' : 'Student';
        const ts = parseTimestampMs(req.fromDate, 0);
        items.push({
          id: `staff-leave-pending-${req.id}`,
          category: 'leave',
          severity: 'info',
          title: `${applicantLabel} Leave Pending · ${req.applicantName}`,
          subtitle: `${req.applicantMeta} · ${req.leaveType} (${formatLeaveDays(req.daysCount)})`,
          dateLabel: formatIsoDateReadable(req.fromDate),
          timestampMs: ts,
          href: '/dashboard/leaves',
        });
      }
    } else if (currentStaffMember) {
      for (const req of activeLeaveRequests) {
        if (req.schoolId !== activeSchool.id || req.applicantType !== 'EMPLOYEE') continue;
        const isOwn =
          req.applicantId === currentStaffMember.id ||
          req.applicantName.toLowerCase() === currentStaffMember.name.toLowerCase();
        if (!isOwn) continue;
        const isDecided = isLeaveApproved(req.status) || req.status === 'Rejected';
        if (!isDecided) continue;
        const badge = getLeaveDisplayBadge(req);
        const rawDate = req.reviewedAt || req.fromDate;
        const ts = parseTimestampMs(rawDate, 0);
        items.push({
          id: `associate-leave-${req.status.toLowerCase()}-${req.id}-${req.reviewedAt || req.fromDate}`,
          category: 'leave',
          severity: isLeaveApproved(req.status) ? 'success' : 'danger',
          title: `Leave ${badge} · ${req.leaveType}`,
          subtitle: req.reviewNote
            ? `${formatLeaveRange(req)} · ${req.reviewNote}`
            : `${formatLeaveRange(req)} (${formatLeaveDays(req.daysCount)})`,
          dateLabel: formatRelativeDate(ts, rawDate, nowMs),
          timestampMs: ts,
          href: '/dashboard/leaves',
        });
      }
    }
  } else if (activeRole === 'TEACHER') {
    // Own decided leave requests ONLY (zero other staff leaves, billing, subscription, or payroll alerts)
    if (currentStaffMember) {
      for (const req of activeLeaveRequests) {
        if (req.schoolId !== activeSchool.id || req.applicantType !== 'EMPLOYEE') continue;
        const isOwn =
          req.applicantId === currentStaffMember.id ||
          req.applicantName.toLowerCase() === currentStaffMember.name.toLowerCase();
        if (!isOwn) continue;
        const isDecided = isLeaveApproved(req.status) || req.status === 'Rejected';
        if (!isDecided) continue;

        const badge = getLeaveDisplayBadge(req);
        const rawDate = req.reviewedAt || req.fromDate;
        const ts = parseTimestampMs(rawDate, 0);
        items.push({
          id: `teacher-leave-${req.status.toLowerCase()}-${req.id}-${req.reviewedAt || req.fromDate}`,
          category: 'leave',
          severity: isLeaveApproved(req.status) ? 'success' : 'danger',
          title: `Leave ${badge} · ${req.leaveType}`,
          subtitle: req.reviewNote
            ? `${formatLeaveRange(req)} · ${req.reviewNote}`
            : `${formatLeaveRange(req)} (${formatLeaveDays(req.daysCount)})`,
          dateLabel: formatRelativeDate(ts, rawDate, nowMs),
          timestampMs: ts,
          href: '/dashboard/leaves',
        });
      }
    }
  } else if (activeRole === 'STUDENT_PARENT') {
    // Own student decided leave requests ONLY (zero admin, billing, payroll, or other students' alerts)
    if (currentStudent) {
      for (const req of leaveRequests) {
        if (req.applicantType !== 'STUDENT' || req.applicantId !== currentStudent.id) continue;
        const isDecided = isLeaveApproved(req.status) || req.status === 'Rejected';
        if (!isDecided) continue;

        const rawDate = req.reviewedAt || req.fromDate;
        const ts = parseTimestampMs(rawDate, 0);
        items.push({
          id: `student-leave-${req.status.toLowerCase()}-${req.id}-${req.reviewedAt || req.fromDate}`,
          category: 'leave',
          severity: isLeaveApproved(req.status) ? 'success' : 'danger',
          title: `Leave ${isLeaveApproved(req.status) ? 'Approved' : 'Rejected'} · ${req.leaveType}`,
          subtitle: req.reviewNote
            ? `${formatLeaveRange(req)} · ${req.reviewNote}`
            : `${formatLeaveRange(req)} (${formatLeaveDays(req.daysCount)})`,
          dateLabel: formatRelativeDate(ts, rawDate, nowMs),
          timestampMs: ts,
          href: '/dashboard/leaves',
        });
      }
    }
  }

  return items.sort((a, b) => b.timestampMs - a.timestampMs);
}
