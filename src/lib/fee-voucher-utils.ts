import {
  FeeChargeItem,
  FeeSlip,
  PAYROLL_MONTH_NAMES,
  StudentRecord,
  calculateFeeSlipTotals,
  getDefaultStudentMonthlyFee,
  getExtraChargesTotal,
  normalizeClassLabel,
  normalizeExtraCharges,
  normalizeSectionName,
} from './types';

export interface ParsedBillingMonth {
  monthName: string; // e.g., "January"
  monthIndex: number; // 0..11
  year: number; // e.g., 2027
  canonicalLabel: string; // e.g., "January 2027"
  key: string; // e.g., "2027-01"
}

export interface BulkClassPrintPreview {
  billingMonth: string;
  billingMonthKey: string;
  className: string;
  section: string;
  totalActiveStudents: number;
  newToPrepareStudents: StudentRecord[];
  newCount: number;
  existingUnpaidVouchers: FeeSlip[];
  existingUnpaidCount: number;
  paidThisMonthVouchers: FeeSlip[];
  paidThisMonthCount: number;
  skippedPaidCount: number;
  toPrintExistingVouchers: FeeSlip[];
  totalToPrint: number;
  estimatedNewTotal: number;
  estimatedPrintTotal: number;
  hasOnlyPaidRemaining: boolean;
}

const SHORT_MONTH_MAP: Record<string, number> = PAYROLL_MONTH_NAMES.reduce(
  (acc, name, idx) => {
    acc[name.toLowerCase()] = idx;
    acc[name.slice(0, 3).toLowerCase()] = idx;
    return acc;
  },
  {} as Record<string, number>
);

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/**
 * Parses a billing month string such as "January 2027", "Jan 2027", or "2027-01"
 * into a canonical month/year descriptor for strict equality comparisons.
 */
export function parseBillingMonthParts(value?: string | null): ParsedBillingMonth | null {
  if (typeof value !== 'string') return null;
  const cleaned = value.trim().replace(/\s+/g, ' ');
  if (!cleaned) return null;

  // Format: "YYYY-MM" (optionally with trailing day/text)
  const isoMatch = cleaned.match(/^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/);
  if (isoMatch) {
    const year = parseInt(isoMatch[1], 10);
    const month1 = parseInt(isoMatch[2], 10);
    if (year >= 2000 && year <= 2100 && month1 >= 1 && month1 <= 12) {
      const monthIndex = month1 - 1;
      const monthName = PAYROLL_MONTH_NAMES[monthIndex];
      return {
        monthName,
        monthIndex,
        year,
        canonicalLabel: `${monthName} ${year}`,
        key: `${year}-${pad2(month1)}`,
      };
    }
  }

  // Format: "January 2027", "Jan-2027", "Dec 2026"
  const textMatch = cleaned.match(/^([A-Za-z]+)[\s,/-]+(\d{4})$/);
  if (textMatch) {
    const monthIndex = SHORT_MONTH_MAP[textMatch[1].toLowerCase()];
    const year = parseInt(textMatch[2], 10);
    if (monthIndex !== undefined && year >= 2000 && year <= 2100) {
      const monthName = PAYROLL_MONTH_NAMES[monthIndex];
      return {
        monthName,
        monthIndex,
        year,
        canonicalLabel: `${monthName} ${year}`,
        key: `${year}-${pad2(monthIndex + 1)}`,
      };
    }
  }

  return null;
}

/**
 * Returns a strict canonical "YYYY-MM" comparison key for a billing month & year label.
 * Falls back to normalized lowercase text when unparseable.
 */
export function normalizeBillingMonthKey(value?: string | null): string {
  const parsed = parseBillingMonthParts(value);
  if (parsed) return parsed.key;
  return (value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Strict check ensuring a fee slip belongs ONLY to the exact target billing month & year.
 * Previous/future months never match.
 */
export function isSlipInBillingMonth(
  slip: Pick<FeeSlip, 'billingMonth'>,
  targetBillingMonth: string
): boolean {
  const targetKey = normalizeBillingMonthKey(targetBillingMonth);
  if (!targetKey) return false;
  return normalizeBillingMonthKey(slip.billingMonth) === targetKey;
}

/**
 * Matches a fee slip to a specific student safely using studentId first,
 * falling back to admissionNo / rollNumber only when studentId is absent.
 */
export function isSlipForStudent(
  slip: Pick<FeeSlip, 'studentId' | 'rollNumber'>,
  student: Pick<StudentRecord, 'id' | 'admissionNo'>
): boolean {
  if (slip.studentId && student.id) {
    return slip.studentId === student.id;
  }
  const slipRoll = (slip.rollNumber ?? '').trim().toLowerCase();
  const studentRoll = (student.admissionNo ?? '').trim().toLowerCase();
  return Boolean(slipRoll && studentRoll && slipRoll === studentRoll);
}

/**
 * Returns true if the student is currently active for enrollment/billing.
 */
export function isActiveStudentForBilling(student: Pick<StudentRecord, 'status'>): boolean {
  return !student.status || student.status === 'Active';
}

/**
 * Resolves the canonical billing month/year for a default Bulk Class Print modal open.
 */
export function getDefaultBulkBillingMonth(preferredMonth?: string | null): {
  month: string;
  year: string;
  canonicalLabel: string;
} {
  const preferred = parseBillingMonthParts(preferredMonth);
  if (preferred) {
    return {
      month: preferred.monthName,
      year: String(preferred.year),
      canonicalLabel: preferred.canonicalLabel,
    };
  }
  const now = new Date();
  const month = PAYROLL_MONTH_NAMES[now.getMonth()] ?? 'December';
  const year = String(now.getFullYear());
  return {
    month,
    year,
    canonicalLabel: `${month} ${year}`,
  };
}

/**
 * Returns default Issue Date (1st of selected billing month, e.g., `2027-01-01`)
 * and Due Date (graceDay of selected billing month, default 10th, e.g., `2027-01-10`).
 */
export function getBillingMonthDefaultDates(
  billingMonth: string,
  graceDay = 10
): { issueDate: string; dueDate: string } {
  const parsed = parseBillingMonthParts(billingMonth);
  const now = new Date();
  const year = parsed?.year ?? now.getFullYear();
  const monthIndex = parsed?.monthIndex ?? now.getMonth();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const safeGrace = Math.min(daysInMonth, Math.max(1, Math.round(Number(graceDay) || 10)));
  const mm = pad2(monthIndex + 1);
  return {
    issueDate: `${year}-${mm}-01`,
    dueDate: `${year}-${mm}-${pad2(safeGrace)}`,
  };
}

/**
 * Merges incoming month-specific extra charges onto an existing voucher's extra charges
 * without double-counting on repeated runs. Deduplicates case-insensitively by trimmed label:
 * matching labels update their label/amount in place; new labels are appended.
 * Empty incoming lists preserve existing charges unchanged (`changed: false`).
 */
export function mergeVoucherExtraCharges(
  existing?: FeeChargeItem[] | null,
  incoming?: FeeChargeItem[] | null,
  idPrefix = 'chg'
): { merged: FeeChargeItem[]; changed: boolean } {
  const existingNorm = normalizeExtraCharges(existing);
  const incomingNorm = normalizeExtraCharges(incoming);
  if (incomingNorm.length === 0) {
    return { merged: existingNorm, changed: false };
  }

  const merged = existingNorm.map((item) => ({ ...item }));
  const indexByKey = new Map<string, number>();
  merged.forEach((item, idx) => {
    const key = item.label.trim().replace(/\s+/g, ' ').toLowerCase();
    if (!indexByKey.has(key)) {
      indexByKey.set(key, idx);
    }
  });

  let changed = false;
  incomingNorm.forEach((inc, idx) => {
    const cleanLabel = inc.label.trim().replace(/\s+/g, ' ');
    const key = cleanLabel.toLowerCase();
    const existingIdx = indexByKey.get(key);
    if (existingIdx !== undefined) {
      const current = merged[existingIdx];
      if (current.amount !== inc.amount || current.label !== cleanLabel) {
        merged[existingIdx] = { ...current, label: cleanLabel, amount: inc.amount };
        changed = true;
      }
    } else {
      const slug = key.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';
      merged.push({
        id: `${idPrefix}-${idx}-${slug}`,
        label: cleanLabel,
        amount: inc.amount,
      });
      indexByKey.set(key, merged.length - 1);
      changed = true;
    }
  });

  return { merged, changed };
}

/**
 * Builds an idempotent, strictly month/year-scoped preview for Bulk Class Print.
 *
 * Guarantees:
 * - Only active students in the selected campus, class, and optional section are evaluated.
 * - Only fee vouchers matching the exact target billingMonth & billingYear are considered.
 *   Previous months' Paid/Unpaid history is NEVER pulled in.
 * - Missing active students are queued in `newToPrepareStudents` so no student is missed.
 * - Already Paid vouchers for this month are skipped by default (`includePaidForMonth = false`).
 */
export function buildBulkClassVoucherPreview(params: {
  schoolId: string;
  className: string;
  section: string; // 'ALL' or specific section name
  billingMonth: string; // e.g., 'January 2027'
  students: StudentRecord[];
  feeSlips: FeeSlip[];
  extraCharges?: FeeChargeItem[];
  lateFeeAmount?: number;
  includePaidForMonth?: boolean;
}): BulkClassPrintPreview {
  const {
    schoolId,
    className,
    section,
    billingMonth,
    students,
    feeSlips,
    extraCharges = [],
    lateFeeAmount = 0,
    includePaidForMonth = false,
  } = params;

  const parsedTarget = parseBillingMonthParts(billingMonth);
  const canonicalMonth = parsedTarget?.canonicalLabel ?? billingMonth.trim();
  const billingMonthKey = normalizeBillingMonthKey(canonicalMonth);
  const canonicalClass = normalizeClassLabel(className);
  const isAllSections = (section ?? '').trim().toLowerCase() === 'all' || !section.trim();
  const sectionLower = normalizeSectionName(section).toLowerCase();

  // Strictly active students in the target campus, class & optional section (deduplicated by id)
  const seenStudentIds = new Set<string>();
  const matchedStudents: StudentRecord[] = [];
  for (const stu of students) {
    if (stu.schoolId !== schoolId) continue;
    if (!isActiveStudentForBilling(stu)) continue;
    if (normalizeClassLabel(stu.className) !== canonicalClass) continue;
    if (!isAllSections && normalizeSectionName(stu.section).toLowerCase() !== sectionLower) {
      continue;
    }
    if (seenStudentIds.has(stu.id)) continue;
    seenStudentIds.add(stu.id);
    matchedStudents.push(stu);
  }
  matchedStudents.sort((a, b) => a.name.localeCompare(b.name));

  // Pre-filter strictly to target campus + exact billing month/year (zero old history!)
  const monthScopedSlips = feeSlips.filter(
    (s) => s.schoolId === schoolId && isSlipInBillingMonth(s, canonicalMonth)
  );

  const extraPerStudent = getExtraChargesTotal(extraCharges);
  void lateFeeAmount; // Late fee is shown separately for payments after due date — never pre-added to base total

  const newToPrepareStudents: StudentRecord[] = [];
  const existingUnpaidVouchers: FeeSlip[] = [];
  const paidThisMonthVouchers: FeeSlip[] = [];
  const seenSlipIds = new Set<string>();
  let estimatedNewTotal = 0;

  for (const stu of matchedStudents) {
    // Find existing voucher(s) strictly for this student & exact month/year
    const matchingSlips = monthScopedSlips.filter((s) => isSlipForStudent(s, stu));
    // Prefer an existing Unpaid/Partial slip if legacy duplicates exist, else first Paid slip
    const existingSlip =
      matchingSlips.find((s) => s.status !== 'PAID') ?? matchingSlips[0] ?? null;

    if (!existingSlip) {
      newToPrepareStudents.push(stu);
      const tuition =
        stu.monthlyFee > 0 ? Math.round(stu.monthlyFee) : getDefaultStudentMonthlyFee(stu.className);
      // Normal payable within due date (tuition + extra charges only; late fee is NOT pre-added)
      estimatedNewTotal += tuition + extraPerStudent;
      continue;
    }

    if (seenSlipIds.has(existingSlip.id)) continue;
    seenSlipIds.add(existingSlip.id);

    const totals = calculateFeeSlipTotals(existingSlip);
    const isPaid = existingSlip.status === 'PAID' || (totals.netPayable > 0 && totals.balanceDue <= 0);
    if (isPaid) {
      paidThisMonthVouchers.push(existingSlip);
    } else {
      existingUnpaidVouchers.push(existingSlip);
    }
  }

  const toPrintExistingVouchers = includePaidForMonth
    ? [...existingUnpaidVouchers, ...paidThisMonthVouchers]
    : [...existingUnpaidVouchers];

  const existingPrintTotal = toPrintExistingVouchers.reduce((sum, s) => {
    if (s.status === 'PAID') {
      return sum + calculateFeeSlipTotals(s).netPayable;
    }
    const { merged } = mergeVoucherExtraCharges(s.extraCharges, extraCharges, `prev-${s.id}`);
    return sum + calculateFeeSlipTotals({ ...s, extraCharges: merged }).netPayable;
  }, 0);

  const newCount = newToPrepareStudents.length;
  const existingUnpaidCount = existingUnpaidVouchers.length;
  const paidThisMonthCount = paidThisMonthVouchers.length;
  const skippedPaidCount = includePaidForMonth ? 0 : paidThisMonthCount;
  const totalToPrint = newCount + toPrintExistingVouchers.length;

  return {
    billingMonth: canonicalMonth,
    billingMonthKey,
    className: canonicalClass,
    section: isAllSections ? 'ALL' : normalizeSectionName(section),
    totalActiveStudents: matchedStudents.length,
    newToPrepareStudents,
    newCount,
    existingUnpaidVouchers,
    existingUnpaidCount,
    paidThisMonthVouchers,
    paidThisMonthCount,
    skippedPaidCount,
    toPrintExistingVouchers,
    totalToPrint,
    estimatedNewTotal,
    estimatedPrintTotal: existingPrintTotal + estimatedNewTotal,
    hasOnlyPaidRemaining:
      newCount === 0 && existingUnpaidCount === 0 && paidThisMonthCount > 0 && !includePaidForMonth,
  };
}
