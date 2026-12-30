import {
  EmployeeAttendanceRecord,
  LeaveRequest,
  PayslipPaymentStatus,
  computePayslipNetPayable,
  formatIsoDateReadable,
  formatPKR,
  isLeaveApproved,
  resolveLeavePayType,
} from '../lib/types';
import {
  EmployeeMonthlyLeaveBreakdown,
  computeDailySalaryReference,
  formatShortDateFromIso,
  getLeaveMonthOverlap,
  parseIsoDateParts,
} from '../lib/payroll-utils';
import {
  LATES_PER_ABSENT,
  computeLateCutoffHHMM,
  computeWorkedDurationLabel,
  evaluateCheckInLateness,
  formatShiftTimePKT,
  formatShiftWindowPKT,
  getCurrentKarachiHHMM,
  isAttendanceRecordLate,
  normalizeGraceMinutes,
  normalizeShiftEndTime,
  normalizeShiftStartTime,
} from '../lib/attendance-utils';

export interface MonthlyEmployeeDailyLogRow {
  date: string; // YYYY-MM-DD
  status: string; // Present | Late | Absent | Half Day | Paid Leave | Unpaid Leave | Pending Leave | On Leave
  checkInTime: string | null; // HH:mm PKT
  checkOutTime: string | null; // HH:mm PKT
  workedDuration: string | null;
  lateMinutes: number;
  note: string;
}

export interface EmployeeMonthlyReportPayload {
  schoolName: string;
  isMainCampus?: boolean;
  parentSchoolName?: string | null;
  city?: string;
  schoolPhone?: string;
  employeeId: string;
  employeeName: string;
  roleLabel: string;
  departmentOrSubtitle: string;
  phone?: string;
  shiftStartTime?: string | null;
  shiftEndTime?: string | null;
  graceMinutes?: number | null;
  monthKey: string; // YYYY-MM
  payMonth: string; // e.g., "December 2026"
  baseSalary: number;
  medicalAllowance: number;
  bonus: number;
  pfDeduction: number;
  otherDeductions: number;
  appliedLeaveDeduction: number;
  status: PayslipPaymentStatus;
  paidAt?: string;
  remarks?: string;
  breakdown: EmployeeMonthlyLeaveBreakdown;
  attendanceRecords: EmployeeAttendanceRecord[];
  leaveRequests: LeaveRequest[];
  schoolId?: string;
}

export interface GeneratedMonthlyReportPdfResult {
  fileName: string;
  byteSize: number;
  pageCount: number;
}

const PAGE_WIDTH = 595; // A4 width in pt (210mm)
const PAGE_HEIGHT = 842; // A4 height in pt (297mm)
const MARGIN_X = 34;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2; // 527pt

function escapeHtml(raw: string): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizePdfText(input: string): string {
  const normalized = String(input ?? '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u00b7/g, '|')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\u2026/g, '...')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return normalized
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function estimateWidth(text: string, fontSize: number, font: 'F1' | 'F2' | 'F3'): number {
  const raw = text.replace(/\\([()\\])/g, '$1');
  if (font === 'F3') return raw.length * fontSize * 0.6;
  const avgFactor = font === 'F2' ? 0.56 : 0.52;
  return raw.length * fontSize * avgFactor;
}

class PdfPageCanvas {
  private commands: string[] = [];

  setFillRgb(r: number, g: number, b: number) {
    this.commands.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg`);
  }

  setStrokeRgb(r: number, g: number, b: number) {
    this.commands.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG`);
  }

  setLineWidth(width: number) {
    this.commands.push(`${width.toFixed(2)} w`);
  }

  fillRect(x: number, topY: number, width: number, height: number) {
    const pdfY = PAGE_HEIGHT - topY - height;
    this.commands.push(
      `${x.toFixed(2)} ${pdfY.toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re f`
    );
  }

  strokeRect(x: number, topY: number, width: number, height: number) {
    const pdfY = PAGE_HEIGHT - topY - height;
    this.commands.push(
      `${x.toFixed(2)} ${pdfY.toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re S`
    );
  }

  drawLine(x1: number, topY1: number, x2: number, topY2: number) {
    const y1 = PAGE_HEIGHT - topY1;
    const y2 = PAGE_HEIGHT - topY2;
    this.commands.push(`${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
  }

  drawText(
    text: string,
    x: number,
    baselineTopY: number,
    font: 'F1' | 'F2' | 'F3',
    fontSize: number,
    align: 'left' | 'right' | 'center' = 'left'
  ) {
    const escaped = sanitizePdfText(text);
    const width = estimateWidth(escaped, fontSize, font);
    const drawX =
      align === 'right' ? x - width : align === 'center' ? x - width / 2 : x;
    const pdfY = PAGE_HEIGHT - baselineTopY;
    this.commands.push(
      `BT /${font} ${fontSize.toFixed(1)} Tf 1 0 0 1 ${drawX.toFixed(2)} ${pdfY.toFixed(
        2
      )} Tm (${escaped}) Tj ET`
    );
  }

  truncateText(text: string, maxWidth: number, font: 'F1' | 'F2' | 'F3', fontSize: number): string {
    const cleaned = String(text ?? '')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/\u00b7/g, '|')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    if (estimateWidth(cleaned, fontSize, font) <= maxWidth) return cleaned;
    let out = cleaned;
    while (out.length > 3 && estimateWidth(`${out}...`, fontSize, font) > maxWidth) {
      out = out.slice(0, -1);
    }
    return `${out.trim()}...`;
  }

  toStream(): string {
    return this.commands.join('\n');
  }
}

function buildReportFileName(employeeName: string, monthKey: string): string {
  const slug = (employeeName || 'employee')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 32);
  return `monthly-report-${slug || 'employee'}-${monthKey}.pdf`;
}

/**
 * Builds deterministic daily attendance + leave log rows strictly from persisted records
 * for the given employee and YYYY-MM month key (zero mock data).
 */
export function buildMonthlyDailyLogRows(
  employeeId: string,
  monthKey: string,
  attendanceRecords: EmployeeAttendanceRecord[],
  leaveRequests: LeaveRequest[],
  options?: {
    schoolId?: string;
    employeeName?: string;
    shiftStartTime?: string | null;
    graceMinutes?: number | null;
  }
): MonthlyEmployeeDailyLogRow[] {
  const normalizedMonthKey = (monthKey || '').trim().slice(0, 7);
  const keyMatch = normalizedMonthKey.match(/^(\d{4})-(\d{2})$/);
  const year = keyMatch ? parseInt(keyMatch[1], 10) : 2026;
  const monthIndex = keyMatch ? Math.min(11, Math.max(0, parseInt(keyMatch[2], 10) - 1)) : 11;
  const empNameLower = (options?.employeeName ?? '').trim().toLowerCase();

  // Map approved/pending leaves by date with priority: Unpaid Approved > Paid Approved > Pending
  const leaveByDate = new Map<string, { status: string; priority: number; note: string }>();
  for (const req of leaveRequests) {
    if (!req || req.applicantType !== 'EMPLOYEE') continue;
    if (options?.schoolId && req.schoolId !== options.schoolId) continue;
    const idMatches = Boolean(req.applicantId && req.applicantId === employeeId);
    const nameMatches =
      !req.applicantId &&
      Boolean(empNameLower) &&
      (req.applicantName ?? '').trim().toLowerCase() === empNameLower;
    if (!idMatches && !nameMatches) continue;

    let label = '';
    let priority = 0;
    if (isLeaveApproved(req.status)) {
      const payType = resolveLeavePayType(req.status, req.payType, req.applicantType);
      label = payType === 'UNPAID' ? 'Unpaid Leave' : 'Paid Leave';
      priority = payType === 'UNPAID' ? 3 : 2;
    } else if (req.status === 'Pending') {
      label = 'Pending Leave';
      priority = 1;
    } else {
      continue;
    }

    const overlap = getLeaveMonthOverlap(req.fromDate, req.toDate, year, monthIndex);
    for (const dayKey of overlap.dayKeys) {
      const existing = leaveByDate.get(dayKey);
      if (!existing || priority > existing.priority) {
        leaveByDate.set(dayKey, {
          status: label,
          priority,
          note: `${req.leaveType}${req.reason ? ` - ${req.reason}` : ''}`.trim(),
        });
      }
    }
  }

  // Merge attendance records by date
  const attendanceByDate = new Map<string, EmployeeAttendanceRecord>();
  for (const rec of attendanceRecords) {
    if (!rec || rec.staffId !== employeeId) continue;
    if (options?.schoolId && rec.schoolId !== options.schoolId) continue;
    const p = parseIsoDateParts(rec.date);
    if (!p) continue;
    const dateIso = `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
    if (!dateIso.startsWith(`${normalizedMonthKey}-`)) continue;
    attendanceByDate.set(dateIso, rec);
  }

  const allDates = Array.from(new Set([...attendanceByDate.keys(), ...leaveByDate.keys()])).sort(
    (a, b) => a.localeCompare(b)
  );

  return allDates.map((dateIso) => {
    const rec = attendanceByDate.get(dateIso);
    const leaveInfo = leaveByDate.get(dateIso);

    if (rec) {
      const shiftStart = rec.appliedShiftStartTime ?? options?.shiftStartTime;
      const graceMins = rec.appliedGraceMinutes ?? options?.graceMinutes;
      const isLateRec = isAttendanceRecordLate(rec, shiftStart, graceMins);
      const evalRes = rec.checkInTime
        ? evaluateCheckInLateness(rec.checkInTime, shiftStart, graceMins)
        : null;
      const lateMinutes = isLateRec
        ? typeof rec.lateMinutes === 'number' && Number.isFinite(rec.lateMinutes)
          ? Math.max(0, Math.round(rec.lateMinutes))
          : evalRes?.lateMinutes ?? 0
        : 0;

      // Approved leave overrides On Leave / Absent label for payroll clarity
      let statusLabel: string = isLateRec ? 'Late' : rec.status;
      if (leaveInfo && (leaveInfo.priority >= 2) && (rec.status === 'On Leave' || rec.status === 'Absent')) {
        statusLabel = leaveInfo.status;
      }

      const workedDuration = computeWorkedDurationLabel(rec.checkInTime, rec.checkOutTime);

      const baseNote = rec.remarks?.trim() || leaveInfo?.note || '';
      const autoTag = rec.autoCheckedOut
        ? `Auto Check-Out (${formatShiftTimePKT(rec.checkOutTime ?? '17:00')} PKT)`
        : '';
      const note = [autoTag, baseNote].filter(Boolean).join(' · ');

      return {
        date: dateIso,
        status: statusLabel,
        checkInTime: rec.checkInTime ?? null,
        checkOutTime: rec.checkOutTime ?? null,
        workedDuration,
        lateMinutes,
        note,
      };
    }

    return {
      date: dateIso,
      status: leaveInfo?.status ?? 'On Leave',
      checkInTime: null,
      checkOutTime: null,
      workedDuration: null,
      lateMinutes: 0,
      note: leaveInfo?.note ?? '',
    };
  });
}

function summarizeAttendanceLog(rows: MonthlyEmployeeDailyLogRow[]) {
  let presentCount = 0;
  let lateCount = 0;
  let absentCount = 0;
  let halfDayCount = 0;
  for (const r of rows) {
    if (r.status === 'Present') presentCount += 1;
    else if (r.status === 'Late') lateCount += 1;
    else if (r.status === 'Absent') absentCount += 1;
    else if (r.status === 'Half Day') halfDayCount += 1;
  }
  return { presentCount, lateCount, absentCount, halfDayCount };
}

function drawFooter(c: PdfPageCanvas, payMonth: string, pageNum: number, totalPages: number) {
  const y = PAGE_HEIGHT - 28;
  c.setStrokeRgb(0.83, 0.85, 0.91);
  c.setLineWidth(0.6);
  c.drawLine(MARGIN_X, y - 6, PAGE_WIDTH - MARGIN_X, y - 6);
  c.setFillRgb(0.39, 0.45, 0.55);
  c.drawText(
    `Monthly Employee Report | ${payMonth} | All amounts in PKR | Asia/Karachi (PKT)`,
    MARGIN_X,
    y + 4,
    'F1',
    7.2
  );
  c.drawText(`Page ${pageNum} of ${totalPages}`, PAGE_WIDTH - MARGIN_X, y + 4, 'F2', 7.2, 'right');
}

function assembleMultiPagePdf(pageStreams: string[]): Uint8Array {
  const encoder = new TextEncoder();
  const pageCount = pageStreams.length;
  // Object IDs: 1 Catalog, 2 Pages, 3 F1, 4 F2, 5 F3, then pairs (Page, Content)
  const objects: string[] = [];
  const kidRefs: string[] = [];

  for (let i = 0; i < pageCount; i += 1) {
    const pageObjId = 6 + i * 2;
    kidRefs.push(`${pageObjId} 0 R`);
  }

  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push(`2 0 obj\n<< /Type /Pages /Kids [${kidRefs.join(' ')}] /Count ${pageCount} >>\nendobj\n`);
  objects.push('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n');
  objects.push('4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n');
  objects.push('5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>\nendobj\n');

  for (let i = 0; i < pageCount; i += 1) {
    const pageObjId = 6 + i * 2;
    const contentObjId = pageObjId + 1;
    const stream = pageStreams[i];
    const streamBytes = encoder.encode(stream);
    objects.push(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
    );
    objects.push(
      `${contentObjId} 0 obj\n<< /Length ${streamBytes.length} >>\nstream\n${stream}\nendstream\nendobj\n`
    );
  }

  const chunks: Uint8Array[] = [];
  const headerBytes = encoder.encode('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  chunks.push(headerBytes);

  let offset = headerBytes.length;
  const xrefOffsets: number[] = [0];

  for (const obj of objects) {
    xrefOffsets.push(offset);
    const bytes = encoder.encode(obj);
    chunks.push(bytes);
    offset += bytes.length;
  }

  const xrefStart = offset;
  let xref = `xref\n0 ${objects.length + 1}\n`;
  xref += '0000000000 65535 f \n';
  for (let i = 1; i < xrefOffsets.length; i += 1) {
    xref += `${String(xrefOffsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
  chunks.push(encoder.encode(xref));

  const totalLen = chunks.reduce((sum, ch) => sum + ch.length, 0);
  const output = new Uint8Array(totalLen);
  let pos = 0;
  for (const ch of chunks) {
    output.set(ch, pos);
    pos += ch.length;
  }
  return output;
}

/** Generates a crisp multi-page A4 Portrait PDF containing complete monthly employee data. */
export function buildEmployeeMonthlyReportPdfBytes(
  payload: EmployeeMonthlyReportPayload
): { bytes: Uint8Array; pageCount: number } {
  const {
    schoolName,
    isMainCampus,
    parentSchoolName,
    city,
    schoolPhone,
    employeeName,
    roleLabel,
    departmentOrSubtitle,
    phone,
    monthKey,
    payMonth,
    baseSalary,
    medicalAllowance,
    bonus,
    pfDeduction,
    otherDeductions,
    appliedLeaveDeduction,
    status,
    paidAt,
    remarks,
    breakdown,
    attendanceRecords,
    leaveRequests,
    schoolId,
  } = payload;

  const safeBase = Math.max(0, Math.round(Number(baseSalary) || 0));
  const safeMedical = Math.max(0, Math.round(Number(medicalAllowance) || 0));
  const safeBonus = Math.max(0, Math.round(Number(bonus) || 0));
  const safePf = Math.max(0, Math.round(Number(pfDeduction) || 0));
  const safeOther = Math.max(0, Math.round(Number(otherDeductions) || 0));
  const safeLeaveDed = Math.max(0, Math.round(Number(appliedLeaveDeduction) || 0));
  const grossEarnings = safeBase + safeMedical + safeBonus;
  const totalDeductions = safePf + safeLeaveDed + safeOther;
  const netPayable = computePayslipNetPayable(
    safeBase,
    safeBonus,
    safeOther,
    safeLeaveDed,
    safeMedical,
    safePf
  );

  const shiftStart = normalizeShiftStartTime(payload.shiftStartTime ?? breakdown.shiftStartTime);
  const shiftEnd = normalizeShiftEndTime(payload.shiftEndTime);
  const graceMins = normalizeGraceMinutes(payload.graceMinutes ?? breakdown.graceMinutes);
  const cutoffStr = formatShiftTimePKT(computeLateCutoffHHMM(shiftStart, graceMins));
  const dailyRef = computeDailySalaryReference(safeBase, monthKey);
  const dailyRows = buildMonthlyDailyLogRows(employeeIdFrom(payload), monthKey, attendanceRecords, leaveRequests, {
    schoolId,
    employeeName,
    shiftStartTime: shiftStart,
    graceMinutes: graceMins,
  });
  const logSummary = summarizeAttendanceLog(dailyRows);

  const pages: PdfPageCanvas[] = [];
  const p1 = new PdfPageCanvas();
  pages.push(p1);

  // Header Banner
  const headerH = 74;
  p1.setFillRgb(0, 0.137, 0.737); // #0023BC
  p1.fillRect(MARGIN_X, 26, CONTENT_WIDTH, headerH);
  p1.setFillRgb(0.722, 0.941, 0.059); // #B8F00F accent bar
  p1.fillRect(MARGIN_X, 26 + headerH, CONTENT_WIDTH, 4);

  p1.setFillRgb(0.722, 0.941, 0.059);
  p1.drawText('IDENTITY COMPLETE MONTHLY EMPLOYEE REPORT (A4)', MARGIN_X + 16, 44, 'F2', 8);
  p1.setFillRgb(1, 1, 1);
  p1.drawText(p1.truncateText(schoolName, 315, 'F2', 15), MARGIN_X + 16, 63, 'F2', 15);
  const campusMeta = [
    isMainCampus === false ? `Branch Campus${parentSchoolName ? ` (${parentSchoolName})` : ''}` : 'Main Campus',
    city,
    schoolPhone,
  ]
    .filter(Boolean)
    .join(' | ');
  p1.setFillRgb(0.86, 0.9, 1);
  p1.drawText(p1.truncateText(campusMeta, 330, 'F1', 8.2), MARGIN_X + 16, 78, 'F1', 8.2);
  p1.drawText(
    `Generated: ${formatShortDateFromIso(dailyRef.asOfDateIso)} ${formatShiftTimePKT(getCurrentKarachiHHMM())} PKT`,
    MARGIN_X + 16,
    91,
    'F1',
    7.2
  );

  // Right header period + status
  p1.setFillRgb(0.8, 0.87, 1);
  p1.drawText('REPORT PERIOD', PAGE_WIDTH - MARGIN_X - 16, 44, 'F2', 7.2, 'right');
  p1.setFillRgb(1, 1, 1);
  p1.drawText(payMonth, PAGE_WIDTH - MARGIN_X - 16, 60, 'F2', 12, 'right');
  p1.setFillRgb(status === 'PAID' ? 0.722 : 1, status === 'PAID' ? 0.941 : 0.95, status === 'PAID' ? 0.059 : 0.8);
  p1.fillRect(PAGE_WIDTH - MARGIN_X - 98, 70, 82, 18);
  p1.setFillRgb(0, 0, 0);
  p1.drawText(`STATUS: ${status}`, PAGE_WIDTH - MARGIN_X - 57, 82, 'F2', 7.8, 'center');

  // Section 1: Employee & Shift Info Box
  let y = 114;
  const infoH = 54;
  p1.setFillRgb(0.957, 0.965, 0.988);
  p1.fillRect(MARGIN_X, y, CONTENT_WIDTH, infoH);
  p1.setStrokeRgb(0.831, 0.847, 0.91);
  p1.setLineWidth(0.7);
  p1.strokeRect(MARGIN_X, y, CONTENT_WIDTH, infoH);

  const infoColX = MARGIN_X + CONTENT_WIDTH / 2;
  p1.setStrokeRgb(0.831, 0.847, 0.91);
  p1.drawLine(infoColX, y + 6, infoColX, y + infoH - 6);

  p1.setFillRgb(0.39, 0.45, 0.55);
  p1.drawText('EMPLOYEE NAME', MARGIN_X + 12, y + 14, 'F2', 6.8);
  p1.setFillRgb(0, 0, 0);
  p1.drawText(p1.truncateText(employeeName, 165, 'F2', 9.5), MARGIN_X + 12, y + 26, 'F2', 9.5);
  p1.setFillRgb(0.3, 0.35, 0.45);
  p1.drawText(
    p1.truncateText(`${roleLabel} | ${departmentOrSubtitle}`, 240, 'F1', 8),
    MARGIN_X + 12,
    y + 39,
    'F1',
    8
  );
  if (phone) {
    p1.drawText(`Phone: ${phone}`, MARGIN_X + 12, y + 49, 'F1', 7.2);
  }

  p1.setFillRgb(0.39, 0.45, 0.55);
  p1.drawText('ASSIGNED SHIFT WINDOW (ASIA/KARACHI PKT)', infoColX + 12, y + 14, 'F2', 6.8);
  p1.setFillRgb(0, 0.137, 0.737);
  p1.drawText(formatShiftWindowPKT(shiftStart, shiftEnd), infoColX + 12, y + 27, 'F2', 9.5);
  p1.setFillRgb(0.3, 0.35, 0.45);
  p1.drawText(`Grace Time: ${graceMins} min | Late after ${cutoffStr} PKT`, infoColX + 12, y + 39, 'F1', 7.8);
  p1.drawText(`Daily Reference: ${formatPKR(dailyRef.perDayRate)}/day | Earned (${dailyRef.elapsedDays}/${dailyRef.daysInMonth}d): ${formatPKR(dailyRef.dailyEarnedReference)}`, infoColX + 12, y + 49, 'F1', 7.1);

  // Section 2: Attendance, Leaves & Late Policy Summary Strip (6 cards)
  y += infoH + 10;
  p1.setFillRgb(0, 0, 0);
  p1.drawText('ATTENDANCE, LEAVES & LATE POLICY SUMMARY (3 LATES = 1 ABSENT)', MARGIN_X, y + 8, 'F2', 7.8);
  y += 13;

  const stripH = 38;
  const stats = [
    { label: 'PRESENT', value: `${logSummary.presentCount}d`, sub: `${logSummary.halfDayCount}d half` },
    { label: 'ABSENT', value: `${breakdown.absentOffDays}d`, sub: 'Unexcused' },
    { label: 'PAID LEAVES', value: `${breakdown.paidLeaveDays}d`, sub: 'PKR 0 ded.' },
    { label: 'UNPAID LEAVES', value: `${breakdown.unpaidLeaveDays}d`, sub: `${formatPKR(breakdown.unpaidLeaveSuggestedAmount)} ref` },
    { label: 'TOTAL LATES', value: `${breakdown.lateCount}`, sub: `${breakdown.remainingLates}/${LATES_PER_ABSENT} rem.` },
    { label: 'CONV. ABSENTS', value: `${breakdown.lateConvertedAbsents}d`, sub: `${formatPKR(breakdown.suggestedLateDeduction)} ref` },
  ];
  const statW = CONTENT_WIDTH / stats.length;
  p1.setFillRgb(0.957, 0.965, 0.988);
  p1.fillRect(MARGIN_X, y, CONTENT_WIDTH, stripH);
  p1.setStrokeRgb(0.831, 0.847, 0.91);
  p1.strokeRect(MARGIN_X, y, CONTENT_WIDTH, stripH);

  stats.forEach((s, i) => {
    const sx = MARGIN_X + i * statW;
    if (i > 0) p1.drawLine(sx, y + 5, sx, y + stripH - 5);
    p1.setFillRgb(0.39, 0.45, 0.55);
    p1.drawText(s.label, sx + 8, y + 12, 'F2', 6.5);
    p1.setFillRgb(0, 0, 0);
    p1.drawText(s.value, sx + 8, y + 25, 'F2', 10.5);
    p1.setFillRgb(0.35, 0.42, 0.5);
    p1.drawText(s.sub, sx + 8, y + 34, 'F1', 6.3);
  });

  // Section 3: Salary & Adjustments Summary (2-column compact table)
  y += stripH + 12;
  p1.setFillRgb(0, 0, 0);
  p1.fillRect(MARGIN_X, y, CONTENT_WIDTH, 20);
  p1.setFillRgb(1, 1, 1);
  p1.drawText('SALARY & ADJUSTMENTS SUMMARY (PKR)', MARGIN_X + 10, y + 13, 'F2', 7.8);
  p1.drawText('NON-AUTOMATIC LEAVE POLICY', PAGE_WIDTH - MARGIN_X - 10, y + 13, 'F1', 6.8, 'right');
  y += 20;

  const salRows: Array<{ label: string; value: string; isRed?: boolean; isGreen?: boolean }> = [
    { label: `Base Monthly Salary (${dailyRef.daysInMonth} days)`, value: formatPKR(safeBase) },
    { label: `Per-Day Rate (Earned ref: ${formatPKR(dailyRef.dailyEarnedReference)})`, value: `${formatPKR(dailyRef.perDayRate)} / day` },
    { label: 'Medical Allowance', value: safeMedical > 0 ? `+ ${formatPKR(safeMedical)}` : formatPKR(0), isGreen: safeMedical > 0 },
    { label: 'Bonus / Extra Allowance', value: safeBonus > 0 ? `+ ${formatPKR(safeBonus)}` : formatPKR(0), isGreen: safeBonus > 0 },
    { label: 'Gross Payable', value: formatPKR(grossEarnings), isGreen: true },
    { label: 'Provident Fund (PF) Deduction', value: safePf > 0 ? `- ${formatPKR(safePf)}` : formatPKR(0), isRed: safePf > 0 },
    {
      label: `Applied Leave Deduction (Ref: ${formatPKR(breakdown.suggestedLeaveDeduction)})`,
      value: safeLeaveDed > 0 ? `- ${formatPKR(safeLeaveDed)}` : formatPKR(0),
      isRed: safeLeaveDed > 0,
    },
    { label: 'Other Deductions', value: safeOther > 0 ? `- ${formatPKR(safeOther)}` : formatPKR(0), isRed: safeOther > 0 },
  ];

  const rowH = 17;
  const halfW = CONTENT_WIDTH / 2;
  const leftCount = 4;
  for (let i = 0; i < leftCount; i += 1) {
    const ry = y + i * rowH;
    p1.setFillRgb(i % 2 === 0 ? 1 : 0.98, i % 2 === 0 ? 1 : 0.985, i % 2 === 0 ? 1 : 0.996);
    p1.fillRect(MARGIN_X, ry, CONTENT_WIDTH, rowH);
    p1.setStrokeRgb(0.87, 0.89, 0.94);
    p1.setLineWidth(0.5);
    p1.strokeRect(MARGIN_X, ry, CONTENT_WIDTH, rowH);
    p1.drawLine(MARGIN_X + halfW, ry, MARGIN_X + halfW, ry + rowH);

    const lr = salRows[i];
    p1.setFillRgb(0.15, 0.2, 0.28);
    p1.drawText(lr.label, MARGIN_X + 8, ry + 11.5, 'F1', 7.3);
    p1.setFillRgb(lr.isGreen ? 0.016 : 0, lr.isGreen ? 0.471 : 0, lr.isGreen ? 0.341 : 0);
    p1.drawText(lr.value, MARGIN_X + halfW - 8, ry + 11.5, 'F3', 7.8, 'right');

    const rr = salRows[i + leftCount];
    p1.setFillRgb(0.15, 0.2, 0.28);
    p1.drawText(rr.label, MARGIN_X + halfW + 8, ry + 11.5, 'F1', 7.3);
    p1.setFillRgb(rr.isRed ? 0.624 : rr.isGreen ? 0.016 : 0, rr.isRed ? 0.071 : rr.isGreen ? 0.471 : 0, rr.isRed ? 0.224 : rr.isGreen ? 0.341 : 0);
    p1.drawText(rr.value, PAGE_WIDTH - MARGIN_X - 8, ry + 11.5, 'F3', 7.8, 'right');
  }
  y += leftCount * rowH;

  // Net Payable Strip
  const netH = 30;
  p1.setFillRgb(0.933, 0.949, 1);
  p1.fillRect(MARGIN_X, y, CONTENT_WIDTH, netH);
  p1.setStrokeRgb(0, 0.137, 0.737);
  p1.setLineWidth(1.1);
  p1.strokeRect(MARGIN_X, y, CONTENT_WIDTH, netH);

  p1.setFillRgb(0.3, 0.35, 0.45);
  p1.drawText(
    `Total Deductions: ${formatPKR(totalDeductions)}  |  Pending Leave Days (Awareness): ${breakdown.pendingLeaveDays}${
      paidAt ? `  |  Date: ${formatIsoDateReadable(paidAt)}` : ''
    }`,
    MARGIN_X + 10,
    y + 12,
    'F1',
    6.9
  );
  if (remarks) {
    p1.drawText(p1.truncateText(`Note: ${remarks}`, 310, 'F1', 6.8), MARGIN_X + 10, y + 23, 'F1', 6.8);
  } else {
    p1.drawText('Unpaid leaves & 3=1 late conversions are reference only unless explicitly applied.', MARGIN_X + 10, y + 23, 'F1', 6.7);
  }

  p1.setFillRgb(0, 0.137, 0.737);
  p1.drawText('NET PAYABLE', PAGE_WIDTH - MARGIN_X - 10, y + 10.5, 'F2', 6.8, 'right');
  p1.drawText(formatPKR(netPayable), PAGE_WIDTH - MARGIN_X - 10, y + 24, 'F2', 13, 'right');

  // Section 4: Daily Attendance Log Table (with automatic pagination)
  y += netH + 14;
  const colWidths = [88, 86, 70, 70, 62, 52, CONTENT_WIDTH - 428]; // last column = Remarks/Note (99pt)
  const colHeaders = ['DATE', 'STATUS', 'CHECK-IN (PKT)', 'CHECK-OUT (PKT)', 'DURATION', 'LATE (+m)', 'REMARKS / LEAVE'];

  const drawTableHeader = (canvas: PdfPageCanvas, topY: number) => {
    canvas.setFillRgb(0, 0.137, 0.737);
    canvas.fillRect(MARGIN_X, topY, CONTENT_WIDTH, 19);
    canvas.setFillRgb(1, 1, 1);
    let cx = MARGIN_X;
    colHeaders.forEach((h, i) => {
      canvas.drawText(h, cx + 6, topY + 12.5, 'F2', 6.7);
      cx += colWidths[i];
    });
    return topY + 19;
  };

  let curCanvas = p1;
  curCanvas.setFillRgb(0, 0, 0);
  curCanvas.drawText(`DAILY ATTENDANCE & LEAVE LOG (${dailyRows.length} RECORD${dailyRows.length === 1 ? '' : 'S'})`, MARGIN_X, y + 7, 'F2', 7.8);
  y += 12;
  y = drawTableHeader(curCanvas, y);

  const bottomLimit = PAGE_HEIGHT - 44;
  const logRowH = 16.5;

  if (dailyRows.length === 0) {
    curCanvas.setFillRgb(0.98, 0.985, 0.996);
    curCanvas.fillRect(MARGIN_X, y, CONTENT_WIDTH, 26);
    curCanvas.setStrokeRgb(0.87, 0.89, 0.94);
    curCanvas.setLineWidth(0.5);
    curCanvas.strokeRect(MARGIN_X, y, CONTENT_WIDTH, 26);
    curCanvas.setFillRgb(0.39, 0.45, 0.55);
    curCanvas.drawText(
      `No daily attendance or leave entries recorded for ${payMonth}.`,
      MARGIN_X + CONTENT_WIDTH / 2,
      y + 16,
      'F1',
      7.8,
      'center'
    );
  } else {
    dailyRows.forEach((row, idx) => {
      if (y + logRowH > bottomLimit) {
        curCanvas = new PdfPageCanvas();
        pages.push(curCanvas);
        y = 32;
        curCanvas.setFillRgb(0, 0.137, 0.737);
        curCanvas.drawText(
          `${employeeName} | ${payMonth} — Daily Attendance Log (Continued)`,
          MARGIN_X,
          y,
          'F2',
          9.2
        );
        y += 10;
        y = drawTableHeader(curCanvas, y);
      }

      if (idx % 2 === 1) {
        curCanvas.setFillRgb(0.968, 0.975, 0.994);
        curCanvas.fillRect(MARGIN_X, y, CONTENT_WIDTH, logRowH);
      }
      curCanvas.setStrokeRgb(0.88, 0.9, 0.94);
      curCanvas.setLineWidth(0.45);
      curCanvas.strokeRect(MARGIN_X, y, CONTENT_WIDTH, logRowH);

      let cx = MARGIN_X;
      curCanvas.setFillRgb(0, 0, 0);
      curCanvas.drawText(formatShortDateFromIso(row.date), cx + 6, y + 11.2, 'F3', 6.9);
      cx += colWidths[0];

      const isBad = row.status === 'Absent' || row.status === 'Unpaid Leave';
      const isWarn = row.status === 'Late' || row.status === 'Pending Leave';
      const isGood = row.status === 'Present' || row.status === 'Paid Leave';
      curCanvas.setFillRgb(
        isBad ? 0.65 : isWarn ? 0.72 : isGood ? 0.02 : 0.1,
        isBad ? 0.08 : isWarn ? 0.34 : isGood ? 0.45 : 0.18,
        isBad ? 0.2 : isWarn ? 0.04 : isGood ? 0.28 : 0.55
      );
      curCanvas.drawText(row.status, cx + 6, y + 11.2, 'F2', 6.9);
      cx += colWidths[1];

      curCanvas.setFillRgb(0.15, 0.2, 0.28);
      curCanvas.drawText(row.checkInTime ? formatShiftTimePKT(row.checkInTime) : '-', cx + 6, y + 11.2, 'F3', 6.8);
      cx += colWidths[2];

      curCanvas.drawText(row.checkOutTime ? formatShiftTimePKT(row.checkOutTime) : '-', cx + 6, y + 11.2, 'F3', 6.8);
      cx += colWidths[3];

      curCanvas.drawText(row.workedDuration ?? '-', cx + 6, y + 11.2, 'F3', 6.8);
      cx += colWidths[4];

      curCanvas.setFillRgb(row.lateMinutes > 0 ? 0.72 : 0.45, row.lateMinutes > 0 ? 0.26 : 0.5, row.lateMinutes > 0 ? 0.04 : 0.58);
      curCanvas.drawText(row.lateMinutes > 0 ? `+${row.lateMinutes}m` : '-', cx + 6, y + 11.2, 'F3', 6.8);
      cx += colWidths[5];

      curCanvas.setFillRgb(0.32, 0.38, 0.46);
      curCanvas.drawText(
        curCanvas.truncateText(row.note || '-', colWidths[6] - 10, 'F1', 6.6),
        cx + 6,
        y + 11.2,
        'F1',
        6.6
      );

      y += logRowH;
    });
  }

  // Stamp footers on all pages
  const totalPages = pages.length;
  pages.forEach((canvas, idx) => drawFooter(canvas, payMonth, idx + 1, totalPages));

  return {
    bytes: assembleMultiPagePdf(pages.map((p) => p.toStream())),
    pageCount: totalPages,
  };
}

function employeeIdFrom(payload: EmployeeMonthlyReportPayload): string {
  return payload.employeeId;
}

/** Downloads the Complete Monthly Employee Report as a crisp A4 Portrait PDF. */
export function downloadEmployeeMonthlyReportPdf(
  payload: EmployeeMonthlyReportPayload
): GeneratedMonthlyReportPdfResult {
  const { bytes, pageCount } = buildEmployeeMonthlyReportPdfBytes(payload);
  const fileName = buildReportFileName(payload.employeeName, payload.monthKey);

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      fileName,
      byteSize: bytes.byteLength,
      pageCount,
    };
  }

  const blob = new Blob([bytes.buffer.slice(0) as ArrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => URL.revokeObjectURL(url), 5000);

  return {
    fileName,
    byteSize: bytes.byteLength,
    pageCount,
  };
}

/** Prints the Complete Monthly Employee Report in crisp A4 Portrait layout via hidden iframe (safe inside AI Studio iframe). */
export function printEmployeeMonthlyReport(payload: EmployeeMonthlyReportPayload): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const {
    schoolName,
    isMainCampus,
    parentSchoolName,
    city,
    schoolPhone,
    employeeId,
    employeeName,
    roleLabel,
    departmentOrSubtitle,
    phone,
    monthKey,
    payMonth,
    baseSalary,
    medicalAllowance,
    bonus,
    pfDeduction,
    otherDeductions,
    appliedLeaveDeduction,
    status,
    paidAt,
    remarks,
    breakdown,
    attendanceRecords,
    leaveRequests,
    schoolId,
  } = payload;

  const safeBase = Math.max(0, Math.round(Number(baseSalary) || 0));
  const safeMedical = Math.max(0, Math.round(Number(medicalAllowance) || 0));
  const safeBonus = Math.max(0, Math.round(Number(bonus) || 0));
  const safePf = Math.max(0, Math.round(Number(pfDeduction) || 0));
  const safeOther = Math.max(0, Math.round(Number(otherDeductions) || 0));
  const safeLeaveDed = Math.max(0, Math.round(Number(appliedLeaveDeduction) || 0));
  const grossEarnings = safeBase + safeMedical + safeBonus;
  const totalDeductions = safePf + safeLeaveDed + safeOther;
  const netPayable = computePayslipNetPayable(
    safeBase,
    safeBonus,
    safeOther,
    safeLeaveDed,
    safeMedical,
    safePf
  );
  const shiftStart = normalizeShiftStartTime(payload.shiftStartTime ?? breakdown.shiftStartTime);
  const shiftEnd = normalizeShiftEndTime(payload.shiftEndTime);
  const graceMins = normalizeGraceMinutes(payload.graceMinutes ?? breakdown.graceMinutes);
  const cutoffStr = formatShiftTimePKT(computeLateCutoffHHMM(shiftStart, graceMins));
  const dailyRef = computeDailySalaryReference(safeBase, monthKey);
  const dailyRows = buildMonthlyDailyLogRows(employeeId, monthKey, attendanceRecords, leaveRequests, {
    schoolId,
    employeeName,
    shiftStartTime: shiftStart,
    graceMinutes: graceMins,
  });
  const logSummary = summarizeAttendanceLog(dailyRows);

  const campusMeta = [
    isMainCampus === false
      ? `Branch Campus${parentSchoolName ? ` · ${parentSchoolName}` : ''}`
      : 'Main Campus',
    city,
    schoolPhone,
  ]
    .filter(Boolean)
    .join(' · ');

  const rowsHtml =
    dailyRows.length === 0
      ? `<tr><td colspan="7" class="empty">No daily attendance or leave entries recorded for ${escapeHtml(payMonth)}.</td></tr>`
      : dailyRows
          .map(
            (r) => `
        <tr>
          <td class="mono">${escapeHtml(formatShortDateFromIso(r.date))}</td>
          <td class="status-${escapeHtml(r.status.toLowerCase().replace(/\s+/g, '-'))}"><strong>${escapeHtml(r.status)}</strong></td>
          <td class="mono">${r.checkInTime ? escapeHtml(formatShiftTimePKT(r.checkInTime)) : '—'}</td>
          <td class="mono">${r.checkOutTime ? escapeHtml(formatShiftTimePKT(r.checkOutTime)) : '—'}</td>
          <td class="mono">${r.workedDuration ? escapeHtml(r.workedDuration) : '—'}</td>
          <td class="mono">${r.lateMinutes > 0 ? `+${r.lateMinutes}m` : '—'}</td>
          <td>${escapeHtml(r.note || '—')}</td>
        </tr>`
          )
          .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Monthly Employee Report - ${escapeHtml(employeeName)} (${escapeHtml(monthKey)})</title>
<style>
  @page { size: A4 portrait; margin: 12mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #000000; background: #ffffff; font-size: 11px; line-height: 1.35; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .banner { background: #0023BC; color: #ffffff; padding: 14px 16px; display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
  .accent { height: 4px; background: #B8F00F; }
  .eyebrow { color: #B8F00F; font-size: 9px; font-weight: 700; letter-spacing: 0.08em; }
  .school { font-size: 16px; font-weight: 700; margin: 3px 0; }
  .muted-light { color: #dbe4ff; font-size: 9.5px; }
  .period { text-align: right; white-space: nowrap; }
  .status-pill { display: inline-block; margin-top: 6px; padding: 3px 8px; border-radius: 3px; font-size: 9px; font-weight: 700; background: ${status === 'PAID' ? '#B8F00F' : '#fef3c7'}; color: #000000; }
  .box { border: 1px solid #d4d8e8; background: #f4f6fc; padding: 10px 12px; margin-top: 10px; display: grid; grid-template-columns: 1fr 1fr; gap: 12px; break-inside: avoid; }
  .label { font-size: 8px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
  .val { font-size: 11.5px; font-weight: 700; margin-top: 2px; }
  .section-title { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin: 12px 0 5px; }
  .stats { display: grid; grid-template-columns: repeat(6, 1fr); border: 1px solid #d4d8e8; background: #f4f6fc; break-inside: avoid; }
  .stat { padding: 7px 8px; border-right: 1px solid #d4d8e8; }
  .stat:last-child { border-right: none; }
  .stat .num { font-size: 13px; font-weight: 700; margin-top: 2px; }
  .stat .sub { font-size: 8px; color: #475569; }
  table { width: 100%; border-collapse: collapse; margin-top: 4px; }
  .sal-table td { border: 1px solid #d4d8e8; padding: 5px 8px; font-size: 9.5px; }
  .sal-head { background: #000000; color: #ffffff; font-size: 8.5px; font-weight: 700; padding: 6px 8px; display: flex; justify-content: space-between; margin-top: 12px; }
  .net-bar { border: 1.5px solid #0023BC; background: #eef2ff; padding: 8px 12px; display: flex; justify-content: space-between; align-items: center; break-inside: avoid; }
  .net-amt { color: #0023BC; font-size: 16px; font-weight: 800; font-family: monospace; }
  .log-table { break-inside: auto; }
  .log-table thead { display: table-header-group; }
  .log-table tr { break-inside: avoid; }
  .log-table th { background: #0023BC; color: #ffffff; text-align: left; padding: 5px 6px; font-size: 8px; font-weight: 700; }
  .log-table td { border: 1px solid #e2e8f0; padding: 4px 6px; font-size: 8.8px; }
  .log-table tbody tr:nth-child(even) { background: #f8fafc; }
  .mono { font-family: "Courier New", Courier, monospace; }
  .right { text-align: right; }
  .green { color: #047857; font-weight: 700; }
  .red { color: #9f1239; font-weight: 700; }
  .status-absent, .status-unpaid-leave { color: #9f1239; }
  .status-late, .status-pending-leave { color: #b45309; }
  .status-present, .status-paid-leave { color: #047857; }
  .empty { text-align: center; color: #64748b; padding: 14px; }
  .footer { margin-top: 12px; padding-top: 6px; border-top: 1px solid #d4d8e8; display: flex; justify-content: space-between; font-size: 8px; color: #64748b; }
</style>
</head>
<body>
  <div class="banner">
    <div>
      <div class="eyebrow">IDENTITY COMPLETE MONTHLY EMPLOYEE REPORT (A4)</div>
      <div class="school">${escapeHtml(schoolName)}</div>
      <div class="muted-light">${escapeHtml(campusMeta)}</div>
      <div class="muted-light">Generated: ${escapeHtml(formatShortDateFromIso(dailyRef.asOfDateIso))} ${escapeHtml(formatShiftTimePKT(getCurrentKarachiHHMM()))} PKT</div>
    </div>
    <div class="period">
      <div class="muted-light">REPORT PERIOD</div>
      <div style="font-size:14px;font-weight:700;">${escapeHtml(payMonth)}</div>
      <span class="status-pill">STATUS: ${escapeHtml(status)}</span>
    </div>
  </div>
  <div class="accent"></div>

  <div class="box">
    <div>
      <div class="label">Employee</div>
      <div class="val">${escapeHtml(employeeName)}</div>
      <div style="font-size:9.5px;color:#334155;">${escapeHtml(roleLabel)} · ${escapeHtml(departmentOrSubtitle)}</div>
      ${phone ? `<div style="font-size:9px;color:#475569;" class="mono">${escapeHtml(phone)}</div>` : ''}
    </div>
    <div>
      <div class="label">Assigned Shift Window (Asia/Karachi PKT)</div>
      <div class="val mono" style="color:#0023BC;">${escapeHtml(formatShiftWindowPKT(shiftStart, shiftEnd))}</div>
      <div style="font-size:9.5px;color:#334155;">Grace Time: ${graceMins} min · Late after ${escapeHtml(cutoffStr)} PKT</div>
      <div style="font-size:9px;color:#475569;" class="mono">Per-Day: ${escapeHtml(formatPKR(dailyRef.perDayRate))} · Earned (${dailyRef.elapsedDays}/${dailyRef.daysInMonth}d): ${escapeHtml(formatPKR(dailyRef.dailyEarnedReference))}</div>
    </div>
  </div>

  <div class="section-title">Attendance, Leaves &amp; Late Policy Summary (3 Lates = 1 Absent)</div>
  <div class="stats">
    <div class="stat"><div class="label">Present</div><div class="num">${logSummary.presentCount}d</div><div class="sub">${logSummary.halfDayCount}d half day</div></div>
    <div class="stat"><div class="label">Absent</div><div class="num">${breakdown.absentOffDays}d</div><div class="sub">Unexcused</div></div>
    <div class="stat"><div class="label">Paid Leaves</div><div class="num">${breakdown.paidLeaveDays}d</div><div class="sub">PKR 0 ded.</div></div>
    <div class="stat"><div class="label">Unpaid Leaves</div><div class="num">${breakdown.unpaidLeaveDays}d</div><div class="sub">${escapeHtml(formatPKR(breakdown.unpaidLeaveSuggestedAmount))} ref</div></div>
    <div class="stat"><div class="label">Total Lates</div><div class="num">${breakdown.lateCount}</div><div class="sub">${breakdown.remainingLates}/${LATES_PER_ABSENT} rem.</div></div>
    <div class="stat"><div class="label">Conv. Absents</div><div class="num">${breakdown.lateConvertedAbsents}d</div><div class="sub">${escapeHtml(formatPKR(breakdown.suggestedLateDeduction))} ref</div></div>
  </div>

  <div class="sal-head">
    <span>SALARY &amp; ADJUSTMENTS SUMMARY (PKR)</span>
    <span>Non-Automatic Deduction Policy</span>
  </div>
  <table class="sal-table">
    <tbody>
      <tr>
        <td style="width:32%;">Base Monthly Salary (${dailyRef.daysInMonth}d)</td>
        <td class="mono right" style="width:18%;"><strong>${escapeHtml(formatPKR(safeBase))}</strong></td>
        <td style="width:32%;">Gross Payable</td>
        <td class="mono right green" style="width:18%;">${escapeHtml(formatPKR(grossEarnings))}</td>
      </tr>
      <tr>
        <td>Per-Day Rate (Earned ref: ${escapeHtml(formatPKR(dailyRef.dailyEarnedReference))})</td>
        <td class="mono right">${escapeHtml(formatPKR(dailyRef.perDayRate))} / day</td>
        <td>Provident Fund (PF) Deduction</td>
        <td class="mono right ${safePf > 0 ? 'red' : ''}">${safePf > 0 ? `- ${escapeHtml(formatPKR(safePf))}` : escapeHtml(formatPKR(0))}</td>
      </tr>
      <tr>
        <td>Medical Allowance</td>
        <td class="mono right ${safeMedical > 0 ? 'green' : ''}">${safeMedical > 0 ? `+ ${escapeHtml(formatPKR(safeMedical))}` : escapeHtml(formatPKR(0))}</td>
        <td>Applied Leave Ded. (Ref: ${escapeHtml(formatPKR(breakdown.suggestedLeaveDeduction))})</td>
        <td class="mono right ${safeLeaveDed > 0 ? 'red' : ''}">${safeLeaveDed > 0 ? `- ${escapeHtml(formatPKR(safeLeaveDed))}` : escapeHtml(formatPKR(0))}</td>
      </tr>
      <tr>
        <td>Bonus / Extra Allowance</td>
        <td class="mono right ${safeBonus > 0 ? 'green' : ''}">${safeBonus > 0 ? `+ ${escapeHtml(formatPKR(safeBonus))}` : escapeHtml(formatPKR(0))}</td>
        <td>Other Deductions</td>
        <td class="mono right ${safeOther > 0 ? 'red' : ''}">${safeOther > 0 ? `- ${escapeHtml(formatPKR(safeOther))}` : escapeHtml(formatPKR(0))}</td>
      </tr>
    </tbody>
  </table>

  <div class="net-bar">
    <div style="font-size:9px;color:#334155;">
      <div><strong>Total Deductions:</strong> <span class="mono">${escapeHtml(formatPKR(totalDeductions))}</span> · <strong>Pending Leaves (awareness):</strong> ${breakdown.pendingLeaveDays}d${paidAt ? ` · <strong>Date:</strong> ${escapeHtml(formatIsoDateReadable(paidAt))}` : ''}</div>
      <div>${remarks ? `<strong>Note:</strong> ${escapeHtml(remarks)}` : 'Unpaid leaves &amp; 3=1 late conversions are suggested references only unless applied by school admin.'}</div>
    </div>
    <div style="text-align:right;white-space:nowrap;">
      <div class="label" style="color:#0023BC;">Net Payable</div>
      <div class="net-amt">${escapeHtml(formatPKR(netPayable))}</div>
    </div>
  </div>

  <div class="section-title">Daily Attendance &amp; Leave Log (${dailyRows.length} record${dailyRows.length === 1 ? '' : 's'})</div>
  <table class="log-table">
    <thead>
      <tr>
        <th style="width:14%;">Date</th>
        <th style="width:15%;">Status</th>
        <th style="width:13%;">Check-In (PKT)</th>
        <th style="width:13%;">Check-Out (PKT)</th>
        <th style="width:10%;">Duration</th>
        <th style="width:9%;">Late</th>
        <th>Remarks / Leave</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>

  <div class="footer">
    <span>HR &amp; Payroll Report · All amounts in PKR · Asia/Karachi (PKT)</span>
    <span>${escapeHtml(monthKey)} · ${escapeHtml(employeeName)}</span>
  </div>
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();

  const cleanup = () => {
    window.setTimeout(() => {
      if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }, 1000);
  };

  window.setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      cleanup();
    }
  }, 150);
}
