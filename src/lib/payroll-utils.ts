import {
  DriverPayslipRecord,
  EmployeeAttendanceRecord,
  LeaveRequest,
  PAYROLL_MONTH_NAMES,
  StaffPayslipRecord,
  formatPKR,
  isLeaveApproved,
  parsePayMonthParts,
  resolveLeavePayType,
} from './types';
import {
  getEmployeeMonthlyLateSummary,
  normalizeGraceMinutes,
  normalizeShiftStartTime,
} from './attendance-utils';

export type LeaveBreakdownCategory = 'Paid' | 'Unpaid' | 'Pending';

export interface EmployeeMonthlyLeaveDetail {
  leaveId: string;
  leaveType: string;
  type: LeaveBreakdownCategory;
  startDate: string; // clamped YYYY-MM-DD inside selected month
  endDate: string; // clamped YYYY-MM-DD inside selected month
  originalFromDate: string;
  originalToDate: string;
  daysInMonth: number;
  reason: string;
  reviewNote: string;
  status: LeaveRequest['status'];
}

export interface EmployeeMonthlyLeaveBreakdown {
  staffId: string;
  monthKey: string; // YYYY-MM
  payMonth: string; // e.g., "December 2026"
  daysInCalendarMonth: number;
  perDayRate: number;
  shiftStartTime: string; // HH:mm PKT
  graceMinutes: number;
  totalLeaveDays: number; // paidLeaveDays + unpaidLeaveDays
  paidLeaveDays: number;
  unpaidLeaveDays: number;
  pendingLeaveDays: number;
  absentOffDays: number;
  /** Raw distinct dates marked Late or past shiftStartTime + graceMinutes in this month. */
  lateCount: number;
  /** Cumulative converted absents from lates: Math.floor(lateCount / 3). */
  lateConvertedAbsents: number;
  /** Remainder lates toward the next converted absent: lateCount % 3. */
  remainingLates: number;
  /** Additional lates needed to convert into the next absent (1..3). */
  latesUntilNextAbsent: number;
  lateDates: string[];
  lateDetails: Array<{
    date: string;
    checkInTime?: string;
    lateMinutes: number;
    manualOverride?: boolean;
    remarks?: string;
  }>;
  /** Effective unpaid reference days including converted absents (unpaidLeaveDays + lateConvertedAbsents). */
  effectiveReferenceUnpaidDays: number;
  totalOffDays: number; // paidLeaveDays + unpaidLeaveDays + absentOffDays + lateConvertedAbsents
  leaveDetails: EmployeeMonthlyLeaveDetail[];
  absentDates: string[]; // YYYY-MM-DD marked Absent without overlapping approved leave
  /** Reference PKR amount from approved unpaid leaves alone (NOT auto-deducted). */
  unpaidLeaveSuggestedAmount: number;
  /** Reference PKR amount from cumulative late-converted absents (NOT auto-deducted). */
  suggestedLateDeduction: number;
  /** Calculated total reference/suggested PKR amount (unpaid leaves + late-converted absents, NOT auto-deducted). */
  suggestedLeaveDeduction: number;
  /** Alias kept equal to suggestedLeaveDeduction for backward compatibility. */
  unpaidDeductionAmount: number;
}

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
  medicalAllowance: number;
  bonus: number;
  pfDeduction: number;
  otherDeductions: number;
  grossEarnings: number;
  totalDeductions: number;
  perDayRate: number;
  unpaidLeaveDays: number;
  /** Reference/suggested PKR amount from approved unpaid leaves (never auto-deducted). */
  suggestedLeaveDeduction: number;
  /** Effective applied PKR leave deduction used in netPayableSalary (defaults to 0). */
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
  medicalAllowance?: number;
  bonus?: number;
  pfDeduction?: number;
  otherDeductions?: number;
  /** Explicit school-applied PKR leave deduction override. Defaults to 0 (no auto-deduction). */
  appliedLeaveDeduction?: number;
  leaveRequests: LeaveRequest[];
  payMonth: string; // e.g., "December 2026"
}): UnpaidLeaveDeductionResult {
  const { month, year: yearStr } = parsePayMonthParts(params.payMonth);
  const monthIndex = parseMonthNameToIndex(month);
  const year = parseInt(yearStr, 10) || 2026;
  const daysInMonth = getDaysInCalendarMonth(monthIndex, year);

  const safeBase = Math.max(0, Math.round(Number(params.baseSalary) || 0));
  const safeMedical = Math.max(0, Math.round(Number(params.medicalAllowance) || 0));
  const safeBonus = Math.max(0, Math.round(Number(params.bonus) || 0));
  const safePf = Math.max(0, Math.round(Number(params.pfDeduction) || 0));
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
  const suggestedLeaveDeduction = Math.round(perDayRate * unpaidLeaveDays);
  const appliedLeaveDeduction =
    params.appliedLeaveDeduction !== undefined
      ? Math.max(0, Math.round(Number(params.appliedLeaveDeduction) || 0))
      : 0;
  const grossEarnings = safeBase + safeMedical + safeBonus;
  const totalDeductions = safePf + appliedLeaveDeduction + safeOtherDeductions;
  const netPayableSalary = Math.max(0, grossEarnings - totalDeductions);

  let unpaidLeaveNote = '';
  if (unpaidLeaveDays > 0 && matchedLeaves.length > 0) {
    const rangeSummary = matchedLeaves
      .map((l) => formatLeaveDateRange(l.overlapFrom, l.overlapTo))
      .join(', ');
    unpaidLeaveNote = `Suggested (Reference): ${unpaidLeaveDays} day(s) approved unpaid leave (${rangeSummary}) @ ${formatPKR(
      perDayRate
    )}/day = ${formatPKR(suggestedLeaveDeduction)}`;
  }

  return {
    payMonth: `${month} ${year}`,
    monthName: month,
    year,
    monthIndex,
    daysInMonth,
    baseSalary: safeBase,
    medicalAllowance: safeMedical,
    bonus: safeBonus,
    pfDeduction: safePf,
    otherDeductions: safeOtherDeductions,
    grossEarnings,
    totalDeductions,
    perDayRate,
    unpaidLeaveDays,
    suggestedLeaveDeduction,
    unpaidLeaveDeduction: appliedLeaveDeduction,
    netPayableSalary,
    matchedLeaves,
    unpaidLeaveNote,
  };
}

/** Shared Provident Fund (PF) quick-calc percentage presets (plus manual 0% waiver). */
export const PF_QUICK_CALC_PERCENTS = [1, 2, 3] as const;

/** Quick-calc helper returning a safe non-negative rounded PKR percentage of base salary (e.g., 1%, 2%, 3% for PF). */
export function calculatePercentageAmount(baseSalary: number, percent: number): number {
  const safeBase = Math.max(0, Number(baseSalary) || 0);
  const safePercent = Math.max(0, Number(percent) || 0);
  return Math.max(0, Math.round((safeBase * safePercent) / 100));
}

export interface PfLedgerEntry {
  id: string;
  monthKey: string; // YYYY-MM
  payMonth: string; // e.g., "December 2026"
  pfAmount: number; // Strictly rounded non-negative PKR
  baseSalary: number;
  netSalary: number;
  status: 'PAID' | 'PENDING';
  paidDate?: string;
  remarks?: string;
}

export interface EmployeeCumulativePfLedger {
  employeeId: string;
  totalAccumulatedPf: number;
  paidMonthsPfTotal: number;
  pendingMonthsPfTotal: number;
  /** Number of saved months where PF amount is strictly greater than 0. */
  monthsCount: number;
  /** Total number of persisted payroll records for this employee (including PF = 0). */
  totalSavedMonthsCount: number;
  /** Saved payroll months whose disbursement status is still PENDING. */
  pendingSalaryMonths: PfLedgerEntry[];
  /** Sum of netSalary across all PENDING payroll months. */
  pendingSalaryTotal: number;
  /** Chronological (oldest → newest) month-by-month breakdown. */
  entries: PfLedgerEntry[];
}

/**
 * Pure, read-only cumulative all-time Provident Fund (PF) ledger aggregator.
 * Safely reads persisted StaffPayslipRecord / DriverPayslipRecord arrays from
 * `educore_saas_phase1_state_v1` without mutating any record.
 * Handles legacy records missing PF/netSalary fields safely (`?? 0`, NaN-safe).
 */
export function computeEmployeeCumulativePfLedger(
  employeeId: string,
  payrollRecords: ReadonlyArray<StaffPayslipRecord | DriverPayslipRecord | Record<string, unknown>> | null | undefined,
  options?: { schoolId?: string }
): EmployeeCumulativePfLedger {
  const empty: EmployeeCumulativePfLedger = {
    employeeId: employeeId || '',
    totalAccumulatedPf: 0,
    paidMonthsPfTotal: 0,
    pendingMonthsPfTotal: 0,
    monthsCount: 0,
    totalSavedMonthsCount: 0,
    pendingSalaryMonths: [],
    pendingSalaryTotal: 0,
    entries: [],
  };

  if (!employeeId || !Array.isArray(payrollRecords) || payrollRecords.length === 0) {
    return empty;
  }

  const byMonthKey = new Map<string, PfLedgerEntry>();

  for (const item of payrollRecords) {
    if (!item || typeof item !== 'object') continue;
    const raw = item as Record<string, unknown>;
    const recordEmployeeId =
      typeof raw.staffId === 'string'
        ? raw.staffId
        : typeof raw.driverId === 'string'
        ? raw.driverId
        : '';
    if (recordEmployeeId !== employeeId) continue;

    if (options?.schoolId && typeof raw.schoolId === 'string' && raw.schoolId !== options.schoolId) {
      continue;
    }

    const payMonthRaw = typeof raw.payMonth === 'string' ? raw.payMonth.trim() : '';
    const monthKey = payMonthRaw ? payMonthToKey(payMonthRaw) : '';
    if (!monthKey) continue;

    // Support both canonical `pfDeduction` and any legacy `providentFund` field safely
    const rawPf = raw.pfDeduction ?? raw.providentFund ?? 0;
    const pfNumeric = Number(rawPf);
    const pfAmount = Number.isFinite(pfNumeric) ? Math.max(0, Math.round(pfNumeric)) : 0;

    const baseNumeric = Number(raw.baseSalary ?? 0);
    const baseSalary = Number.isFinite(baseNumeric) ? Math.max(0, Math.round(baseNumeric)) : 0;

    const medicalNumeric = Number(raw.medicalAllowance ?? 0);
    const medicalAllowance = Number.isFinite(medicalNumeric) ? Math.max(0, Math.round(medicalNumeric)) : 0;

    const bonusNumeric = Number(raw.bonus ?? 0);
    const bonus = Number.isFinite(bonusNumeric) ? Math.max(0, Math.round(bonusNumeric)) : 0;

    const otherDedNumeric = Number(raw.deductions ?? 0);
    const otherDeductions = Number.isFinite(otherDedNumeric) ? Math.max(0, Math.round(otherDedNumeric)) : 0;

    const leaveDedNumeric = Number(raw.unpaidLeaveDeduction ?? 0);
    const leaveDeduction = Number.isFinite(leaveDedNumeric) ? Math.max(0, Math.round(leaveDedNumeric)) : 0;

    const savedNetNumeric = Number(raw.netSalary);
    const netSalary =
      raw.netSalary !== undefined && raw.netSalary !== null && Number.isFinite(savedNetNumeric)
        ? Math.max(0, Math.round(savedNetNumeric))
        : Math.max(0, baseSalary + medicalAllowance + bonus - (pfAmount + otherDeductions + leaveDeduction));

    const status: 'PAID' | 'PENDING' =
      String(raw.status ?? 'PENDING').toUpperCase() === 'PAID' ? 'PAID' : 'PENDING';

    const paidDate =
      typeof raw.paidAt === 'string' && raw.paidAt.trim()
        ? raw.paidAt.trim()
        : typeof raw.paidDate === 'string' && raw.paidDate.trim()
        ? raw.paidDate.trim()
        : undefined;

    const remarks =
      typeof raw.remarks === 'string' && raw.remarks.trim() ? raw.remarks.trim() : undefined;

    const id = typeof raw.id === 'string' && raw.id ? raw.id : `${employeeId}-${monthKey}`;

    byMonthKey.set(monthKey, {
      id,
      monthKey,
      payMonth: payMonthRaw,
      pfAmount,
      baseSalary,
      netSalary,
      status,
      paidDate,
      remarks,
    });
  }

  const entries = Array.from(byMonthKey.values()).sort((a, b) =>
    a.monthKey.localeCompare(b.monthKey)
  );

  let totalAccumulatedPf = 0;
  let paidMonthsPfTotal = 0;
  let pendingMonthsPfTotal = 0;
  let monthsCount = 0;
  let pendingSalaryTotal = 0;
  const pendingSalaryMonths: PfLedgerEntry[] = [];

  for (const entry of entries) {
    totalAccumulatedPf += entry.pfAmount;
    if (entry.pfAmount > 0) monthsCount += 1;
    if (entry.status === 'PAID') {
      paidMonthsPfTotal += entry.pfAmount;
    } else {
      pendingMonthsPfTotal += entry.pfAmount;
      pendingSalaryMonths.push(entry);
      pendingSalaryTotal += entry.netSalary;
    }
  }

  return {
    employeeId,
    totalAccumulatedPf: Math.round(totalAccumulatedPf),
    paidMonthsPfTotal: Math.round(paidMonthsPfTotal),
    pendingMonthsPfTotal: Math.round(pendingMonthsPfTotal),
    monthsCount,
    totalSavedMonthsCount: entries.length,
    pendingSalaryMonths,
    pendingSalaryTotal: Math.round(pendingSalaryTotal),
    entries,
  };
}


export interface DailySalaryReference {
  monthKey: string; // YYYY-MM
  daysInMonth: number;
  perDayRate: number;
  elapsedDays: number;
  dailyEarnedReference: number;
  asOfDateIso: string; // YYYY-MM-DD in Asia/Karachi PKT
  isCurrentMonth: boolean;
  isPastMonth: boolean;
  isFutureMonth: boolean;
}

/** Returns current calendar date (YYYY-MM-DD) strictly in Asia/Karachi (PKT, UTC+5). */
export function getKarachiTodayIsoDate(date: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = formatter.formatToParts(date);
  const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const m = parts.find((p) => p.type === 'month')?.value ?? '12';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}-${m}-${d}`;
}

/**
 * Pure daily salary reference calculator (strictly non-automatic).
 * Computes rounded PKR per-day rate and earned-to-date reference using Asia/Karachi (PKT) elapsed days.
 */
export function computeDailySalaryReference(
  baseSalary: number,
  monthKey: string,
  referenceTodayIso?: string
): DailySalaryReference {
  const safeBase = Math.max(0, Math.round(Number(baseSalary) || 0));
  const keyMatch = (monthKey || '').trim().match(/^(\d{4})-(\d{2})$/);
  let year = 2026;
  let monthIndex = 11;
  if (keyMatch) {
    year = parseInt(keyMatch[1], 10);
    monthIndex = Math.min(11, Math.max(0, parseInt(keyMatch[2], 10) - 1));
  } else {
    const parsed = parsePayMonthParts(monthKey);
    monthIndex = parseMonthNameToIndex(parsed.month);
    year = parseInt(parsed.year, 10) || 2026;
  }

  const normalizedMonthKey = `${year}-${pad2(monthIndex + 1)}`;
  const daysInMonth = getDaysInCalendarMonth(monthIndex, year);
  const perDayRate = safeBase > 0 && daysInMonth > 0 ? Math.round(safeBase / daysInMonth) : 0;

  const asOfDateIso = referenceTodayIso && parseIsoDateParts(referenceTodayIso)
    ? referenceTodayIso.slice(0, 10)
    : getKarachiTodayIsoDate();
  const todayMonthKey = asOfDateIso.slice(0, 7);
  const todayDay = parseIsoDateParts(asOfDateIso)?.day ?? 1;

  const isPastMonth = normalizedMonthKey < todayMonthKey;
  const isFutureMonth = normalizedMonthKey > todayMonthKey;
  const isCurrentMonth = normalizedMonthKey === todayMonthKey;

  const elapsedDays = isPastMonth
    ? daysInMonth
    : isFutureMonth
    ? 0
    : Math.min(daysInMonth, Math.max(0, todayDay));

  const dailyEarnedReference =
    elapsedDays === daysInMonth ? safeBase : Math.round(perDayRate * elapsedDays);

  return {
    monthKey: normalizedMonthKey,
    daysInMonth,
    perDayRate,
    elapsedDays,
    dailyEarnedReference,
    asOfDateIso,
    isCurrentMonth,
    isPastMonth,
    isFutureMonth,
  };
}

/** Converts a month name ("December") and year ("2026") to a canonical "YYYY-MM" key. */
export function toMonthKey(monthName: string, year: string | number): string {
  const monthIndex = parseMonthNameToIndex(monthName);
  const parsedYear = parseInt(String(year), 10) || 2026;
  return `${parsedYear}-${pad2(monthIndex + 1)}`;
}

/** Converts a pay month label ("December 2026") to a canonical "YYYY-MM" key. */
export function payMonthToKey(payMonth: string): string {
  const { month, year } = parsePayMonthParts(payMonth);
  return toMonthKey(month, year);
}

/** Builds a stable per-campus, per-month, per-employee leave deduction override key. */
export function buildLeaveDeductionKey(
  schoolId: string,
  monthKey: string,
  employeeId: string
): string {
  return `${schoolId}:${monthKey}:${employeeId}`;
}

/** Formats non-negative numeric input with thousand commas (zero currency symbol). */
export function formatCommaNumberInput(value: string | number): string {
  const digits = String(value ?? '').replace(/\D/g, '');
  if (!digits) return '';
  const num = parseInt(digits, 10);
  if (!Number.isFinite(num)) return '';
  return num.toLocaleString('en-US');
}

/** Parses a possibly comma-formatted numeric string into a safe non-negative integer. */
export function parseNumericAmount(raw: string | number | undefined): number {
  if (typeof raw === 'number') {
    return Number.isFinite(raw) ? Math.max(0, Math.round(raw)) : 0;
  }
  const digits = String(raw ?? '').replace(/\D/g, '');
  if (!digits) return 0;
  const parsed = parseInt(digits, 10);
  return Number.isFinite(parsed) ? Math.max(0, parsed) : 0;
}

/**
 * Pure, deterministic monthly leave & off-day breakdown for any employee (staff or School Van driver).
 *
 * Rules:
 * - Cross-month leave ranges count ONLY the calendar days falling inside the selected YYYY-MM month.
 * - Priority deduplication prevents double-counting overlapping dates:
 *     Unpaid Approved > Paid Approved > Pending (awareness only, never deducted)
 * - Attendance records marked 'Absent' are excluded if that date already falls on an approved leave.
 * - `unpaidDeductionAmount` strictly uses the existing formula:
 *     perDayRate = Math.round(baseSalary / daysInCalendarMonth)
 *     unpaidDeductionAmount = Math.round(perDayRate * unpaidLeaveDays)
 */
export function getEmployeeMonthlyLeaveBreakdown(
  staffId: string,
  monthKey: string,
  leaves: LeaveRequest[],
  attendanceRecords: EmployeeAttendanceRecord[],
  baseSalary: number,
  options?: {
    schoolId?: string;
    employeeName?: string;
    shiftStartTime?: string | null;
    graceMinutes?: number | null;
  }
): EmployeeMonthlyLeaveBreakdown {
  let year = 2026;
  let monthIndex = 11; // 0-based

  const keyMatch = (monthKey || '').trim().match(/^(\d{4})-(\d{2})$/);
  if (keyMatch) {
    year = parseInt(keyMatch[1], 10);
    const m1 = parseInt(keyMatch[2], 10);
    monthIndex = Math.min(11, Math.max(0, m1 - 1));
  } else {
    const parsed = parsePayMonthParts(monthKey);
    monthIndex = parseMonthNameToIndex(parsed.month);
    year = parseInt(parsed.year, 10) || 2026;
  }

  const normalizedMonthKey = `${year}-${pad2(monthIndex + 1)}`;
  const monthName = PAYROLL_MONTH_NAMES[monthIndex] ?? 'December';
  const daysInCalendarMonth = getDaysInCalendarMonth(monthIndex, year);
  const safeBase = Math.max(0, Math.round(Number(baseSalary) || 0));
  const perDayRate =
    safeBase > 0 && daysInCalendarMonth > 0
      ? Math.round(safeBase / daysInCalendarMonth)
      : 0;

  const empNameLower = (options?.employeeName ?? '').trim().toLowerCase();
  const seenLeaveIds = new Set<string>();

  const unpaidDayKeys = new Set<string>();
  const paidDayKeys = new Set<string>();
  const pendingDayKeys = new Set<string>();
  const leaveDetails: EmployeeMonthlyLeaveDetail[] = [];

  for (const req of leaves) {
    if (!req || seenLeaveIds.has(req.id)) continue;
    if (options?.schoolId && req.schoolId !== options.schoolId) continue;
    if (req.applicantType !== 'EMPLOYEE') continue;

    const idMatches = Boolean(req.applicantId && req.applicantId === staffId);
    const nameFallbackMatches =
      !req.applicantId &&
      Boolean(empNameLower) &&
      (req.applicantName ?? '').trim().toLowerCase() === empNameLower;
    if (!idMatches && !nameFallbackMatches) continue;

    let category: LeaveBreakdownCategory | null = null;
    if (isLeaveApproved(req.status)) {
      const payType = resolveLeavePayType(req.status, req.payType, req.applicantType);
      category = payType === 'UNPAID' ? 'Unpaid' : 'Paid';
    } else if (req.status === 'Pending') {
      category = 'Pending';
    } else {
      // Ignore Rejected leaves
      continue;
    }

    const overlap = getLeaveMonthOverlap(req.fromDate, req.toDate, year, monthIndex);
    if (overlap.days <= 0) continue;

    seenLeaveIds.add(req.id);
    for (const dayKey of overlap.dayKeys) {
      if (category === 'Unpaid') {
        unpaidDayKeys.add(dayKey);
      } else if (category === 'Paid') {
        paidDayKeys.add(dayKey);
      } else {
        pendingDayKeys.add(dayKey);
      }
    }

    leaveDetails.push({
      leaveId: req.id,
      leaveType: req.leaveType,
      type: category,
      startDate: overlap.overlapFrom,
      endDate: overlap.overlapTo,
      originalFromDate: req.fromDate,
      originalToDate: req.toDate,
      daysInMonth: overlap.days,
      reason: (req.reason || '').trim(),
      reviewNote: (req.reviewNote || '').trim(),
      status: req.status,
    });
  }

  // Deduplicate across categories with priority: Unpaid > Paid > Pending
  for (const dayKey of unpaidDayKeys) {
    paidDayKeys.delete(dayKey);
    pendingDayKeys.delete(dayKey);
  }
  for (const dayKey of paidDayKeys) {
    pendingDayKeys.delete(dayKey);
  }

  const approvedAllDayKeys = new Set<string>([...unpaidDayKeys, ...paidDayKeys]);

  // Distinct absent/off dates from attendance records NOT already covered by an approved leave
  const absentDateSet = new Set<string>();
  for (const rec of attendanceRecords) {
    if (!rec || rec.staffId !== staffId) continue;
    if (options?.schoolId && rec.schoolId !== options.schoolId) continue;
    if (rec.status !== 'Absent') continue;

    const parsedDate = parseIsoDateParts(rec.date);
    if (!parsedDate) continue;
    const dateIso = toIsoDate(parsedDate.year, parsedDate.month, parsedDate.day);
    if (!dateIso.startsWith(`${normalizedMonthKey}-`)) continue;
    if (approvedAllDayKeys.has(dateIso)) continue;

    absentDateSet.add(dateIso);
  }

  const shiftStartTime = normalizeShiftStartTime(options?.shiftStartTime);
  const graceMinutes = normalizeGraceMinutes(options?.graceMinutes);

  // Exclude approved leave dates and explicit Absent dates from late counting so no day is double-counted
  const excludedLateDates = new Set<string>([...approvedAllDayKeys, ...absentDateSet]);
  const lateSummary = getEmployeeMonthlyLateSummary(staffId, normalizedMonthKey, attendanceRecords, {
    schoolId: options?.schoolId,
    shiftStartTime,
    graceMinutes,
    excludedDates: excludedLateDates,
  });

  const absentDates = Array.from(absentDateSet).sort((a, b) => a.localeCompare(b));
  leaveDetails.sort((a, b) => a.startDate.localeCompare(b.startDate));

  const paidLeaveDays = paidDayKeys.size;
  const unpaidLeaveDays = unpaidDayKeys.size;
  const pendingLeaveDays = pendingDayKeys.size;
  const absentOffDays = absentDates.length;
  const totalLeaveDays = paidLeaveDays + unpaidLeaveDays;
  const lateConvertedAbsents = lateSummary.lateConvertedAbsents;
  const effectiveReferenceUnpaidDays = unpaidLeaveDays + lateConvertedAbsents;
  const totalOffDays = totalLeaveDays + absentOffDays + lateConvertedAbsents;
  const unpaidLeaveSuggestedAmount = Math.round(perDayRate * unpaidLeaveDays);
  const suggestedLateDeduction = Math.round(perDayRate * lateConvertedAbsents);
  const unpaidDeductionAmount = Math.round(perDayRate * effectiveReferenceUnpaidDays);

  return {
    staffId,
    monthKey: normalizedMonthKey,
    payMonth: `${monthName} ${year}`,
    daysInCalendarMonth,
    perDayRate,
    shiftStartTime,
    graceMinutes,
    totalLeaveDays,
    paidLeaveDays,
    unpaidLeaveDays,
    pendingLeaveDays,
    absentOffDays,
    lateCount: lateSummary.lateCount,
    lateConvertedAbsents,
    remainingLates: lateSummary.remainingLates,
    latesUntilNextAbsent: lateSummary.latesUntilNextAbsent,
    lateDates: lateSummary.lateDates,
    lateDetails: lateSummary.lateDetails,
    effectiveReferenceUnpaidDays,
    totalOffDays,
    leaveDetails,
    absentDates,
    unpaidLeaveSuggestedAmount,
    suggestedLateDeduction,
    suggestedLeaveDeduction: unpaidDeductionAmount,
    unpaidDeductionAmount,
  };
}
