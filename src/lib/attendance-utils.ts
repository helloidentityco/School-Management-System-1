import { EmployeeAttendanceRecord } from './types';

export const DEFAULT_SHIFT_START_TIME = '08:00';
export const DEFAULT_SHIFT_END_TIME = '14:00';
export const DEFAULT_GRACE_MINUTES = 10;
export const LATES_PER_ABSENT = 3;
export const AUTO_CHECKOUT_TIME_PKT = '17:00';
export const AUTO_CHECKOUT_MINUTES_PKT = 17 * 60;

export interface CheckInEvaluation {
  shiftStartTime: string;
  graceMinutes: number;
  cutoffTime: string;
  shiftStartMinutes: number;
  cutoffMinutes: number;
  checkInTime: string | null;
  checkInMinutes: number | null;
  isLate: boolean;
  /** Minutes strictly past the grace cutoff (0 when on time or no check-in). */
  lateMinutes: number;
  /** Minutes past the raw shift start time (0 when early or on time). */
  minutesPastShift: number;
}

export interface LateConversionSummary {
  lateCount: number;
  /** Cumulative converted absents using integer division: Math.floor(lateCount / 3). */
  lateConvertedAbsents: number;
  /** Remainder lates not yet forming a full absent: lateCount % 3. */
  remainingLates: number;
  /** Additional lates needed to reach the next converted absent (1..3). */
  latesUntilNextAbsent: number;
  ruleLabel: string;
}

export interface EmployeeMonthlyLateSummary extends LateConversionSummary {
  staffId: string;
  monthKey: string; // YYYY-MM
  lateDates: string[]; // sorted unique YYYY-MM-DD
  lateDetails: Array<{
    date: string;
    checkInTime?: string;
    lateMinutes: number;
    manualOverride?: boolean;
    remarks?: string;
  }>;
}

function pad2(n: number): string {
  return String(Math.floor(n)).padStart(2, '0');
}

/** Parses a 24-hour "HH:mm" string into minutes since midnight (0..1439). */
export function parseTimeToMinutes(value?: string | null): number | null {
  if (typeof value !== 'string') return null;
  const match = value.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  if (
    !Number.isFinite(hours) ||
    !Number.isFinite(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }
  return hours * 60 + minutes;
}

/** Converts minutes since midnight into clamped "HH:mm" (00:00..23:59). */
export function minutesToHHMM(totalMinutes: number): string {
  const clamped = Math.min(1439, Math.max(0, Math.round(totalMinutes)));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${pad2(h)}:${pad2(m)}`;
}

/** Safely normalizes an employee shift start time to 24-hour "HH:mm" format. */
export function normalizeShiftStartTime(
  value?: string | null,
  fallback: string = DEFAULT_SHIFT_START_TIME
): string {
  const mins = parseTimeToMinutes(value);
  if (mins !== null) return minutesToHHMM(mins);
  const fallbackMins = parseTimeToMinutes(fallback);
  return fallbackMins !== null ? minutesToHHMM(fallbackMins) : DEFAULT_SHIFT_START_TIME;
}

/** Safely normalizes an employee shift end time to 24-hour "HH:mm" format. */
export function normalizeShiftEndTime(
  value?: string | null,
  fallback: string = DEFAULT_SHIFT_END_TIME
): string {
  const mins = parseTimeToMinutes(value);
  if (mins !== null) return minutesToHHMM(mins);
  const fallbackMins = parseTimeToMinutes(fallback);
  return fallbackMins !== null ? minutesToHHMM(fallbackMins) : DEFAULT_SHIFT_END_TIME;
}

/** Safely normalizes grace minutes to a non-negative integer (NaN-safe, clamped 0..180). */
export function normalizeGraceMinutes(
  value?: number | string | null,
  fallback: number = DEFAULT_GRACE_MINUTES
): number {
  const parsed = typeof value === 'string' ? Number(value.trim()) : Number(value);
  if (value === null || value === undefined || value === '' || !Number.isFinite(parsed)) {
    const safeFallback = Number.isFinite(fallback) ? Math.max(0, Math.round(fallback)) : DEFAULT_GRACE_MINUTES;
    return Math.min(180, safeFallback);
  }
  return Math.min(180, Math.max(0, Math.round(parsed)));
}

/** Returns the cutoff "HH:mm" after which an arrival counts as Late (shiftStartTime + graceMinutes). */
export function computeLateCutoffHHMM(
  shiftStartTime?: string | null,
  graceMinutes?: number | null
): string {
  const safeShift = normalizeShiftStartTime(shiftStartTime);
  const safeGrace = normalizeGraceMinutes(graceMinutes);
  const shiftMins = parseTimeToMinutes(safeShift) ?? 8 * 60;
  return minutesToHHMM(shiftMins + safeGrace);
}

/** Formats a 24-hour "HH:mm" string into clean 12-hour AM/PM PKT display (e.g. "07:00 AM", "05:00 PM"). */
export function formatTime12PKT(hhmm?: string | null): string {
  const mins = parseTimeToMinutes(hhmm);
  if (mins === null) return '—';
  const h24 = Math.floor(mins / 60);
  const m = mins % 60;
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${pad2(h12)}:${pad2(m)} ${suffix}`;
}

/** Formats an internal "HH:mm" string as strict 24-hour "HH:mm". */
export function formatTime24PKT(hhmm?: string | null): string {
  const mins = parseTimeToMinutes(hhmm);
  if (mins === null) return '—';
  return minutesToHHMM(mins);
}

/** Formats a stored "HH:mm" time into 12-hour AM/PM PKT display (e.g. "07:15 AM", "05:00 PM"). */
export function formatShiftTimePKT(hhmm?: string | null): string {
  return formatTime12PKT(hhmm);
}

/** Formats a shift window in 12-hour AM/PM PKT (e.g. "07:00 AM – 02:00 PM PKT"). */
export function formatShiftWindowPKT(
  shiftStartTime?: string | null,
  shiftEndTime?: string | null
): string {
  const start = normalizeShiftStartTime(shiftStartTime);
  const end = normalizeShiftEndTime(shiftEndTime);
  return `${formatTime12PKT(start)} – ${formatTime12PKT(end)} PKT`;
}

/**
 * Computes compact worked duration label (e.g. "6h 15m" or "5h") when both check-in and check-out
 * times are valid. Returns null if either time is missing/invalid or if check-out precedes check-in.
 */
export function computeWorkedDurationLabel(
  checkInTime?: string | null,
  checkOutTime?: string | null
): string | null {
  const inMins = parseTimeToMinutes(checkInTime);
  const outMins = parseTimeToMinutes(checkOutTime);
  if (inMins === null || outMins === null) return null;
  if (outMins < inMins) return null;
  const diff = outMins - inMins;
  const hours = Math.floor(diff / 60);
  const mins = diff % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

/** Returns current calendar date (YYYY-MM-DD) strictly in Asia/Karachi (PKT, UTC+5). */
export function getCurrentKarachiDateIso(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Karachi',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/** Returns current wall-clock "HH:mm" strictly in Asia/Karachi (PKT, UTC+5). */
export function getCurrentKarachiHHMM(date: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Karachi',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const parts = formatter.formatToParts(date);
  const rawHour = parts.find((p) => p.type === 'hour')?.value ?? '08';
  const rawMinute = parts.find((p) => p.type === 'minute')?.value ?? '00';
  const hour = rawHour === '24' ? '00' : rawHour;
  return normalizeShiftStartTime(`${hour}:${rawMinute}`);
}

export interface AutoCheckoutReconcileResult {
  records: EmployeeAttendanceRecord[];
  updatedCount: number;
}

/**
 * Idempotently closes open employee attendance records (has valid checkInTime, missing checkOutTime)
 * at 17:00 PKT when:
 *   - current PKT time is >= 17:00 on the record's date (and check-in was at or before 17:00), OR
 *   - the record belongs to a previous PKT calendar date (so next-day check-in is never blocked).
 * Never alters checkInTime, status, isLate, lateMinutes, manualOverride, or existing manual checkOutTime.
 */
export function reconcileAutoCheckOutAt5PM(
  records: EmployeeAttendanceRecord[],
  now: Date = new Date()
): AutoCheckoutReconcileResult {
  if (!Array.isArray(records) || records.length === 0) {
    return { records, updatedCount: 0 };
  }

  const todayPKT = getCurrentKarachiDateIso(now);
  const nowMinutesPKT = parseTimeToMinutes(getCurrentKarachiHHMM(now)) ?? 0;
  let updatedCount = 0;

  const nextRecords = records.map((rec) => {
    if (!rec) return rec;
    const checkInMins = parseTimeToMinutes(rec.checkInTime);
    if (checkInMins === null) return rec;
    if (parseTimeToMinutes(rec.checkOutTime) !== null) return rec;

    const dateMatch =
      typeof rec.date === 'string' ? rec.date.trim().match(/^(\d{4}-\d{2}-\d{2})/) : null;
    if (!dateMatch) return rec;
    const dateIso = dateMatch[1];

    const isPastDate = dateIso < todayPKT;
    const isTodayAfter5PM =
      dateIso === todayPKT &&
      nowMinutesPKT >= AUTO_CHECKOUT_MINUTES_PKT &&
      checkInMins <= AUTO_CHECKOUT_MINUTES_PKT;

    if (!isPastDate && !isTodayAfter5PM) return rec;

    updatedCount += 1;
    const resolvedCheckOut =
      isPastDate && checkInMins > AUTO_CHECKOUT_MINUTES_PKT ? '23:59' : AUTO_CHECKOUT_TIME_PKT;

    return {
      ...rec,
      checkOutTime: resolvedCheckOut,
      autoCheckedOut: true,
      checkoutSource: 'SYSTEM_AUTO_5PM' as const,
    };
  });

  return {
    records: updatedCount > 0 ? nextRecords : records,
    updatedCount,
  };
}

/**
 * Evaluates a check-in time (HH:mm in Asia/Karachi PKT) against shiftStartTime + graceMinutes.
 * Arrivals strictly after the grace window count as Late.
 */
export function evaluateCheckInLateness(
  checkInTime?: string | null,
  shiftStartTime?: string | null,
  graceMinutes?: number | null
): CheckInEvaluation {
  const safeShift = normalizeShiftStartTime(shiftStartTime);
  const safeGrace = normalizeGraceMinutes(graceMinutes);
  const shiftStartMinutes = parseTimeToMinutes(safeShift) ?? 8 * 60;
  const cutoffMinutes = Math.min(1439, shiftStartMinutes + safeGrace);
  const cutoffTime = minutesToHHMM(cutoffMinutes);

  const checkInMinutes = parseTimeToMinutes(checkInTime);
  if (checkInMinutes === null) {
    return {
      shiftStartTime: safeShift,
      graceMinutes: safeGrace,
      cutoffTime,
      shiftStartMinutes,
      cutoffMinutes,
      checkInTime: null,
      checkInMinutes: null,
      isLate: false,
      lateMinutes: 0,
      minutesPastShift: 0,
    };
  }

  const normalizedCheckIn = minutesToHHMM(checkInMinutes);
  const isLate = checkInMinutes > cutoffMinutes;
  const lateMinutes = isLate ? checkInMinutes - cutoffMinutes : 0;
  const minutesPastShift = Math.max(0, checkInMinutes - shiftStartMinutes);

  return {
    shiftStartTime: safeShift,
    graceMinutes: safeGrace,
    cutoffTime,
    shiftStartMinutes,
    cutoffMinutes,
    checkInTime: normalizedCheckIn,
    checkInMinutes,
    isLate,
    lateMinutes,
    minutesPastShift,
  };
}

/**
 * Cumulative Late-to-Absent conversion rule:
 *   lateConvertedAbsents = Math.floor(lateCount / 3)
 *   remainingLates = lateCount % 3
 * Examples:
 *   0 -> 0 absents (0 remainder)
 *   2 -> 0 absents (2 remainder)
 *   3 -> 1 absent  (0 remainder)
 *   5 -> 1 absent  (2 remainder)
 *   6 -> 2 absents (0 remainder)
 *   9 -> 3 absents (0 remainder)
 */
export function computeLateToAbsentConversion(lateCount: number): LateConversionSummary {
  const safeLateCount = Number.isFinite(lateCount) ? Math.max(0, Math.floor(lateCount)) : 0;
  const lateConvertedAbsents = Math.floor(safeLateCount / LATES_PER_ABSENT);
  const remainingLates = safeLateCount % LATES_PER_ABSENT;
  const latesUntilNextAbsent =
    remainingLates === 0 ? LATES_PER_ABSENT : LATES_PER_ABSENT - remainingLates;
  return {
    lateCount: safeLateCount,
    lateConvertedAbsents,
    remainingLates,
    latesUntilNextAbsent,
    ruleLabel: `${LATES_PER_ABSENT} Lates = 1 Absent`,
  };
}

/**
 * Determines whether a stored attendance record counts as Late.
 * Manual non-arrival statuses (Absent, Half Day, On Leave) always take precedence.
 */
export function isAttendanceRecordLate(
  rec: Pick<EmployeeAttendanceRecord, 'status' | 'isLate' | 'checkInTime' | 'manualOverride'>,
  shiftStartTime?: string | null,
  graceMinutes?: number | null
): boolean {
  if (rec.status === 'Absent' || rec.status === 'Half Day' || rec.status === 'On Leave') {
    return false;
  }
  if (rec.status === 'Late') {
    return true;
  }
  // If explicitly overridden to Present, honor the manual override
  if (rec.manualOverride) {
    return false;
  }
  if (typeof rec.isLate === 'boolean') {
    return rec.isLate;
  }
  if (rec.checkInTime) {
    return evaluateCheckInLateness(rec.checkInTime, shiftStartTime, graceMinutes).isLate;
  }
  return false;
}

/**
 * Computes an employee's monthly late count and cumulative converted absents for a YYYY-MM month key.
 * Deduplicates by date so a single day is never double-counted.
 */
export function getEmployeeMonthlyLateSummary(
  staffId: string,
  monthKey: string,
  attendanceRecords: EmployeeAttendanceRecord[],
  options?: {
    schoolId?: string;
    shiftStartTime?: string | null;
    graceMinutes?: number | null;
    excludedDates?: Set<string>;
  }
): EmployeeMonthlyLateSummary {
  const normalizedMonthKey = (monthKey || '').trim().slice(0, 7);
  const byDate = new Map<
    string,
    {
      date: string;
      checkInTime?: string;
      lateMinutes: number;
      manualOverride?: boolean;
      remarks?: string;
    }
  >();

  for (const rec of attendanceRecords) {
    if (!rec || rec.staffId !== staffId) continue;
    if (options?.schoolId && rec.schoolId !== options.schoolId) continue;

    const dateMatch = typeof rec.date === 'string' ? rec.date.trim().match(/^(\d{4}-\d{2}-\d{2})/) : null;
    if (!dateMatch) continue;
    const dateIso = dateMatch[1];
    if (!dateIso.startsWith(`${normalizedMonthKey}-`)) continue;
    if (options?.excludedDates?.has(dateIso)) continue;

    const effectiveShift = rec.appliedShiftStartTime ?? options?.shiftStartTime;
    const effectiveGrace = rec.appliedGraceMinutes ?? options?.graceMinutes;
    if (!isAttendanceRecordLate(rec, effectiveShift, effectiveGrace)) continue;

    const evalRes = rec.checkInTime
      ? evaluateCheckInLateness(rec.checkInTime, effectiveShift, effectiveGrace)
      : null;
    const resolvedLateMinutes =
      typeof rec.lateMinutes === 'number' && Number.isFinite(rec.lateMinutes)
        ? Math.max(0, Math.round(rec.lateMinutes))
        : evalRes?.lateMinutes ?? 0;

    byDate.set(dateIso, {
      date: dateIso,
      checkInTime: rec.checkInTime ? normalizeShiftStartTime(rec.checkInTime) : undefined,
      lateMinutes: resolvedLateMinutes,
      manualOverride: rec.manualOverride,
      remarks: rec.remarks || undefined,
    });
  }

  const lateDates = Array.from(byDate.keys()).sort((a, b) => a.localeCompare(b));
  const lateDetails = lateDates.map((d) => byDate.get(d)!);
  const conversion = computeLateToAbsentConversion(lateDates.length);

  return {
    staffId,
    monthKey: normalizedMonthKey,
    lateDates,
    lateDetails,
    ...conversion,
  };
}
