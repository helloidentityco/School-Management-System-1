import { formatIsoDateReadable, formatPKR } from '../lib/types';
import { EmployeeCumulativePfLedger, getKarachiTodayIsoDate } from '../lib/payroll-utils';
import { formatShiftTimePKT, getCurrentKarachiHHMM } from '../lib/attendance-utils';

export interface PfStatementPayload {
  schoolName: string;
  isMainCampus?: boolean;
  parentSchoolName?: string | null;
  city?: string;
  schoolPhone?: string;
  employeeName: string;
  roleLabel: string;
  departmentOrSubtitle: string;
  phone?: string;
  joiningDate?: string;
  mode: 'LEDGER' | 'SETTLEMENT';
  ledger: EmployeeCumulativePfLedger;
  /** Optional warning note when removing a driver permanently. */
  removalWarning?: string;
}

export interface GeneratedPfStatementPdfResult {
  fileName: string;
  byteSize: number;
  pageCount: number;
}

const PAGE_WIDTH = 595; // A4 portrait pt (210mm)
const PAGE_HEIGHT = 842; // A4 portrait pt (297mm)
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

function sanitizePdfText(raw: string): string {
  return String(raw ?? '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2192/g, '->')
    .replace(/\u00B7/g, '|')
    .replace(/\r?\n/g, ' ')
    .replace(/[^\x20-\x7E]/g, ' ')
    .trim();
}

function escapePdfLiteral(raw: string): string {
  return sanitizePdfText(raw)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function estimateTextWidth(text: string, fontSize: number, fontKey: 'F1' | 'F2' | 'F3'): number {
  const factor = fontKey === 'F3' ? 0.6 : fontKey === 'F2' ? 0.56 : 0.52;
  return text.length * fontSize * factor;
}

class PdfPageCanvas {
  private readonly ops: string[] = [];

  setFillRgb(r: number, g: number, b: number): void {
    this.ops.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg`);
  }

  setStrokeRgb(r: number, g: number, b: number): void {
    this.ops.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG`);
  }

  setLineWidth(width: number): void {
    this.ops.push(`${width.toFixed(2)} w`);
  }

  private pdfY(topY: number): number {
    return PAGE_HEIGHT - topY;
  }

  fillRect(x: number, topY: number, width: number, height: number): void {
    this.ops.push(`${x.toFixed(2)} ${this.pdfY(topY + height).toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re f`);
  }

  strokeRect(x: number, topY: number, width: number, height: number): void {
    this.ops.push(`${x.toFixed(2)} ${this.pdfY(topY + height).toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re S`);
  }

  drawLine(x1: number, topY1: number, x2: number, topY2: number): void {
    this.ops.push(`${x1.toFixed(2)} ${this.pdfY(topY1).toFixed(2)} m ${x2.toFixed(2)} ${this.pdfY(topY2).toFixed(2)} l S`);
  }

  truncateText(text: string, maxWidth: number, fontKey: 'F1' | 'F2' | 'F3', fontSize: number): string {
    const clean = sanitizePdfText(text);
    if (estimateTextWidth(clean, fontSize, fontKey) <= maxWidth) return clean;
    const avgChar = estimateTextWidth('A', fontSize, fontKey) || fontSize * 0.54;
    const maxChars = Math.max(3, Math.floor(maxWidth / avgChar) - 3);
    return `${clean.slice(0, maxChars).trimEnd()}...`;
  }

  drawText(
    text: string,
    x: number,
    baselineTopY: number,
    fontKey: 'F1' | 'F2' | 'F3' = 'F1',
    fontSize = 9,
    align: 'left' | 'right' | 'center' = 'left'
  ): void {
    const clean = sanitizePdfText(text);
    if (!clean) return;
    const w = estimateTextWidth(clean, fontSize, fontKey);
    const drawX = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
    this.ops.push(
      `BT /${fontKey} ${fontSize.toFixed(1)} Tf 1 0 0 1 ${drawX.toFixed(2)} ${this.pdfY(baselineTopY).toFixed(2)} Tm (${escapePdfLiteral(clean)}) Tj ET`
    );
  }

  toStream(): string {
    return this.ops.join('\n');
  }
}

function assembleMultiPagePdf(pageStreams: string[]): Uint8Array {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let byteLength = 0;

  const pushStr = (str: string) => {
    const buf = encoder.encode(str);
    chunks.push(buf);
    byteLength += buf.byteLength;
  };

  const pushObj = (objNum: number, body: string) => {
    offsets[objNum] = byteLength;
    pushStr(`${objNum} 0 obj\n${body}\nendobj\n`);
  };

  pushStr('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');

  // 1: Catalog, 2: Pages, 3: Helvetica, 4: Helvetica-Bold, 5: Courier
  const pageCount = pageStreams.length;
  const pageObjNums: number[] = [];
  for (let i = 0; i < pageCount; i += 1) {
    pageObjNums.push(6 + i * 2);
  }

  pushObj(1, '<< /Type /Catalog /Pages 2 0 R >>');
  pushObj(
    2,
    `<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pageCount} >>`
  );
  pushObj(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  pushObj(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
  pushObj(5, '<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>');

  for (let i = 0; i < pageCount; i += 1) {
    const pageObjNum = 6 + i * 2;
    const contentObjNum = pageObjNum + 1;
    const stream = pageStreams[i];
    const streamLen = encoder.encode(stream).byteLength;

    pushObj(
      pageObjNum,
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentObjNum} 0 R >>`
    );
    pushObj(contentObjNum, `<< /Length ${streamLen} >>\nstream\n${stream}\nendstream`);
  }

  const totalObjs = 5 + pageCount * 2;
  const xrefOffset = byteLength;
  pushStr(`xref\n0 ${totalObjs + 1}\n`);
  pushStr('0000000000 65535 f \n');
  for (let i = 1; i <= totalObjs; i += 1) {
    const off = offsets[i] ?? 0;
    pushStr(`${String(off).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${totalObjs + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  const merged = new Uint8Array(byteLength);
  let pos = 0;
  for (const chunk of chunks) {
    merged.set(chunk, pos);
    pos += chunk.byteLength;
  }
  return merged;
}

function buildStatementFileName(employeeName: string, mode: 'LEDGER' | 'SETTLEMENT'): string {
  const safeName = sanitizePdfText(employeeName)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'employee';
  const today = getKarachiTodayIsoDate();
  const prefix = mode === 'SETTLEMENT' ? 'pf-settlement' : 'pf-statement';
  return `${prefix}-${safeName}-${today}.pdf`;
}

function drawFooter(canvas: PdfPageCanvas, label: string, pageIndex: number, totalPages: number): void {
  const fy = PAGE_HEIGHT - 22;
  canvas.setStrokeRgb(0.831, 0.847, 0.91);
  canvas.setLineWidth(0.5);
  canvas.drawLine(MARGIN_X, fy - 9, PAGE_WIDTH - MARGIN_X, fy - 9);
  canvas.setFillRgb(0.39, 0.45, 0.55);
  canvas.drawText(
    'PF Ledger & Final Settlement Statement | All amounts in PKR | Asia/Karachi (PKT)',
    MARGIN_X,
    fy,
    'F1',
    6.8
  );
  canvas.drawText(`${label} | Page ${pageIndex} of ${totalPages}`, PAGE_WIDTH - MARGIN_X, fy, 'F1', 6.8, 'right');
}

/** Builds a crisp multi-page A4 Portrait PDF 1.4 byte array for an employee's cumulative PF statement. */
export function buildPfStatementPdfBytes(
  payload: PfStatementPayload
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
    joiningDate,
    mode,
    ledger,
    removalWarning,
  } = payload;

  const generatedDate = getKarachiTodayIsoDate();
  const generatedTime = formatShiftTimePKT(getCurrentKarachiHHMM());

  const pages: PdfPageCanvas[] = [];
  const p1 = new PdfPageCanvas();
  pages.push(p1);

  // Header Banner
  const headerH = 72;
  p1.setFillRgb(0, 0.137, 0.737); // #0023BC
  p1.fillRect(MARGIN_X, 26, CONTENT_WIDTH, headerH);
  p1.setFillRgb(0.722, 0.941, 0.059); // #B8F00F
  p1.fillRect(MARGIN_X, 26 + headerH, CONTENT_WIDTH, 4);

  p1.setFillRgb(0.722, 0.941, 0.059);
  p1.drawText(
    mode === 'SETTLEMENT'
      ? 'IDENTITY FINAL SETTLEMENT & PF STATEMENT (A4)'
      : 'IDENTITY CUMULATIVE PROVIDENT FUND STATEMENT (A4)',
    MARGIN_X + 16,
    44,
    'F2',
    8
  );
  p1.setFillRgb(1, 1, 1);
  p1.drawText(p1.truncateText(schoolName, 325, 'F2', 15), MARGIN_X + 16, 63, 'F2', 15);
  const campusMeta = [
    isMainCampus === false ? `Branch Campus${parentSchoolName ? ` (${parentSchoolName})` : ''}` : 'Main Campus',
    city,
    schoolPhone,
  ]
    .filter(Boolean)
    .join(' | ');
  p1.setFillRgb(0.86, 0.9, 1);
  p1.drawText(p1.truncateText(campusMeta, 340, 'F1', 8), MARGIN_X + 16, 77, 'F1', 8);
  p1.drawText(`Generated: ${formatIsoDateReadable(generatedDate)} ${generatedTime} PKT`, MARGIN_X + 16, 89, 'F1', 7.2);

  // Right badge
  p1.setFillRgb(0.8, 0.87, 1);
  p1.drawText('DOCUMENT TYPE', PAGE_WIDTH - MARGIN_X - 16, 44, 'F2', 7, 'right');
  p1.setFillRgb(0.722, 0.941, 0.059);
  p1.fillRect(PAGE_WIDTH - MARGIN_X - 108, 52, 92, 18);
  p1.setFillRgb(0, 0, 0);
  p1.drawText(mode === 'SETTLEMENT' ? 'EXIT SETTLEMENT' : 'PF LEDGER', PAGE_WIDTH - MARGIN_X - 62, 64, 'F2', 7.8, 'center');

  // Employee Box
  let y = 114;
  const infoH = 48;
  p1.setFillRgb(0.957, 0.965, 0.988);
  p1.fillRect(MARGIN_X, y, CONTENT_WIDTH, infoH);
  p1.setStrokeRgb(0.831, 0.847, 0.91);
  p1.setLineWidth(0.7);
  p1.strokeRect(MARGIN_X, y, CONTENT_WIDTH, infoH);

  p1.setFillRgb(0.39, 0.45, 0.55);
  p1.drawText('EMPLOYEE / PAYEE', MARGIN_X + 12, y + 14, 'F2', 6.8);
  p1.setFillRgb(0, 0, 0);
  p1.drawText(p1.truncateText(employeeName, 260, 'F2', 11), MARGIN_X + 12, y + 28, 'F2', 11);
  p1.setFillRgb(0.3, 0.35, 0.45);
  p1.drawText(p1.truncateText(`${roleLabel} | ${departmentOrSubtitle}`, 320, 'F1', 8), MARGIN_X + 12, y + 40, 'F1', 8);

  if (phone) {
    p1.drawText(`Phone: ${phone}`, PAGE_WIDTH - MARGIN_X - 12, y + 20, 'F1', 7.6, 'right');
  }
  if (joiningDate) {
    p1.drawText(`Joined: ${formatIsoDateReadable(joiningDate)}`, PAGE_WIDTH - MARGIN_X - 12, y + 32, 'F1', 7.6, 'right');
  }
  p1.drawText(`Saved Payroll Months: ${ledger.totalSavedMonthsCount}`, PAGE_WIDTH - MARGIN_X - 12, y + 43, 'F1', 7.2, 'right');

  // Summary 4-Card KPI Strip
  y += infoH + 12;
  const kpiH = 44;
  const kpis = [
    { label: 'TOTAL ACCUMULATED PF', value: formatPKR(ledger.totalAccumulatedPf), sub: `${ledger.monthsCount} month(s) > 0`, accent: true },
    { label: 'PAID MONTHS PF', value: formatPKR(ledger.paidMonthsPfTotal), sub: 'From Paid payroll months', accent: false },
    { label: 'PENDING MONTHS PF', value: formatPKR(ledger.pendingMonthsPfTotal), sub: 'From Pending payroll months', accent: false },
    { label: 'PENDING SALARY TOTAL', value: formatPKR(ledger.pendingSalaryTotal), sub: `${ledger.pendingSalaryMonths.length} unpaid month(s)`, accent: false },
  ];
  const kw = CONTENT_WIDTH / kpis.length;
  kpis.forEach((k, i) => {
    const kx = MARGIN_X + i * kw;
    p1.setFillRgb(k.accent ? 0.933 : 0.957, k.accent ? 0.949 : 0.965, k.accent ? 1 : 0.988);
    p1.fillRect(kx, y, kw - 4, kpiH);
    p1.setStrokeRgb(k.accent ? 0 : 0.831, k.accent ? 0.137 : 0.847, k.accent ? 0.737 : 0.91);
    p1.setLineWidth(k.accent ? 1.1 : 0.6);
    p1.strokeRect(kx, y, kw - 4, kpiH);
    p1.setFillRgb(k.accent ? 0 : 0.39, k.accent ? 0.137 : 0.45, k.accent ? 0.737 : 0.55);
    p1.drawText(k.label, kx + 8, y + 13, 'F2', 6.3);
    p1.setFillRgb(k.accent ? 0 : 0, k.accent ? 0.137 : 0, k.accent ? 0.737 : 0);
    p1.drawText(k.value, kx + 8, y + 28, 'F2', 10.8);
    p1.setFillRgb(0.35, 0.42, 0.5);
    p1.drawText(k.sub, kx + 8, y + 38, 'F1', 6.2);
  });

  // Disclaimer Box
  y += kpiH + 10;
  const noteH = removalWarning ? 34 : 24;
  p1.setFillRgb(1, 0.984, 0.922);
  p1.fillRect(MARGIN_X, y, CONTENT_WIDTH, noteH);
  p1.setStrokeRgb(0.961, 0.62, 0.043);
  p1.setLineWidth(0.7);
  p1.strokeRect(MARGIN_X, y, CONTENT_WIDTH, noteH);
  p1.setFillRgb(0.573, 0.251, 0.055);
  p1.drawText(
    'Manual Payout Policy: Provident Fund payout is strictly manual and admin-controlled. It is never auto-disbursed.',
    MARGIN_X + 10,
    y + 15,
    'F2',
    7.2
  );
  if (removalWarning) {
    p1.drawText(p1.truncateText(removalWarning, CONTENT_WIDTH - 20, 'F1', 6.8), MARGIN_X + 10, y + 26, 'F1', 6.8);
  }

  // Month-by-month table
  y += noteH + 14;
  const colWidths = [100, 82, 82, 62, 80, CONTENT_WIDTH - 406]; // last = Remarks (121pt)
  const colHeaders = ['MONTH', 'PF AMOUNT (PKR)', 'NET SALARY (PKR)', 'STATUS', 'PAID / DATE', 'REMARKS'];

  const drawHeader = (canvas: PdfPageCanvas, topY: number) => {
    canvas.setFillRgb(0, 0.137, 0.737);
    canvas.fillRect(MARGIN_X, topY, CONTENT_WIDTH, 19);
    canvas.setFillRgb(1, 1, 1);
    let cx = MARGIN_X;
    colHeaders.forEach((h, i) => {
      const rightAlign = i === 1 || i === 2;
      canvas.drawText(h, rightAlign ? cx + colWidths[i] - 6 : cx + 6, topY + 12.5, 'F2', 6.7, rightAlign ? 'right' : 'left');
      cx += colWidths[i];
    });
    return topY + 19;
  };

  let curCanvas = p1;
  curCanvas.setFillRgb(0, 0, 0);
  curCanvas.drawText(
    `MONTH-BY-MONTH PROVIDENT FUND & PAYROLL LEDGER (${ledger.entries.length} RECORD${ledger.entries.length === 1 ? '' : 'S'})`,
    MARGIN_X,
    y + 7,
    'F2',
    7.8
  );
  y += 12;
  y = drawHeader(curCanvas, y);

  const bottomLimit = PAGE_HEIGHT - 44;
  const rowH = 17.5;

  if (ledger.entries.length === 0) {
    curCanvas.setFillRgb(0.98, 0.985, 0.996);
    curCanvas.fillRect(MARGIN_X, y, CONTENT_WIDTH, 28);
    curCanvas.setStrokeRgb(0.87, 0.89, 0.94);
    curCanvas.strokeRect(MARGIN_X, y, CONTENT_WIDTH, 28);
    curCanvas.setFillRgb(0.39, 0.45, 0.55);
    curCanvas.drawText('No saved payroll or PF records found for this employee yet.', MARGIN_X + CONTENT_WIDTH / 2, y + 17, 'F1', 8, 'center');
    y += 28;
  } else {
    ledger.entries.forEach((entry, idx) => {
      if (y + rowH > bottomLimit) {
        curCanvas = new PdfPageCanvas();
        pages.push(curCanvas);
        y = 32;
        curCanvas.setFillRgb(0, 0.137, 0.737);
        curCanvas.drawText(`${employeeName} — PF Ledger (Continued)`, MARGIN_X, y, 'F2', 9.2);
        y += 10;
        y = drawHeader(curCanvas, y);
      }

      if (idx % 2 === 1) {
        curCanvas.setFillRgb(0.968, 0.975, 0.994);
        curCanvas.fillRect(MARGIN_X, y, CONTENT_WIDTH, rowH);
      }
      curCanvas.setStrokeRgb(0.88, 0.9, 0.94);
      curCanvas.setLineWidth(0.45);
      curCanvas.strokeRect(MARGIN_X, y, CONTENT_WIDTH, rowH);

      let cx = MARGIN_X;
      curCanvas.setFillRgb(0, 0, 0);
      curCanvas.drawText(`${entry.payMonth} (${entry.monthKey})`, cx + 6, y + 11.5, 'F1', 7.1);
      cx += colWidths[0];

      curCanvas.setFillRgb(0, 0.137, 0.737);
      curCanvas.drawText(formatPKR(entry.pfAmount), cx + colWidths[1] - 6, y + 11.5, 'F3', 7.4, 'right');
      cx += colWidths[1];

      curCanvas.setFillRgb(0.15, 0.2, 0.28);
      curCanvas.drawText(formatPKR(entry.netSalary), cx + colWidths[2] - 6, y + 11.5, 'F3', 7.4, 'right');
      cx += colWidths[2];

      curCanvas.setFillRgb(entry.status === 'PAID' ? 0.02 : 0.72, entry.status === 'PAID' ? 0.45 : 0.34, entry.status === 'PAID' ? 0.28 : 0.04);
      curCanvas.drawText(entry.status, cx + 6, y + 11.5, 'F2', 7);
      cx += colWidths[3];

      curCanvas.setFillRgb(0.3, 0.35, 0.45);
      curCanvas.drawText(entry.paidDate ? formatIsoDateReadable(entry.paidDate) : '-', cx + 6, y + 11.5, 'F1', 6.9);
      cx += colWidths[4];

      curCanvas.drawText(curCanvas.truncateText(entry.remarks || '-', colWidths[5] - 10, 'F1', 6.6), cx + 6, y + 11.5, 'F1', 6.6);
      y += rowH;
    });

    // Totals row
    if (y + 22 > bottomLimit) {
      curCanvas = new PdfPageCanvas();
      pages.push(curCanvas);
      y = 32;
    }
    curCanvas.setFillRgb(0.933, 0.949, 1);
    curCanvas.fillRect(MARGIN_X, y, CONTENT_WIDTH, 21);
    curCanvas.setStrokeRgb(0, 0.137, 0.737);
    curCanvas.setLineWidth(0.9);
    curCanvas.strokeRect(MARGIN_X, y, CONTENT_WIDTH, 21);
    curCanvas.setFillRgb(0, 0.137, 0.737);
    curCanvas.drawText('TOTAL ACCUMULATED PF', MARGIN_X + 6, y + 13.5, 'F2', 7.5);
    curCanvas.drawText(formatPKR(ledger.totalAccumulatedPf), MARGIN_X + colWidths[0] + colWidths[1] - 6, y + 13.5, 'F3', 8.2, 'right');
    curCanvas.setFillRgb(0.2, 0.26, 0.36);
    curCanvas.drawText(
      `Paid: ${formatPKR(ledger.paidMonthsPfTotal)}  |  Pending: ${formatPKR(ledger.pendingMonthsPfTotal)}`,
      MARGIN_X + colWidths[0] + colWidths[1] + 10,
      y + 13.5,
      'F1',
      7.1
    );
  }

  const totalPages = pages.length;
  pages.forEach((canvas, idx) => drawFooter(canvas, employeeName, idx + 1, totalPages));

  return {
    bytes: assembleMultiPagePdf(pages.map((p) => p.toStream())),
    pageCount: totalPages,
  };
}

/** Downloads the A4 Portrait PF Statement / Final Settlement PDF. */
export function downloadPfStatementPdf(payload: PfStatementPayload): GeneratedPfStatementPdfResult {
  const { bytes, pageCount } = buildPfStatementPdfBytes(payload);
  const fileName = buildStatementFileName(payload.employeeName, payload.mode);

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { fileName, byteSize: bytes.byteLength, pageCount };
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

  return { fileName, byteSize: bytes.byteLength, pageCount };
}

/** Prints the A4 Portrait PF Statement / Final Settlement via hidden iframe (safe inside AI Studio iframe). */
export function printPfStatement(payload: PfStatementPayload): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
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
    joiningDate,
    mode,
    ledger,
    removalWarning,
  } = payload;

  const generatedDate = getKarachiTodayIsoDate();
  const generatedTime = formatShiftTimePKT(getCurrentKarachiHHMM());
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
    ledger.entries.length === 0
      ? `<tr><td colspan="6" class="empty">No saved payroll or PF records found for this employee yet.</td></tr>`
      : ledger.entries
          .map(
            (e) => `
        <tr>
          <td>${escapeHtml(e.payMonth)} <span class="muted">(${escapeHtml(e.monthKey)})</span></td>
          <td class="mono right pf">${escapeHtml(formatPKR(e.pfAmount))}</td>
          <td class="mono right">${escapeHtml(formatPKR(e.netSalary))}</td>
          <td class="${e.status === 'PAID' ? 'paid' : 'pending'}"><strong>${escapeHtml(e.status)}</strong></td>
          <td class="mono">${e.paidDate ? escapeHtml(formatIsoDateReadable(e.paidDate)) : '—'}</td>
          <td>${escapeHtml(e.remarks || '—')}</td>
        </tr>`
          )
          .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>PF Statement - ${escapeHtml(employeeName)}</title>
<style>
  @page { size: A4 portrait; margin: 12mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #000000; background: #ffffff; font-size: 11px; line-height: 1.35; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .banner { background: #0023BC; color: #ffffff; padding: 14px 16px; display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
  .accent { height: 4px; background: #B8F00F; }
  .eyebrow { color: #B8F00F; font-size: 9px; font-weight: 700; letter-spacing: 0.08em; }
  .school { font-size: 16px; font-weight: 700; margin: 3px 0; }
  .muted-light { color: #dbe4ff; font-size: 9.5px; }
  .badge { display: inline-block; padding: 4px 10px; border-radius: 3px; background: #B8F00F; color: #000000; font-size: 9px; font-weight: 800; }
  .box { border: 1px solid #d4d8e8; background: #f4f6fc; padding: 10px 12px; margin-top: 10px; display: flex; justify-content: space-between; gap: 12px; break-inside: avoid; }
  .label { font-size: 8px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.05em; }
  .val { font-size: 13px; font-weight: 700; margin-top: 2px; }
  .kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-top: 10px; break-inside: avoid; }
  .kpi { border: 1px solid #d4d8e8; background: #f4f6fc; padding: 8px 10px; }
  .kpi.accent-card { border: 1.5px solid #0023BC; background: #eef2ff; }
  .kpi .num { font-size: 13px; font-weight: 800; margin-top: 3px; font-family: "Courier New", Courier, monospace; }
  .kpi.accent-card .num { color: #0023BC; }
  .kpi .sub { font-size: 8px; color: #475569; margin-top: 2px; }
  .note { border: 1px solid #f59e0b; background: #fffbeb; color: #92400e; padding: 7px 10px; margin-top: 10px; font-size: 9px; break-inside: avoid; }
  .section-title { font-size: 9px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; margin: 12px 0 5px; }
  table { width: 100%; border-collapse: collapse; }
  thead { display: table-header-group; }
  tr { break-inside: avoid; }
  th { background: #0023BC; color: #ffffff; text-align: left; padding: 6px; font-size: 8px; font-weight: 700; }
  td { border: 1px solid #e2e8f0; padding: 5px 6px; font-size: 9px; }
  tbody tr:nth-child(even) { background: #f8fafc; }
  tfoot td { background: #eef2ff; border: 1px solid #0023BC; font-weight: 700; color: #0023BC; }
  .mono { font-family: "Courier New", Courier, monospace; }
  .right { text-align: right; }
  .pf { color: #0023BC; font-weight: 700; }
  .paid { color: #047857; }
  .pending { color: #b45309; }
  .muted { color: #64748b; font-size: 8px; }
  .empty { text-align: center; color: #64748b; padding: 14px; }
  .footer { margin-top: 14px; padding-top: 6px; border-top: 1px solid #d4d8e8; display: flex; justify-content: space-between; font-size: 8px; color: #64748b; }
</style>
</head>
<body>
  <div class="banner">
    <div>
      <div class="eyebrow">${mode === 'SETTLEMENT' ? 'IDENTITY FINAL SETTLEMENT &amp; PF STATEMENT (A4)' : 'IDENTITY CUMULATIVE PROVIDENT FUND STATEMENT (A4)'}</div>
      <div class="school">${escapeHtml(schoolName)}</div>
      <div class="muted-light">${escapeHtml(campusMeta)}</div>
      <div class="muted-light">Generated: ${escapeHtml(formatIsoDateReadable(generatedDate))} ${escapeHtml(generatedTime)} PKT</div>
    </div>
    <div><span class="badge">${mode === 'SETTLEMENT' ? 'EXIT SETTLEMENT' : 'PF LEDGER'}</span></div>
  </div>
  <div class="accent"></div>

  <div class="box">
    <div>
      <div class="label">Employee / Payee</div>
      <div class="val">${escapeHtml(employeeName)}</div>
      <div style="font-size:9.5px;color:#334155;">${escapeHtml(roleLabel)} · ${escapeHtml(departmentOrSubtitle)}</div>
    </div>
    <div style="text-align:right;font-size:9.5px;color:#334155;">
      ${phone ? `<div class="mono">${escapeHtml(phone)}</div>` : ''}
      ${joiningDate ? `<div>Joined: ${escapeHtml(formatIsoDateReadable(joiningDate))}</div>` : ''}
      <div>Saved Payroll Months: <strong>${ledger.totalSavedMonthsCount}</strong></div>
    </div>
  </div>

  <div class="kpis">
    <div class="kpi accent-card">
      <div class="label" style="color:#0023BC;">Total Accumulated PF</div>
      <div class="num">${escapeHtml(formatPKR(ledger.totalAccumulatedPf))}</div>
      <div class="sub">${ledger.monthsCount} month(s) with PF &gt; 0</div>
    </div>
    <div class="kpi">
      <div class="label">Paid Months PF</div>
      <div class="num">${escapeHtml(formatPKR(ledger.paidMonthsPfTotal))}</div>
      <div class="sub">Disbursed payroll months</div>
    </div>
    <div class="kpi">
      <div class="label">Pending Months PF</div>
      <div class="num">${escapeHtml(formatPKR(ledger.pendingMonthsPfTotal))}</div>
      <div class="sub">Unpaid payroll months</div>
    </div>
    <div class="kpi">
      <div class="label">Pending Salary Total</div>
      <div class="num">${escapeHtml(formatPKR(ledger.pendingSalaryTotal))}</div>
      <div class="sub">${ledger.pendingSalaryMonths.length} unpaid month(s)</div>
    </div>
  </div>

  <div class="note">
    <strong>Manual Payout Policy:</strong> Provident Fund payout is strictly manual and admin-controlled — it is never auto-disbursed or wiped when archiving an employee.
    ${removalWarning ? `<br /><span>${escapeHtml(removalWarning)}</span>` : ''}
  </div>

  <div class="section-title">Month-by-Month Provident Fund &amp; Payroll Ledger (${ledger.entries.length} record${ledger.entries.length === 1 ? '' : 's'})</div>
  <table>
    <thead>
      <tr>
        <th style="width:22%;">Month</th>
        <th style="width:16%;" class="right">PF Amount (PKR)</th>
        <th style="width:16%;" class="right">Net Salary (PKR)</th>
        <th style="width:11%;">Status</th>
        <th style="width:15%;">Paid / Date</th>
        <th>Remarks</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
    ${
      ledger.entries.length > 0
        ? `<tfoot><tr><td>Total Accumulated PF</td><td class="mono right">${escapeHtml(formatPKR(ledger.totalAccumulatedPf))}</td><td colspan="4">Paid: ${escapeHtml(formatPKR(ledger.paidMonthsPfTotal))} · Pending: ${escapeHtml(formatPKR(ledger.pendingMonthsPfTotal))}</td></tr></tfoot>`
        : ''
    }
  </table>

  <div class="footer">
    <span>PF Ledger &amp; Final Settlement Statement · All amounts in PKR · Asia/Karachi (PKT)</span>
    <span>${escapeHtml(employeeName)}</span>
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
