import {
  BankAccountSettings,
  FeeSlip,
  VOUCHER_COPY_LABELS,
  calculateFeeSlipTotals,
  formatIsoDateReadable,
  formatOrdinalDay,
  formatPKR,
  normalizeExtraCharges,
  resolveActiveBankAccounts,
  resolveVoucherAfterDueDateLateFee,
} from './types';

export interface FeeSlipCampusPdfMeta {
  isMain?: boolean;
  city?: string;
  phone?: string;
  parentSchoolName?: string | null;
  bankSettings?: BankAccountSettings | null;
  graceDay?: number;
  defaultLateFeeAmount?: number;
}

export interface GeneratedPdfResult {
  fileName: string;
  byteSize: number;
}

// A4 Landscape dimensions in PDF points (72 pt/in)
const PAGE_WIDTH = 842;
const PAGE_HEIGHT = 595;
const OUTER_PAD_X = 16;
const OUTER_PAD_Y = 16;
const COPY_GAP = 14; // includes dashed cut separator line centered in gap
const COPY_WIDTH = (PAGE_WIDTH - OUTER_PAD_X * 2 - COPY_GAP * 2) / 3; // ~260.6pt per copy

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
  if (font === 'F3') {
    return raw.length * fontSize * 0.6;
  }
  const avgFactor = font === 'F2' ? 0.56 : 0.52;
  return raw.length * fontSize * avgFactor;
}

function truncateToWidth(
  text: string,
  maxWidth: number,
  fontSize: number,
  font: 'F1' | 'F2' | 'F3'
): string {
  const cleaned = sanitizePdfText(text).replace(/\\([()\\])/g, '$1');
  if (estimateWidth(cleaned, fontSize, font) <= maxWidth) return cleaned;
  let out = cleaned;
  while (out.length > 3 && estimateWidth(`${out}...`, fontSize, font) > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}...`;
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

  setDash(pattern: number[] | null) {
    if (!pattern || pattern.length === 0) {
      this.commands.push('[] 0 d');
    } else {
      this.commands.push(`[${pattern.join(' ')}] 0 d`);
    }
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
    this.commands.push(
      `${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`
    );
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
    const drawX =
      align === 'right' ? x - estimateWidth(escaped, fontSize, font) : x;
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

function renderSingleCopy(
  c: PdfCanvasBuilder,
  x: number,
  topY: number,
  width: number,
  height: number,
  copyLabel: string,
  slip: FeeSlip,
  meta?: FeeSlipCampusPdfMeta
) {
  const totals = calculateFeeSlipTotals(slip);
  const extraCharges = normalizeExtraCharges(slip.extraCharges);
  const activeBanks = resolveActiveBankAccounts(meta?.bankSettings);
  const paymentMode = slip.paymentMethod || 'Cash';
  const graceDay = meta?.graceDay ?? 10;
  const ordinalGrace = formatOrdinalDay(graceDay);
  const scheduledLateFee = resolveVoucherAfterDueDateLateFee(slip, meta?.defaultLateFeeAmount);
  const hasChargedLateFee = totals.lateFeeAmount > 0;
  const effectiveAfterDueLateFee = hasChargedLateFee ? totals.lateFeeAmount : scheduledLateFee;
  const payableAfterDueDate = totals.payableWithinDueDate + effectiveAfterDueLateFee;
  const pad = 8;
  const innerX = x + pad;
  const innerRight = x + width - pad;
  const innerW = width - pad * 2;

  // Outer card border
  c.setFillRgb(1, 1, 1);
  c.fillRect(x, topY, width, height);
  c.setStrokeRgb(0.831, 0.847, 0.91);
  c.setLineWidth(0.7);
  c.strokeRect(x, topY, width, height);

  // Header Banner (#0023BC)
  const headerH = 44;
  c.setFillRgb(0, 0.137, 0.737);
  c.fillRect(x, topY, width, headerH);
  // Lime stripe (#B8F00F)
  c.setFillRgb(0.722, 0.941, 0.059);
  c.fillRect(x, topY + headerH, width, 3.5);

  // Copy badge on top-right
  const copyBadgeW = 68;
  const copyBadgeH = 14;
  const copyBadgeX = innerRight - copyBadgeW;
  const copyBadgeY = topY + 8;
  if (copyLabel === 'Bank Copy') {
    c.setFillRgb(0.722, 0.941, 0.059);
    c.fillRect(copyBadgeX, copyBadgeY, copyBadgeW, copyBadgeH);
    c.setFillRgb(0, 0, 0);
  } else if (copyLabel === 'School Copy') {
    c.setFillRgb(0, 0, 0);
    c.fillRect(copyBadgeX, copyBadgeY, copyBadgeW, copyBadgeH);
    c.setFillRgb(1, 1, 1);
  } else {
    c.setFillRgb(1, 1, 1);
    c.fillRect(copyBadgeX, copyBadgeY, copyBadgeW, copyBadgeH);
    c.setFillRgb(0, 0.137, 0.737);
  }
  c.drawText(
    copyLabel.toUpperCase(),
    copyBadgeX + copyBadgeW - 4,
    copyBadgeY + 9.5,
    'F2',
    6.5,
    'right'
  );

  // School name & brand subtitle
  c.setFillRgb(0.722, 0.941, 0.059);
  c.drawText('IDENTITY', innerX, topY + 14, 'F2', 6.5);
  c.setFillRgb(1, 1, 1);
  c.drawText(
    truncateToWidth(slip.campusName, innerW - 72, 9.5, 'F2'),
    innerX,
    topY + 28,
    'F2',
    9.5
  );
  const subText = [
    meta?.isMain === false ? 'Branch Campus' : 'Main School',
    meta?.city,
    meta?.phone,
  ]
    .filter(Boolean)
    .join(' | ');
  c.setFillRgb(0.84, 0.89, 1);
  c.drawText(truncateToWidth(subText, innerW, 6.5, 'F1'), innerX, topY + 39, 'F1', 6.5);

  let y = topY + headerH + 10;

  // Slip Number & Status Row
  const refBoxH = 26;
  c.setFillRgb(0.957, 0.965, 0.988);
  c.fillRect(innerX, y, innerW, refBoxH);
  c.setStrokeRgb(0.831, 0.847, 0.91);
  c.setLineWidth(0.5);
  c.strokeRect(innerX, y, innerW, refBoxH);

  c.setFillRgb(0, 0.137, 0.737);
  c.drawText(slip.slipNumber, innerX + 6, y + 11, 'F3', 8.5);
  c.setFillRgb(0.35, 0.4, 0.48);
  c.drawText(slip.billingMonth, innerX + 6, y + 21, 'F2', 7);

  if (slip.status === 'PAID') {
    const stW = 42;
    const stH = 14;
    const stX = innerRight - 6 - stW;
    const stY = y + 6;
    c.setFillRgb(0.722, 0.941, 0.059);
    c.fillRect(stX, stY, stW, stH);
    c.setFillRgb(0, 0, 0);
    c.drawText('PAID', stX + stW / 2 + 8, stY + 9.5, 'F2', 6.8, 'right');
  }

  y += refBoxH + 8;

  // Student Details Box
  const stuBoxH = 54;
  c.setFillRgb(1, 1, 1);
  c.fillRect(innerX, y, innerW, stuBoxH);
  c.setStrokeRgb(0.831, 0.847, 0.91);
  c.strokeRect(innerX, y, innerW, stuBoxH);

  const drawInfoRow = (label: string, val: string, rowY: number, mono = false) => {
    c.setFillRgb(0.42, 0.48, 0.56);
    c.drawText(label, innerX + 6, rowY, 'F1', 7);
    c.setFillRgb(0, 0, 0);
    c.drawText(
      truncateToWidth(val, innerW - 68, mono ? 7.2 : 7.5, mono ? 'F3' : 'F2'),
      innerRight - 6,
      rowY,
      mono ? 'F3' : 'F2',
      mono ? 7.2 : 7.5,
      'right'
    );
  };

  drawInfoRow('Student Name', slip.studentName, y + 12);
  drawInfoRow('Roll / Adm No.', slip.rollNumber || 'N/A', y + 24, true);
  drawInfoRow(
    'Class / Sec',
    `${slip.className}${slip.section ? ` | ${slip.section}` : ''}`,
    y + 36
  );
  c.setFillRgb(0.42, 0.48, 0.56);
  c.drawText(`Issued: ${formatIsoDateReadable(slip.issueDate)}`, innerX + 6, y + 48, 'F1', 6.3);
  c.setFillRgb(0.745, 0.071, 0.235);
  c.drawText(
    `Due: ${formatIsoDateReadable(slip.dueDate)}`,
    innerRight - 6,
    y + 48,
    'F2',
    6.3,
    'right'
  );

  y += stuBoxH + 8;

  // Active Bank Account / IBAN Box
  if (activeBanks.length > 0) {
    const bankLineH = activeBanks.length > 1 ? 30 : 32;
    const bankBoxH = 14 + activeBanks.length * bankLineH;
    c.setFillRgb(0.933, 0.949, 1);
    c.fillRect(innerX, y, innerW, bankBoxH);
    c.setStrokeRgb(0.78, 0.824, 0.996);
    c.strokeRect(innerX, y, innerW, bankBoxH);

    c.setFillRgb(0, 0.137, 0.737);
    c.drawText('BANK DEPOSIT / IBAN DETAILS', innerX + 6, y + 9.5, 'F2', 6);

    let by = y + 19;
    activeBanks.forEach((entry, bIdx) => {
      if (bIdx > 0) {
        c.setStrokeRgb(0.78, 0.824, 0.996);
        c.setLineWidth(0.4);
        c.drawLine(innerX + 6, by - 8, innerRight - 6, by - 8);
      }
      c.setFillRgb(0, 0, 0);
      c.drawText(
        truncateToWidth(
          `${entry.account.bankName || entry.label}${activeBanks.length > 1 ? ` (${entry.label})` : ''}`,
          innerW - 12,
          6.8,
          'F2'
        ),
        innerX + 6,
        by,
        'F2',
        6.8
      );
      if (entry.account.accountTitle) {
        c.setFillRgb(0.25, 0.3, 0.38);
        c.drawText(
          truncateToWidth(entry.account.accountTitle, innerW - 12, 6.2, 'F1'),
          innerX + 6,
          by + 8.5,
          'F1',
          6.2
        );
      }
      c.setFillRgb(0, 0.137, 0.737);
      const acctStr = entry.account.iban
        ? `IBAN: ${entry.account.iban}`
        : `A/C: ${entry.account.accountNumber}`;
      c.drawText(
        truncateToWidth(acctStr, innerW - 12, 6.2, 'F3'),
        innerX + 6,
        by + 17.5,
        'F3',
        6.2
      );
      by += bankLineH;
    });

    y += bankBoxH + 8;
  }

  // Fee Breakdown Table Header
  const thH = 16;
  c.setFillRgb(0, 0, 0);
  c.fillRect(innerX, y, innerW, thH);
  c.setFillRgb(1, 1, 1);
  c.drawText('FEE PARTICULARS', innerX + 6, y + 10.5, 'F2', 6.5);
  c.drawText('AMOUNT (PKR)', innerRight - 6, y + 10.5, 'F2', 6.5, 'right');
  y += thH;

  const feeRows: {
    label: string;
    value: string;
    isDiscount?: boolean;
    isLateFee?: boolean;
  }[] = [{ label: 'Monthly Tuition Fee', value: formatPKR(slip.tuitionFee) }];
  if ((slip.transportFee ?? 0) > 0) {
    feeRows.push({ label: 'Transport Fee', value: formatPKR(slip.transportFee ?? 0) });
  }
  if ((slip.otherCharges ?? 0) > 0) {
    feeRows.push({ label: 'Other Charges', value: formatPKR(slip.otherCharges ?? 0) });
  }
  for (const chg of extraCharges) {
    feeRows.push({ label: chg.label, value: formatPKR(chg.amount) });
  }
  if (totals.discountAmount > 0) {
    feeRows.push({
      label: 'Discount / Waiver',
      value: `- ${formatPKR(totals.discountAmount)}`,
      isDiscount: true,
    });
  }

  const maxRows = 9;
  const visibleRows = feeRows.slice(0, maxRows);
  const rowH = visibleRows.length > 5 ? 13 : 15;

  visibleRows.forEach((row, rIdx) => {
    if (row.isLateFee) {
      c.setFillRgb(1, 0.984, 0.922);
      c.fillRect(innerX, y, innerW, rowH);
    } else if (rIdx % 2 === 1) {
      c.setFillRgb(0.975, 0.98, 0.994);
      c.fillRect(innerX, y, innerW, rowH);
    }
    c.setStrokeRgb(0.88, 0.9, 0.95);
    c.setLineWidth(0.45);
    c.strokeRect(innerX, y, innerW, rowH);
    if (row.isDiscount) {
      c.setFillRgb(0.016, 0.471, 0.341);
    } else if (row.isLateFee) {
      c.setFillRgb(0.573, 0.251, 0.055);
    } else {
      c.setFillRgb(0, 0, 0);
    }
    c.drawText(
      truncateToWidth(row.label, innerW - 80, 6.8, 'F1'),
      innerX + 6,
      y + rowH * 0.68,
      'F1',
      6.8
    );
    c.drawText(row.value, innerRight - 6, y + rowH * 0.68, 'F3', 7, 'right');
    y += rowH;
  });

  // Payable Within Due Date (Normal fee only — late fee NOT pre-added)
  const sumH = 18;
  c.setFillRgb(0.933, 0.949, 1);
  c.fillRect(innerX, y, innerW, sumH);
  c.setStrokeRgb(0.78, 0.824, 0.996);
  c.strokeRect(innerX, y, innerW, sumH);
  c.setFillRgb(0, 0.137, 0.737);
  c.drawText(`Payable Within Due Date (${ordinalGrace})`, innerX + 6, y + 11.8, 'F2', 6.4);
  c.drawText(formatPKR(totals.payableWithinDueDate), innerRight - 6, y + 11.8, 'F3', 7.8, 'right');
  y += sumH;

  // Dynamic Late Fee (After 10th)
  const lfH = 15;
  if (effectiveAfterDueLateFee > 0) {
    c.setFillRgb(1, 0.984, 0.922);
  } else {
    c.setFillRgb(0.925, 0.992, 0.961);
  }
  c.fillRect(innerX, y, innerW, lfH);
  c.setStrokeRgb(0.88, 0.9, 0.95);
  c.setLineWidth(0.45);
  c.strokeRect(innerX, y, innerW, lfH);
  if (effectiveAfterDueLateFee > 0) {
    c.setFillRgb(0.573, 0.251, 0.055);
  } else {
    c.setFillRgb(0.016, 0.471, 0.341);
  }
  const lfLabel = hasChargedLateFee
    ? `Late Fee (Applied - After ${ordinalGrace})`
    : effectiveAfterDueLateFee === 0
    ? `Late Fee (After ${ordinalGrace} - Waived)`
    : `Late Fee (After ${ordinalGrace})`;
  c.drawText(lfLabel, innerX + 6, y + 10.2, 'F2', 6.2);
  c.drawText(formatPKR(effectiveAfterDueLateFee), innerRight - 6, y + 10.2, 'F3', 7, 'right');
  y += lfH;

  // Payable After Due Date (After 10th)
  const afterH = 17;
  c.setFillRgb(0.996, 0.953, 0.78);
  c.fillRect(innerX, y, innerW, afterH);
  c.setStrokeRgb(0.92, 0.78, 0.38);
  c.setLineWidth(0.5);
  c.strokeRect(innerX, y, innerW, afterH);
  c.setFillRgb(0.471, 0.208, 0.059);
  c.drawText(`Payable After Due Date (After ${ordinalGrace})`, innerX + 6, y + 11.2, 'F2', 6.3);
  c.drawText(formatPKR(payableAfterDueDate), innerRight - 6, y + 11.2, 'F3', 7.6, 'right');
  y += afterH;

  // Amount Paid
  c.setFillRgb(1, 1, 1);
  c.fillRect(innerX, y, innerW, 15);
  c.setStrokeRgb(0.831, 0.847, 0.91);
  c.setLineWidth(0.45);
  c.strokeRect(innerX, y, innerW, 15);
  c.setFillRgb(0.32, 0.37, 0.44);
  c.drawText('AMOUNT PAID', innerX + 6, y + 10.2, 'F2', 6.6);
  c.setFillRgb(0.016, 0.471, 0.341);
  c.drawText(formatPKR(totals.paidAmount), innerRight - 6, y + 10.2, 'F3', 7.2, 'right');
  y += 15;

  // Balance Due
  const balH = 19;
  if (totals.balanceDue === 0) {
    c.setFillRgb(0.722, 0.941, 0.059);
  } else {
    c.setFillRgb(1, 0.945, 0.949);
  }
  c.fillRect(innerX, y, innerW, balH);
  c.setStrokeRgb(0, 0, 0);
  c.setLineWidth(0.7);
  c.strokeRect(innerX, y, innerW, balH);
  c.setFillRgb(0, 0, 0);
  c.drawText(
    totals.balanceDue === 0 ? 'BALANCE (SETTLED)' : 'BALANCE DUE',
    innerX + 6,
    y + 12.5,
    'F2',
    7.2
  );
  if (totals.balanceDue > 0) {
    c.setFillRgb(0.745, 0.071, 0.235);
  } else {
    c.setFillRgb(0, 0, 0);
  }
  c.drawText(formatPKR(totals.balanceDue), innerRight - 6, y + 12.5, 'F3', 8.2, 'right');
  y += balH + 5;

  // Dynamic Late Fee Note
  const graceNote = hasChargedLateFee
    ? `Includes late fee of ${formatPKR(totals.lateFeeAmount)} charged after the ${ordinalGrace} of the month.`
    : effectiveAfterDueLateFee > 0
    ? `Late fee of ${formatPKR(effectiveAfterDueLateFee)} applies only if paid after the ${ordinalGrace} of the month.`
    : `Late fee waived for this voucher (PKR 0 after the ${ordinalGrace}).`;
  const gLines = wrapLines(graceNote, innerW - 10, 5.8, 'F1').slice(0, 2);
  const gBoxH = Math.max(14, gLines.length * 8 + 5);
  if (effectiveAfterDueLateFee > 0) {
    c.setFillRgb(1, 0.984, 0.922);
    c.setStrokeRgb(0.98, 0.85, 0.52);
  } else {
    c.setFillRgb(0.925, 0.992, 0.961);
    c.setStrokeRgb(0.65, 0.9, 0.78);
  }
  c.fillRect(innerX, y, innerW, gBoxH);
  c.setLineWidth(0.45);
  c.strokeRect(innerX, y, innerW, gBoxH);
  if (effectiveAfterDueLateFee > 0) {
    c.setFillRgb(0.471, 0.208, 0.059);
  } else {
    c.setFillRgb(0.016, 0.471, 0.341);
  }
  gLines.forEach((line, idx) => {
    c.drawText(line, innerX + 5, y + 8 + idx * 7.8, 'F1', 5.8);
  });
  y += gBoxH + 5;

  // Payment Mode Bar
  c.setFillRgb(0.97, 0.975, 0.99);
  c.fillRect(innerX, y, innerW, 14);
  c.setStrokeRgb(0.84, 0.86, 0.92);
  c.setLineWidth(0.45);
  c.strokeRect(innerX, y, innerW, 14);
  c.setFillRgb(0.35, 0.4, 0.48);
  c.drawText('Payment Mode:', innerX + 6, y + 9.5, 'F1', 6.6);
  c.setFillRgb(0, 0.137, 0.737);
  c.drawText(paymentMode, innerRight - 6, y + 9.5, 'F2', 6.6, 'right');
  y += 16;

  // Optional Remarks
  if (slip.remarks && slip.remarks.trim()) {
    const rLines = wrapLines(`Note: ${slip.remarks}`, innerW - 10, 6, 'F1').slice(0, 2);
    rLines.forEach((line, idx) => {
      c.setFillRgb(0.35, 0.4, 0.48);
      c.drawText(line, innerX + 4, y + 7 + idx * 7.8, 'F1', 6);
    });
  }

  // Bottom Signatures & Footer anchored consistently near bottom of copy
  const sigLineY = topY + height - 34;
  c.setStrokeRgb(0.55, 0.6, 0.68);
  c.setLineWidth(0.6);
  c.setDash([2, 2]);
  c.drawLine(innerX + 2, sigLineY, innerX + innerW * 0.46, sigLineY);
  c.drawLine(innerRight - innerW * 0.46, sigLineY, innerRight - 2, sigLineY);
  c.setDash(null);

  c.setFillRgb(0, 0, 0);
  c.drawText(
    copyLabel === 'Bank Copy' ? 'Bank Officer / Stamp' : 'Accounts / Stamp',
    innerX + 2,
    sigLineY + 10,
    'F2',
    6.4
  );
  c.drawText('Parent / Student Sign', innerRight - 2, sigLineY + 10, 'F2', 6.4, 'right');

  const copyFooterY = topY + height - 10;
  c.setStrokeRgb(0.88, 0.9, 0.95);
  c.setLineWidth(0.4);
  c.drawLine(innerX, copyFooterY - 7, innerRight, copyFooterY - 7);
  c.setFillRgb(0.45, 0.5, 0.58);
  c.drawText(copyLabel, innerX, copyFooterY, 'F2', 6);
  c.drawText(`${slip.slipNumber} | Currency: PKR`, innerRight, copyFooterY, 'F3', 5.8, 'right');
}

function buildVoucherPageStream(slip: FeeSlip, meta?: FeeSlipCampusPdfMeta): string {
  const c = new PdfCanvasBuilder();
  const cardH = PAGE_HEIGHT - OUTER_PAD_Y * 2;

  // White page backdrop
  c.setFillRgb(1, 1, 1);
  c.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);

  VOUCHER_COPY_LABELS.forEach((copyLabel, idx) => {
    const copyX = OUTER_PAD_X + idx * (COPY_WIDTH + COPY_GAP);
    renderSingleCopy(c, copyX, OUTER_PAD_Y, COPY_WIDTH, cardH, copyLabel, slip, meta);

    if (idx > 0) {
      const cutX = copyX - COPY_GAP / 2;
      c.setStrokeRgb(0.45, 0.5, 0.58);
      c.setLineWidth(0.8);
      c.setDash([4, 3]);
      c.drawLine(cutX, OUTER_PAD_Y, cutX, OUTER_PAD_Y + cardH);
      c.setDash(null);
    }
  });

  return c.toStream();
}

function assembleMultiPagePdf(pageStreams: string[]): Uint8Array {
  const encoder = new TextEncoder();
  const objects: string[] = [];

  // Object IDs:
  // 1: Catalog
  // 2: Pages
  // 3: Font F1 (Helvetica)
  // 4: Font F2 (Helvetica-Bold)
  // 5: Font F3 (Courier-Bold)
  // Then per page: Page obj (6 + i*2), Content obj (7 + i*2)
  const kidsRefs: string[] = [];
  for (let i = 0; i < pageStreams.length; i += 1) {
    kidsRefs.push(`${6 + i * 2} 0 R`);
  }

  objects.push('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  objects.push(
    `2 0 obj\n<< /Type /Pages /Kids [${kidsRefs.join(' ')}] /Count ${pageStreams.length} >>\nendobj\n`
  );
  objects.push(
    '3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n'
  );
  objects.push(
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n'
  );
  objects.push(
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>\nendobj\n'
  );

  for (let i = 0; i < pageStreams.length; i += 1) {
    const stream = pageStreams[i];
    const streamBytes = encoder.encode(stream);
    const pageObjId = 6 + i * 2;
    const contentObjId = 7 + i * 2;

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

export function buildFeeSlipPdfBytes(
  slip: FeeSlip,
  meta?: FeeSlipCampusPdfMeta
): Uint8Array {
  return assembleMultiPagePdf([buildVoucherPageStream(slip, meta)]);
}

export function buildBulkFeeVouchersPdfBytes(
  vouchers: FeeSlip[],
  meta?: FeeSlipCampusPdfMeta
): Uint8Array {
  const streams = vouchers.map((v) => buildVoucherPageStream(v, meta));
  return assembleMultiPagePdf(streams);
}

function triggerPdfDownload(bytes: Uint8Array, fileName: string): GeneratedPdfResult {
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

export function downloadFeeSlipPdf(
  slip: FeeSlip,
  meta?: FeeSlipCampusPdfMeta
): GeneratedPdfResult {
  const bytes = buildFeeSlipPdfBytes(slip, meta);
  const safeSlipNo = slip.slipNumber.replace(/[^A-Za-z0-9_-]/g, '-');
  return triggerPdfDownload(bytes, `Fee-Voucher-3Copy-${safeSlipNo}.pdf`);
}

export function downloadBulkFeeVouchersPdf(
  vouchers: FeeSlip[],
  batchLabel: string,
  meta?: FeeSlipCampusPdfMeta
): GeneratedPdfResult {
  const bytes = buildBulkFeeVouchersPdfBytes(vouchers, meta);
  const safeLabel = batchLabel
    .replace(/[^A-Za-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return triggerPdfDownload(
    bytes,
    `Fee-Vouchers-3Copy-${safeLabel || 'Batch'}.pdf`
  );
}
