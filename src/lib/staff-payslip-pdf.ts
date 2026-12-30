import {
  PayslipPaymentStatus,
  StaffMember,
  computePayslipNetPayable,
  formatIsoDateReadable,
  formatPKR,
  getTodayIsoDate,
  parsePayMonthParts,
} from './types';

export interface StaffPayslipPdfPayload {
  staff: StaffMember;
  campusName: string;
  isMain?: boolean;
  city?: string;
  phone?: string;
  parentSchoolName?: string | null;
  payMonth: string;
  baseSalary: number;
  medicalAllowance?: number;
  bonus: number;
  pfDeduction?: number;
  deductions: number; // Other / manual deductions
  paidLeaveDays?: number;
  unpaidLeaveDays?: number;
  absentOffDays?: number;
  totalOffDays?: number;
  suggestedLeaveDeduction?: number;
  unpaidLeaveDeduction?: number;
  unpaidLeaveNote?: string;
  unpaidLeaveReasonLines?: string[];
  perDayRate?: number;
  daysInMonth?: number;
  status: PayslipPaymentStatus;
  paidAt?: string;
  remarks?: string;
}

export interface GeneratedStaffPayslipPdfResult {
  fileName: string;
  byteSize: number;
}

const PAGE_WIDTH = 595;
const PAGE_HEIGHT = 842;
const MARGIN_X = 40;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2; // 515pt

function sanitizePdfText(input: string): string {
  const normalized = (input ?? '')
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

function wrapLines(
  text: string,
  maxWidth: number,
  fontSize: number,
  font: 'F1' | 'F2' | 'F3'
): string[] {
  const cleaned = (text ?? '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u00b7/g, '|')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return [];

  const words = cleaned.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (estimateWidth(candidate, fontSize, font) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

class PdfCanvasBuilder {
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
    align: 'left' | 'right' = 'left'
  ) {
    const escaped = sanitizePdfText(text);
    const drawX = align === 'right' ? x - estimateWidth(escaped, fontSize, font) : x;
    const pdfY = PAGE_HEIGHT - baselineTopY;
    this.commands.push(
      `BT /${font} ${fontSize.toFixed(1)} Tf 1 0 0 1 ${drawX.toFixed(2)} ${pdfY.toFixed(
        2
      )} Tm (${escaped}) Tj ET`
    );
  }

  toStream(): string {
    return this.commands.join('\n');
  }
}

export function buildStaffPayslipFileName(staffName: string, payMonth: string): string {
  const { month, year } = parsePayMonthParts(payMonth);
  const safeName =
    (staffName || 'Employee')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^A-Za-z0-9_-]/g, '')
      .replace(/-+/g, '-') || 'Employee';
  return `Staff-Payslip-${safeName}-${month}-${year}.pdf`;
}

export function buildStaffPayslipPdfBytes(payload: StaffPayslipPdfPayload): Uint8Array {
  const {
    staff,
    campusName,
    payMonth,
    baseSalary,
    medicalAllowance = 0,
    bonus,
    pfDeduction = 0,
    deductions,
    paidLeaveDays = 0,
    unpaidLeaveDays = 0,
    absentOffDays = 0,
    totalOffDays,
    suggestedLeaveDeduction = 0,
    unpaidLeaveDeduction = 0,
    daysInMonth,
    status,
    paidAt,
    remarks,
  } = payload;
  const computedTotalOffDays =
    totalOffDays !== undefined
      ? totalOffDays
      : paidLeaveDays + unpaidLeaveDays + absentOffDays;
  const safeBase = Math.max(0, Math.round(Number(baseSalary) || 0));
  const safeMedical = Math.max(0, Math.round(Number(medicalAllowance) || 0));
  const safeBonus = Math.max(0, Math.round(Number(bonus) || 0));
  const safePf = Math.max(0, Math.round(Number(pfDeduction) || 0));
  const safeOtherDeductions = Math.max(0, Math.round(Number(deductions) || 0));
  const safeUnpaidDeduction = Math.max(0, Math.round(Number(unpaidLeaveDeduction) || 0));
  const grossEarnings = safeBase + safeMedical + safeBonus;
  const totalDeductions = safePf + safeUnpaidDeduction + safeOtherDeductions;
  const netPayable = computePayslipNetPayable(
    safeBase,
    safeBonus,
    safeOtherDeductions,
    safeUnpaidDeduction,
    safeMedical,
    safePf
  );
  const c = new PdfCanvasBuilder();

  // White page backdrop
  c.setFillRgb(1, 1, 1);
  c.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);

  const sheetTop = 36;
  const sheetLeft = MARGIN_X;
  const rightPadX = sheetLeft + CONTENT_WIDTH - 20;

  // Royal Blue Header (#0023BC)
  const headerH = 98;
  c.setFillRgb(0, 0.137, 0.737);
  c.fillRect(sheetLeft, sheetTop, CONTENT_WIDTH, headerH);

  // Lime Green Accent Bar (#B8F00F)
  c.setFillRgb(0.722, 0.941, 0.059);
  c.fillRect(sheetLeft, sheetTop + headerH, CONTENT_WIDTH, 5);

  c.setFillRgb(0.722, 0.941, 0.059);
  c.drawText('IDENTITY OFFICIAL STAFF SALARY SLIP', sheetLeft + 20, sheetTop + 26, 'F2', 8.5);

  c.setFillRgb(1, 1, 1);
  c.drawText(campusName, sheetLeft + 20, sheetTop + 50, 'F2', 17);

  const campusLevelText =
    payload.isMain === false
      ? `Branch Campus${payload.parentSchoolName ? ` (${payload.parentSchoolName})` : ''}`
      : 'Main School Campus';
  const campusSubLine = [campusLevelText, payload.city, payload.phone]
    .filter(Boolean)
    .join('  |  ');
  c.setFillRgb(0.84, 0.89, 1);
  c.drawText(campusSubLine, sheetLeft + 20, sheetTop + 70, 'F1', 9);

  c.setFillRgb(0.75, 0.83, 1);
  c.drawText(
    'Principal Payroll Copy  |  Faculty & Staff Payroll  |  Currency: PKR',
    sheetLeft + 20,
    sheetTop + 85,
    'F1',
    8
  );

  // Right Period & Status
  c.setFillRgb(0.78, 0.85, 1);
  c.drawText('PAY PERIOD', rightPadX, sheetTop + 26, 'F2', 8, 'right');
  c.setFillRgb(1, 1, 1);
  c.drawText(payMonth, rightPadX, sheetTop + 44, 'F2', 12.5, 'right');

  const badgeW = 96;
  const badgeH = 22;
  const badgeX = rightPadX - badgeW;
  const badgeY = sheetTop + 58;
  if (status === 'PAID') {
    c.setFillRgb(0.722, 0.941, 0.059);
    c.fillRect(badgeX, badgeY, badgeW, badgeH);
    c.setFillRgb(0, 0, 0);
  } else {
    c.setFillRgb(1, 0.953, 0.78);
    c.fillRect(badgeX, badgeY, badgeW, badgeH);
    c.setFillRgb(0.573, 0.251, 0.055);
  }
  c.drawText(
    status === 'PAID' ? 'STATUS: PAID' : 'STATUS: PENDING',
    badgeX + badgeW - 10,
    badgeY + 14.5,
    'F2',
    8.5,
    'right'
  );

  // Metadata Strip
  let y = sheetTop + headerH + 17;
  const metaH = 44;
  c.setFillRgb(0.957, 0.965, 0.988);
  c.fillRect(sheetLeft, y, CONTENT_WIDTH, metaH);
  c.setStrokeRgb(0.831, 0.847, 0.91);
  c.setLineWidth(0.75);
  c.strokeRect(sheetLeft, y, CONTENT_WIDTH, metaH);

  const metaCols = [
    { label: 'DESIGNATION', value: staff.roleTitle },
    { label: 'DEPARTMENT', value: staff.department },
    { label: 'PAY MONTH / YEAR', value: payMonth },
    {
      label: status === 'PAID' ? 'PAID DATE' : 'ISSUE DATE',
      value: formatIsoDateReadable(paidAt || getTodayIsoDate()),
    },
  ];
  const colW = CONTENT_WIDTH / 4;
  metaCols.forEach((col, idx) => {
    const colX = sheetLeft + idx * colW;
    if (idx > 0) {
      c.setStrokeRgb(0.831, 0.847, 0.91);
      c.drawLine(colX, y + 7, colX, y + metaH - 7);
    }
    c.setFillRgb(0.39, 0.45, 0.55);
    c.drawText(col.label, colX + 12, y + 16, 'F2', 7.5);
    c.setFillRgb(0, 0, 0);
    c.drawText(col.value, colX + 12, y + 32, 'F2', 9);
  });

  // Employee Details Box
  y += metaH + 16;
  const infoBoxH = 84;
  c.setFillRgb(1, 1, 1);
  c.fillRect(sheetLeft, y, CONTENT_WIDTH, infoBoxH);
  c.setStrokeRgb(0.831, 0.847, 0.91);
  c.strokeRect(sheetLeft, y, CONTENT_WIDTH, infoBoxH);

  c.setFillRgb(0.933, 0.949, 1);
  c.fillRect(sheetLeft, y, CONTENT_WIDTH, 22);
  c.setFillRgb(0, 0.137, 0.737);
  c.drawText('EMPLOYEE DETAILS', sheetLeft + 14, y + 14.5, 'F2', 8.5);

  const leftColX = sheetLeft + 14;
  const midColX = sheetLeft + 272;

  c.setFillRgb(0.39, 0.45, 0.55);
  c.drawText('Employee Name', leftColX, y + 42, 'F1', 8.5);
  c.setFillRgb(0, 0, 0);
  c.drawText(staff.name, leftColX + 94, y + 42, 'F2', 10.5);

  c.setFillRgb(0.39, 0.45, 0.55);
  c.drawText('Role & Dept', leftColX, y + 63, 'F1', 8.5);
  c.setFillRgb(0, 0.137, 0.737);
  c.drawText(`${staff.roleTitle} | ${staff.department}`, leftColX + 94, y + 63, 'F2', 9);

  c.setFillRgb(0.39, 0.45, 0.55);
  c.drawText('Email', midColX, y + 42, 'F1', 8.5);
  c.setFillRgb(0, 0, 0);
  c.drawText(staff.email, midColX + 72, y + 42, 'F3', 8.2);

  c.setFillRgb(0.39, 0.45, 0.55);
  c.drawText('Contact', midColX, y + 63, 'F1', 8.5);
  c.setFillRgb(0, 0, 0);
  c.drawText(staff.phone, midColX + 72, y + 63, 'F3', 9);

  // Leave & Off-Day Summary Strip
  y += infoBoxH + 12;
  const leaveStripH = 30;
  c.setFillRgb(0.957, 0.965, 0.988);
  c.fillRect(sheetLeft, y, CONTENT_WIDTH, leaveStripH);
  c.setStrokeRgb(0.831, 0.847, 0.91);
  c.setLineWidth(0.65);
  c.strokeRect(sheetLeft, y, CONTENT_WIDTH, leaveStripH);

  const leaveSummaryCols = [
    { label: 'PAID LEAVES', value: `${paidLeaveDays} day${paidLeaveDays === 1 ? '' : 's'}` },
    { label: 'UNPAID LEAVES', value: `${unpaidLeaveDays} day${unpaidLeaveDays === 1 ? '' : 's'}` },
    { label: 'ABSENT / OFF DAYS', value: `${absentOffDays} day${absentOffDays === 1 ? '' : 's'}` },
    {
      label: 'TOTAL OFF DAYS',
      value: `${computedTotalOffDays} day${computedTotalOffDays === 1 ? '' : 's'}`,
    },
  ];
  const leaveColW = CONTENT_WIDTH / 4;
  leaveSummaryCols.forEach((col, idx) => {
    const lx = sheetLeft + idx * leaveColW;
    if (idx > 0) {
      c.setStrokeRgb(0.831, 0.847, 0.91);
      c.drawLine(lx, y + 6, lx, y + leaveStripH - 6);
    }
    c.setFillRgb(0.39, 0.45, 0.55);
    c.drawText(col.label, lx + 12, y + 12, 'F2', 6.8);
    c.setFillRgb(0, 0, 0);
    c.drawText(col.value, lx + 12, y + 23, 'F2', 8.5);
  });

  // Earnings & Deductions Table
  y += leaveStripH + 12;
  const tableHeaderH = 26;
  c.setFillRgb(0, 0, 0);
  c.fillRect(sheetLeft, y, CONTENT_WIDTH, tableHeaderH);
  c.setFillRgb(1, 1, 1);
  c.drawText('EARNINGS & DEDUCTIONS BREAKDOWN', sheetLeft + 14, y + 16.5, 'F2', 8.5);
  c.drawText('AMOUNT (PKR)', rightPadX, y + 16.5, 'F2', 8.5, 'right');
  y += tableHeaderH;

  interface SalaryRow {
    label: string;
    noteLines: string[];
    amountText: string;
    tone: 'base' | 'bonus' | 'deduction' | 'subtotal-earning' | 'subtotal-deduction';
  }

  const rows: SalaryRow[] = [
    {
      label: 'Base Monthly Salary',
      noteLines: [
        daysInMonth
          ? `Monthly staff compensation (${payMonth} | ${daysInMonth} calendar days)`
          : `Monthly staff compensation (${payMonth})`,
      ],
      amountText: formatPKR(safeBase),
      tone: 'base',
    },
    {
      label: 'Medical Allowance',
      noteLines: safeMedical === 0 ? ['Waived / Not applied this month'] : ['Health & medical earning addition'],
      amountText: safeMedical > 0 ? `+ ${formatPKR(safeMedical)}` : formatPKR(0),
      tone: 'bonus',
    },
  ];

  if (safeBonus > 0) {
    rows.push({
      label: 'Bonus / Extra Allowance',
      noteLines: ['Approved allowance or extra duty bonus'],
      amountText: `+ ${formatPKR(safeBonus)}`,
      tone: 'bonus',
    });
  }

  rows.push({
    label: 'Gross Earnings',
    noteLines: [],
    amountText: formatPKR(grossEarnings),
    tone: 'subtotal-earning',
  });

  rows.push({
    label: 'Provident Fund (PF) Deduction',
    noteLines: safePf === 0 ? ['Waived / Not deducted this month'] : ['Employee provident fund contribution'],
    amountText: safePf > 0 ? `- ${formatPKR(safePf)}` : formatPKR(0),
    tone: 'deduction',
  });

  if (safeUnpaidDeduction > 0 || unpaidLeaveDays > 0 || suggestedLeaveDeduction > 0) {
    const noteLines: string[] = [];
    if (suggestedLeaveDeduction > 0) {
      noteLines.push(
        safeUnpaidDeduction === 0
          ? `Suggested (Reference): ${formatPKR(suggestedLeaveDeduction)} | Waived by school`
          : `Suggested (Reference): ${formatPKR(suggestedLeaveDeduction)}`
      );
    }
    rows.push({
      label: `Applied Leave Deduction (${unpaidLeaveDays} unpaid day${
        unpaidLeaveDays === 1 ? '' : 's'
      })`,
      noteLines,
      amountText:
        safeUnpaidDeduction > 0 ? `- ${formatPKR(safeUnpaidDeduction)}` : formatPKR(0),
      tone: 'deduction',
    });
  }

  if (safeOtherDeductions > 0) {
    rows.push({
      label: 'Other Deductions',
      noteLines: ['Advance salary recovery or manual adjustment'],
      amountText: `- ${formatPKR(safeOtherDeductions)}`,
      tone: 'deduction',
    });
  }

  rows.push({
    label: 'Total Deductions',
    noteLines: [],
    amountText: totalDeductions > 0 ? `- ${formatPKR(totalDeductions)}` : formatPKR(0),
    tone: 'subtotal-deduction',
  });

  rows.forEach((row, idx) => {
    const isSubtotal =
      row.tone === 'subtotal-earning' || row.tone === 'subtotal-deduction';
    const hasNotes = row.noteLines.length > 0;
    const dynamicRowH = isSubtotal
      ? 23
      : hasNotes
      ? Math.max(29, 19 + row.noteLines.length * 9)
      : 27;

    if (row.tone === 'subtotal-earning') {
      c.setFillRgb(0.92, 0.975, 0.94);
      c.fillRect(sheetLeft, y, CONTENT_WIDTH, dynamicRowH);
    } else if (row.tone === 'subtotal-deduction') {
      c.setFillRgb(0.995, 0.925, 0.935);
      c.fillRect(sheetLeft, y, CONTENT_WIDTH, dynamicRowH);
    } else if (row.tone === 'deduction') {
      c.setFillRgb(1, 0.96, 0.965);
      c.fillRect(sheetLeft, y, CONTENT_WIDTH, dynamicRowH);
    } else if (row.tone === 'bonus') {
      c.setFillRgb(0.955, 0.992, 0.97);
      c.fillRect(sheetLeft, y, CONTENT_WIDTH, dynamicRowH);
    } else if (idx % 2 === 1) {
      c.setFillRgb(0.98, 0.985, 0.996);
      c.fillRect(sheetLeft, y, CONTENT_WIDTH, dynamicRowH);
    }
    c.setStrokeRgb(0.87, 0.89, 0.94);
    c.setLineWidth(isSubtotal ? 0.8 : 0.55);
    c.strokeRect(sheetLeft, y, CONTENT_WIDTH, dynamicRowH);

    const isRed = row.tone === 'deduction' || row.tone === 'subtotal-deduction';
    const isGreen = row.tone === 'bonus' || row.tone === 'subtotal-earning';

    c.setFillRgb(
      isRed ? 0.624 : isGreen ? 0.016 : 0,
      isRed ? 0.071 : isGreen ? 0.471 : 0,
      isRed ? 0.224 : isGreen ? 0.341 : 0
    );
    const labelY = isSubtotal ? y + 15 : hasNotes ? y + 12 : y + 17;
    c.drawText(row.label, sheetLeft + 14, labelY, 'F2', isSubtotal ? 8.6 : 8.8);
    if (hasNotes) {
      c.setFillRgb(0.36, 0.42, 0.5);
      row.noteLines.forEach((line, lineIdx) => {
        c.drawText(line, sheetLeft + 14, y + 22 + lineIdx * 8.8, 'F1', 7.0);
      });
    }

    if (isGreen) {
      c.setFillRgb(0.016, 0.471, 0.341);
    } else if (isRed) {
      c.setFillRgb(0.745, 0.071, 0.235);
    } else {
      c.setFillRgb(0, 0, 0);
    }
    c.drawText(
      row.amountText,
      rightPadX,
      isSubtotal ? y + 15 : hasNotes ? y + 16.5 : y + 17,
      'F3',
      isSubtotal ? 9.2 : 9.4,
      'right'
    );
    y += dynamicRowH;
  });

  // Net Payable Salary Highlight Row
  const netRowH = 36;
  if (status === 'PAID') {
    c.setFillRgb(0.722, 0.941, 0.059);
  } else {
    c.setFillRgb(0.933, 0.949, 1);
  }
  c.fillRect(sheetLeft, y, CONTENT_WIDTH, netRowH);
  c.setStrokeRgb(0, 0, 0);
  c.setLineWidth(0.9);
  c.strokeRect(sheetLeft, y, CONTENT_WIDTH, netRowH);

  c.setFillRgb(0, 0, 0);
  c.drawText('NET PAYABLE SALARY', sheetLeft + 14, y + 22, 'F2', 11);
  if (status !== 'PAID') {
    c.setFillRgb(0, 0.137, 0.737);
  }
  c.drawText(formatPKR(netPayable), rightPadX, y + 22, 'F3', 12.5, 'right');
  y += netRowH + 16;

  // Optional Remarks Box
  if (remarks && remarks.trim()) {
    const remarkLines = wrapLines(remarks, CONTENT_WIDTH - 28, 9, 'F1').slice(0, 3);
    const remarksH = 26 + remarkLines.length * 13;
    c.setFillRgb(0.957, 0.965, 0.988);
    c.fillRect(sheetLeft, y, CONTENT_WIDTH, remarksH);
    c.setStrokeRgb(0.831, 0.847, 0.91);
    c.setLineWidth(0.75);
    c.strokeRect(sheetLeft, y, CONTENT_WIDTH, remarksH);

    c.setFillRgb(0, 0.137, 0.737);
    c.drawText('PRINCIPAL PAYROLL REMARKS', sheetLeft + 14, y + 15, 'F2', 8);

    c.setFillRgb(0.2, 0.25, 0.33);
    remarkLines.forEach((line, idx) => {
      c.drawText(line, sheetLeft + 14, y + 30 + idx * 13, 'F1', 9);
    });
    y += remarksH + 20;
  } else {
    y += 14;
  }

  // Official Signature Lines
  const sigTop = Math.min(Math.max(y + 28, 692), 736);
  c.setStrokeRgb(0.58, 0.64, 0.72);
  c.setLineWidth(0.85);
  c.drawLine(sheetLeft + 14, sigTop, sheetLeft + 215, sigTop);
  c.drawLine(sheetLeft + CONTENT_WIDTH - 235, sigTop, sheetLeft + CONTENT_WIDTH - 14, sigTop);

  c.setFillRgb(0, 0, 0);
  c.drawText('Employee Signature', sheetLeft + 14, sigTop + 15, 'F2', 9);
  c.drawText(
    'Authorized Principal Signature & Stamp',
    sheetLeft + CONTENT_WIDTH - 14,
    sigTop + 15,
    'F2',
    9,
    'right'
  );

  c.setFillRgb(0.42, 0.48, 0.57);
  c.drawText(`${staff.name} | ${staff.roleTitle}`, sheetLeft + 14, sigTop + 28, 'F1', 7.5);
  c.drawText(
    `${campusName} | Principal Approval`,
    sheetLeft + CONTENT_WIDTH - 14,
    sigTop + 28,
    'F1',
    7.5,
    'right'
  );

  // Footer
  const footerLineY = 780;
  c.setStrokeRgb(0.831, 0.847, 0.91);
  c.setLineWidth(0.6);
  c.drawLine(sheetLeft, footerLineY, sheetLeft + CONTENT_WIDTH, footerLineY);

  c.setFillRgb(0.42, 0.48, 0.57);
  c.drawText(
    'Identity Multi-Tenant School & HR Management System  |  Principal-Only Staff Payslip',
    sheetLeft,
    footerLineY + 15,
    'F1',
    8
  );
  c.drawText(
    `${payMonth}  |  All amounts in PKR`,
    rightPadX + 20,
    footerLineY + 15,
    'F3',
    7.5,
    'right'
  );

  // Assemble PDF 1.4 binary
  const encoder = new TextEncoder();
  const contentStream = c.toStream();
  const contentBytes = encoder.encode(contentStream);

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> >> /Contents 7 0 R >>\nendobj\n`,
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>\nendobj\n',
    `7 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
  ];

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

export function downloadStaffPayslipPdf(
  payload: StaffPayslipPdfPayload
): GeneratedStaffPayslipPdfResult {
  const bytes = buildStaffPayslipPdfBytes(payload);
  const fileName = buildStaffPayslipFileName(payload.staff.name, payload.payMonth);

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      fileName,
      byteSize: bytes.byteLength,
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

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 5000);

  return {
    fileName,
    byteSize: bytes.byteLength,
  };
}
