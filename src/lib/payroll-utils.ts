import {
  LeaveRequest,
  PAYROLL_MONTH_NAMES,
  formatPKR,
  isLeaveApproved,
  parsePayMonthParts,
  resolveLeavePayType,
} from './types';

export interface ParsedIsoDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

export interface MatchedUnpaidLeave {
  leaveId: string;
  leaveType: string;
  fromDate: string; // original YYYY-MM-DD
  toDate: string; // original YYYY-MM-DD
  overlapFrom: string; // clamped YYYY-MM-DD inside target month
  overlapTo: string; // clamped YYYY-MM-DD inside target month
  daysInTargetMonth: number;
  reason: string;
  reviewNote: string;
}

export interface UnpaidLeaveDeductionResult {
  payMonth: string;
  monthName: string;
  year: number;
  monthIndex: number; // 0..11
  daysInMonth: number;
  baseSalary: number;
  bonus: number;
  otherDeductions: number;
  perDayRate: number;
  unpaidLeaveDays: number;
  unpaidLeaveDeduction: number;
  netPayableSalary: number;
  matchedLeaves: MatchedUnpaidLeave[];
  unpaidLeaveNote: string;
}

/** Parses a YYYY-MM-DD string safely without UTC/local timezone shifts. */
export function parseIsoDateParts(isoDate?: string | null): ParsedIsoDate | null {
  if (typeof isoDate !== 'string') return null;
  const match = isoDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return null;
  const year = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const day = parseInt(match[3], 10);
  if (
    !Number.isFinite(year) ||
    !Number.isFinite(month) ||
    !Number.isFinite(day) ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }
  return { year, month, day };
}

/** Returns exact number of calendar days in a given 0-based month (0=Jan..11=Dec) and year. */
export function getDaysInCalendarMonth(monthIndex: number, year: number): number {
  const safeMonth = Math.min(11, Math.max(0, Math.floor(monthIndex)));
  const safeYear = Number.isFinite(year) ? Math.floor(year) : 2026;
  return new Date(Date.UTC(safeYear, safeMonth + 1, 0)).getUTCDate();
}

/** Maps a month name (e.g. "December") to its 0-based index (11). */
export function parseMonthNameToIndex(monthName: string): number {
  const normalized = (monthName || '').trim().toLowerCase();
  const idx = PAYROLL_MONTH_NAMES.findIndex((m) => m.toLowerCase() === normalized);
  return idx >= 0 ? idx : 11; // Default December
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function toIsoDate(year: number, month1Based: number, day: number): string {
  return `${year}-${pad2(month1Based)}-${pad2(day)}`;
}

function toUtcDayNumber(year: number, month1Based: number, day: number): number {
  return Math.floor(Date.UTC(year, month1Based - 1, day) / 86_400_000);
}

/** Formats YYYY-MM-DD as "12 Dec 2026" without timezone drift. */
export function formatShortDateFromIso(isoDate?: string | null): string {
  const p = parseIsoDateParts(isoDate);
  if (!p) return '—';
  const shortMonth = PAYROLL_MONTH_NAMES[p.month - 1]?.slice(0, 3) ?? '';
  return `${p.day} ${shortMonth} ${p.year}`;
}

/** Formats an overlap date range cleanly for notes/payslips. */
export function formatLeaveDateRange(fromIso: string, toIso: string): string {
  const startLabel = formatShortDateFromIso(fromIso);
  if (fromIso === toIso) return startLabel;
  return `${startLabel} – ${formatShortDateFromIso(toIso)}`;
}

/**
 * Computes exact inclusive overlap between [fromDate, toDate] and a target calendar month/year.
 * Strictly timezone-safe using UTC day arithmetic.
 */
export function getLeaveMonthOverlap(
  fromDate: string,
  toDate: string,
  targetYear: number,
  targetMonthIndex: number // 0..11
): { days: number; overlapFrom: string; overlapTo: string; dayKeys: string[] } {
  const start = parseIsoDateParts(fromDate);
  const end = parseIsoDateParts(toDate);
  if (!start || !end) {
    return { days: 0, overlapFrom: '', overlapTo: '', dayKeys: [] };
  }

  const startDayNum = toUtcDayNumber(start.year, start.month, start.day);
  const endDayNum = toUtcDayNumber(end.year, end.month, end.day);
  if (endDayNum < startDayNum) {
    return { days: 0, overlapFrom: '', overlapTo: '', dayKeys: [] };
  }

  const month1Based = targetMonthIndex + 1;
  const daysInMonth = getDaysInCalendarMonth(targetMonthIndex, targetYear);
  const monthStartNum = toUtcDayNumber(targetYear, month1Based, 1);
  const monthEndNum = toUtcDayNumber(targetYear, month1Based, daysInMonth);

  const clampedStart = Math.max(startDayNum, monthStartNum);
  const clampedEnd = Math.min(endDayNum, monthEndNum);
  if (clampedEnd < clampedStart) {
    return { days: 0, overlapFrom: '', overlapTo: '', dayKeys: [] };
  }

  const dayKeys: string[] = [];
  for (let d = clampedStart; d <= clampedEnd; d += 1) {
    const dt = new Date(d * 86_400_000);
    dayKeys.push(toIsoDate(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate()));
  }

  return {
    days: dayKeys.length,
    overlapFrom: dayKeys[0],
    overlapTo: dayKeys[dayKeys.length - 1],
    dayKeys,
  };
}

/**
 * Calculates an employee's (staff or School Van driver) automatic unpaid leave deduction
 * for the selected billing month/year.
 *
 * Rules:
 * - Only Approved employee leaves with payType === 'UNPAID' are counted.
 * - Pending, Rejected, Student, and Paid approved leaves are strictly ignored.
 * - Leaves spanning month boundaries count ONLY the calendar days inside the target month.
 * - Overlapping approved unpaid leave dates are deduplicated by YYYY-MM-DD key so no day is double-deducted.
 * - Formula:
 *     perDayRate = Math.round(baseSalary / daysInMonth)
 *     unpaidLeaveDeduction = Math.round(perDayRate * unpaidLeaveDays)
 *     netPayableSalary = Math.max(0, baseSalary + bonus - otherDeductions - unpaidLeaveDeduction)
 */
export function calculateEmployeeUnpaidLeaveDeduction(params: {
  employeeId: string;
  employeeName?: string;
  schoolId: string;
  baseSalary: number;
  bonus?: number;
  otherDeductions?: number;
  leaveRequests: LeaveRequest[];
  payMonth: string; // e.g., "December 2026"
}): UnpaidLeaveDeductionResult {
  const { month, year: yearStr } = parsePayMonthParts(params.payMonth);
  const monthIndex = parseMonthNameToIndex(month);
  const year = parseInt(yearStr, 10) || 2026;
  const daysInMonth = getDaysInCalendarMonth(monthIndex, year);

  const safeBase = Math.max(0, Math.round(Number(params.baseSalary) || 0));
  const safeBonus = Math.max(0, Math.round(Number(params.bonus) || 0));
  const safeOtherDeductions = Math.max(0, Math.round(Number(params.otherDeductions) || 0));
  const perDayRate = safeBase > 0 && daysInMonth > 0 ? Math.round(safeBase / daysInMonth) : 0;

  const empNameLower = (params.employeeName ?? '').trim().toLowerCase();
  const seenLeaveIds = new Set<string>();
  const uniqueUnpaidDayKeys = new Set<string>();
  const matchedLeaves: MatchedUnpaidLeave[] = [];

  for (const req of params.leaveRequests) {
    if (!req || seenLeaveIds.has(req.id)) continue;
    if (req.schoolId !== params.schoolId) continue;
    if (req.applicantType !== 'EMPLOYEE') continue;

    const idMatches = Boolean(req.applicantId && req.applicantId === params.employeeId);
    const nameFallbackMatches =
      !req.applicantId &&
      Boolean(empNameLower) &&
      (req.applicantName ?? '').trim().toLowerCase() === empNameLower;
    if (!idMatches && !nameFallbackMatches) continue;

    // Must be Approved AND Unpaid (ignore Pending, Rejected, and Paid leaves)
    if (!isLeaveApproved(req.status)) continue;
    if (resolveLeavePayType(req.status, req.payType, req.applicantType) !== 'UNPAID') continue;

    const overlap = getLeaveMonthOverlap(req.fromDate, req.toDate, year, monthIndex);
    if (overlap.days <= 0) continue;

    seenLeaveIds.add(req.id);
    for (const dayKey of overlap.dayKeys) {
      uniqueUnpaidDayKeys.add(dayKey);
    }

    matchedLeaves.push({
      leaveId: req.id,
      leaveType: req.leaveType,
      fromDate: req.fromDate,
      toDate: req.toDate,
      overlapFrom: overlap.overlapFrom,
      overlapTo: overlap.overlapTo,
      daysInTargetMonth: overlap.days,
      reason: (req.reason || '').trim(),
      reviewNote: (req.reviewNote || '').trim(),
    });
  }

  matchedLeaves.sort((a, b) => a.overlapFrom.localeCompare(b.overlapFrom));

  const unpaidLeaveDays = uniqueUnpaidDayKeys.size;
  const unpaidLeaveDeduction = Math.round(perDayRate * unpaidLeaveDays);
  const netPayableSalary = Math.max(
    0,
    safeBase + safeBonus - safeOtherDeductions - unpaidLeaveDeduction
  );

  let unpaidLeaveNote = '';
  if (unpaidLeaveDays > 0 && matchedLeaves.length > 0) {
    const rangeSummary = matchedLeaves
      .map((l) => formatLeaveDateRange(l.overlapFrom, l.overlapTo))
      .join(', ');
    unpaidLeaveNote = `Unpaid Leave Deduction: ${unpaidLeaveDays} day(s) approved unpaid leave (${rangeSummary}) @ ${formatPKR(
      perDayRate
    )}/day`;
  }

  return {
    payMonth: `${month} ${year}`,
    monthName: month,
    year,
    monthIndex,
    daysInMonth,
    baseSalary: safeBase,
    bonus: safeBonus,
    otherDeductions: safeOtherDeductions,
    perDayRate,
    unpaidLeaveDays,
    unpaidLeaveDeduction,
    netPayableSalary,
    matchedLeaves,
    unpaidLeaveNote,
  };
}
