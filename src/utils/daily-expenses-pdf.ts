import {
  CashLedgerStatementSummary,
  formatIsoDateReadable,
  formatPKR,
} from '../lib/types';
import { getKarachiTodayIsoDate } from '../lib/payroll-utils';
import { formatShiftTimePKT, getCurrentKarachiHHMM } from '../lib/attendance-utils';

export interface DailyExpensesPdfPayload {
  schoolName: string;
  city?: string;
  schoolPhone?: string;
  isMainCampus?: boolean;
  parentSchoolName?: string | null;
  filterPeriodLabel: string;
  activeFilterNote?: string;
  fromDate?: string;
  toDate?: string;
  generatedByName: string;
  summary: CashLedgerStatementSummary;
}

export interface GeneratedDailyExpensesPdfResult {
  fileName: string;
  byteSize: number;
  pageCount: number;
}

const PAGE_WIDTH = 595; // A4 portrait pt
const PAGE_HEIGHT = 842; // A4 portrait pt
const MARGIN_X = 34;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2; // 527pt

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
    this.ops.push(
      `${x.toFixed(2)} ${this.pdfY(topY + height).toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re f`
    );
  }

  strokeRect(x: number, topY: number, width: number, height: number): void {
    this.ops.push(
      `${x.toFixed(2)} ${this.pdfY(topY + height).toFixed(2)} ${width.toFixed(2)} ${height.toFixed(2)} re S`
    );
  }

  drawLine(x1: number, topY1: number, x2: number, topY2: number): void {
    this.ops.push(
      `${x1.toFixed(2)} ${this.pdfY(topY1).toFixed(2)} m ${x2.toFixed(2)} ${this.pdfY(topY2).toFixed(2)} l S`
    );
  }

  truncateText(
    text: string,
    maxWidth: number,
    fontKey: 'F1' | 'F2' | 'F3',
    fontSize: number
  ): string {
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

function drawFooter(
  canvas: PdfPageCanvas,
  schoolName: string,
  pageIndex: number,
  totalPages: number
): void {
  const fy = PAGE_HEIGHT - 22;
  canvas.setStrokeRgb(0.831, 0.847, 0.91);
  canvas.setLineWidth(0.5);
  canvas.drawLine(MARGIN_X, fy - 9, PAGE_WIDTH - MARGIN_X, fy - 9);
  canvas.setFillRgb(0.39, 0.45, 0.55);
  canvas.drawText(
    'IDENTITY Daily Expenses & Petty Cash Statement | All amounts in PKR | Asia/Karachi (PKT)',
    MARGIN_X,
    fy,
    'F1',
    6.8
  );
  canvas.drawText(
    `${canvas.truncateText(schoolName, 170, 'F1', 6.8)} | Page ${pageIndex} of ${totalPages}`,
    PAGE_WIDTH - MARGIN_X,
    fy,
    'F1',
    6.8,
    'right'
  );
}

const COL_WIDTHS = [62, 54, 187, 74, 74, 76]; // Sum = 527pt

function drawTableHeader(canvas: PdfPageCanvas, y: number): number {
  canvas.setFillRgb(0.043, 0.118, 0.357); // #0B1E5B
  canvas.fillRect(MARGIN_X, y, CONTENT_WIDTH, 20);
  canvas.setFillRgb(1, 1, 1);

  let x = MARGIN_X;
  canvas.drawText('DATE', x + 5, y + 13, 'F2', 7);
  x += COL_WIDTHS[0];
  canvas.drawText('TYPE', x + 5, y + 13, 'F2', 7);
  x += COL_WIDTHS[1];
  canvas.drawText('DESCRIPTION & CATEGORY', x + 5, y + 13, 'F2', 7);
  x += COL_WIDTHS[2];
  canvas.drawText('CASH IN (PKR)', x + COL_WIDTHS[3] - 5, y + 13, 'F2', 7, 'right');
  x += COL_WIDTHS[3];
  canvas.drawText('EXPENSE (PKR)', x + COL_WIDTHS[4] - 5, y + 13, 'F2', 7, 'right');
  x += COL_WIDTHS[4];
  canvas.drawText('BALANCE (PKR)', x + COL_WIDTHS[5] - 5, y + 13, 'F2', 7, 'right');
  return y + 20;
}

export function buildDailyExpensesPdfBytes(
  payload: DailyExpensesPdfPayload
): { bytes: Uint8Array; pageCount: number } {
  const {
    schoolName,
    city,
    schoolPhone,
    isMainCampus,
    parentSchoolName,
    filterPeriodLabel,
    activeFilterNote,
    fromDate,
    generatedByName,
    summary,
  } = payload;

  const generatedDate = getKarachiTodayIsoDate();
  const generatedTime = formatShiftTimePKT(getCurrentKarachiHHMM());
  const campusMeta = [
    isMainCampus === false
      ? `Branch Campus${parentSchoolName ? ` | ${parentSchoolName}` : ''}`
      : 'Main Campus',
    city,
    schoolPhone,
  ]
    .filter(Boolean)
    .join(' | ');

  const pages: PdfPageCanvas[] = [];
  let cur = new PdfPageCanvas();
  pages.push(cur);

  // Header Banner
  const headerH = 72;
  cur.setFillRgb(0.043, 0.118, 0.357); // #0B1E5B
  cur.fillRect(MARGIN_X, 26, CONTENT_WIDTH, headerH);
  cur.setFillRgb(0.706, 0.969, 0.243); // #B4F73E
  cur.fillRect(MARGIN_X, 26 + headerH, CONTENT_WIDTH, 4);

  cur.setFillRgb(0.706, 0.969, 0.243);
  cur.drawText(
    'IDENTITY OFFICIAL DAILY EXPENSES & CASH-IN-HAND STATEMENT',
    MARGIN_X + 16,
    43,
    'F2',
    7.8
  );
  cur.setFillRgb(1, 1, 1);
  cur.drawText(cur.truncateText(schoolName, 360, 'F2', 14), MARGIN_X + 16, 62, 'F2', 14);
  cur.setFillRgb(0.84, 0.89, 1);
  cur.drawText(cur.truncateText(campusMeta, 360, 'F1', 8.2), MARGIN_X + 16, 76, 'F1', 8.2);
  cur.drawText(
    `Generated: ${formatIsoDateReadable(generatedDate)} ${generatedTime} PKT | By: ${cur.truncateText(generatedByName, 140, 'F1', 7.5)}`,
    MARGIN_X + 16,
    88,
    'F1',
    7.4
  );

  // Badge on right
  cur.setFillRgb(0.706, 0.969, 0.243);
  cur.fillRect(MARGIN_X + CONTENT_WIDTH - 104, 42, 88, 22);
  cur.setFillRgb(0.024, 0.043, 0.137);
  cur.drawText('PETTY CASH LEDGER', MARGIN_X + CONTENT_WIDTH - 60, 56, 'F2', 6.8, 'center');

  // Filter period strip
  let y = 112;
  cur.setFillRgb(0.957, 0.965, 0.988);
  cur.fillRect(MARGIN_X, y, CONTENT_WIDTH, 24);
  cur.setStrokeRgb(0.831, 0.847, 0.91);
  cur.setLineWidth(0.6);
  cur.strokeRect(MARGIN_X, y, CONTENT_WIDTH, 24);
  cur.setFillRgb(0.043, 0.118, 0.357);
  cur.drawText(`Period: ${cur.truncateText(filterPeriodLabel, 240, 'F2', 8)}`, MARGIN_X + 10, y + 15, 'F2', 8);
  if (activeFilterNote) {
    cur.setFillRgb(0.39, 0.45, 0.55);
    cur.drawText(
      cur.truncateText(activeFilterNote, 240, 'F1', 7.2),
      MARGIN_X + CONTENT_WIDTH - 10,
      y + 15,
      'F1',
      7.2,
      'right'
    );
  }

  // 4-KPI Summary Strip
  y += 32;
  const kpiGap = 7;
  const kpiW = (CONTENT_WIDTH - kpiGap * 3) / 4;
  const kpiH = 44;
  const kpis: Array<{
    label: string;
    value: string;
    highlight?: 'blue' | 'emerald' | 'rose' | 'amber';
  }> = [
    {
      label: 'OPENING BALANCE',
      value: formatPKR(summary.openingBalancePkr),
    },
    {
      label: 'TOTAL CASH ADDED',
      value: formatPKR(summary.totalCashInPkr),
      highlight: 'emerald',
    },
    {
      label: 'TOTAL EXPENSES',
      value: formatPKR(summary.totalExpensesPkr),
      highlight: 'rose',
    },
    {
      label: 'CLOSING CASH IN HAND',
      value: formatPKR(summary.closingBalancePkr),
      highlight: summary.closingBalancePkr < 0 ? 'rose' : 'blue',
    },
  ];

  kpis.forEach((kpi, idx) => {
    const kx = MARGIN_X + idx * (kpiW + kpiGap);
    if (kpi.highlight === 'blue') {
      cur.setFillRgb(0.933, 0.949, 1);
      cur.setStrokeRgb(0, 0.137, 0.737);
      cur.setLineWidth(1);
    } else {
      cur.setFillRgb(0.973, 0.98, 0.992);
      cur.setStrokeRgb(0.831, 0.847, 0.91);
      cur.setLineWidth(0.6);
    }
    cur.fillRect(kx, y, kpiW, kpiH);
    cur.strokeRect(kx, y, kpiW, kpiH);

    cur.setFillRgb(0.39, 0.45, 0.55);
    cur.drawText(kpi.label, kx + 8, y + 14, 'F2', 6.5);

    if (kpi.highlight === 'emerald') cur.setFillRgb(0.016, 0.471, 0.341);
    else if (kpi.highlight === 'rose') cur.setFillRgb(0.745, 0.071, 0.235);
    else if (kpi.highlight === 'blue') cur.setFillRgb(0, 0.137, 0.737);
    else cur.setFillRgb(0.059, 0.09, 0.165);

    cur.drawText(kpi.value, kx + 8, y + 32, 'F2', 10.2);
  });

  y += kpiH + 14;
  cur.setFillRgb(0.059, 0.09, 0.165);
  cur.drawText(
    `CHRONOLOGICAL LEDGER ENTRIES (${summary.rows.length} RECORD${summary.rows.length === 1 ? '' : 'S'})`,
    MARGIN_X,
    y,
    'F2',
    7.8
  );
  y += 8;

  const bottomLimit = PAGE_HEIGHT - 84;
  y = drawTableHeader(cur, y);

  // Opening balance brought forward row when fromDate is active
  if (fromDate) {
    cur.setFillRgb(0.945, 0.961, 0.988);
    cur.fillRect(MARGIN_X, y, CONTENT_WIDTH, 18);
    cur.setStrokeRgb(0.831, 0.847, 0.91);
    cur.setLineWidth(0.4);
    cur.strokeRect(MARGIN_X, y, CONTENT_WIDTH, 18);
    cur.setFillRgb(0.2, 0.26, 0.36);
    cur.drawText(formatIsoDateReadable(fromDate), MARGIN_X + 5, y + 12, 'F1', 6.8);
    cur.drawText('B/F', MARGIN_X + COL_WIDTHS[0] + 5, y + 12, 'F2', 6.8);
    cur.drawText(
      'Opening / Brought Forward Balance (prior to period)',
      MARGIN_X + COL_WIDTHS[0] + COL_WIDTHS[1] + 5,
      y + 12,
      'F2',
      7
    );
    cur.drawText(
      formatPKR(summary.openingBalancePkr),
      MARGIN_X + CONTENT_WIDTH - 5,
      y + 12,
      'F2',
      7.2,
      'right'
    );
    y += 18;
  }

  if (summary.rows.length === 0) {
    cur.setFillRgb(1, 1, 1);
    cur.fillRect(MARGIN_X, y, CONTENT_WIDTH, 32);
    cur.setStrokeRgb(0.886, 0.91, 0.941);
    cur.setLineWidth(0.5);
    cur.strokeRect(MARGIN_X, y, CONTENT_WIDTH, 32);
    cur.setFillRgb(0.39, 0.45, 0.55);
    cur.drawText(
      'No Cash-in-Hand or Expense entries match the selected period / filters.',
      MARGIN_X + CONTENT_WIDTH / 2,
      y + 19,
      'F1',
      7.8,
      'center'
    );
    y += 32;
  } else {
    summary.rows.forEach((row, idx) => {
      const rowH = row.note ? 24 : 18;
      if (y + rowH > bottomLimit) {
        cur = new PdfPageCanvas();
        pages.push(cur);
        y = 34;
        y = drawTableHeader(cur, y);
      }

      if (idx % 2 === 1) {
        cur.setFillRgb(0.973, 0.98, 0.992);
        cur.fillRect(MARGIN_X, y, CONTENT_WIDTH, rowH);
      }
      cur.setStrokeRgb(0.886, 0.91, 0.941);
      cur.setLineWidth(0.4);
      cur.strokeRect(MARGIN_X, y, CONTENT_WIDTH, rowH);

      let x = MARGIN_X;
      cur.setFillRgb(0.2, 0.26, 0.36);
      cur.drawText(row.date, x + 5, y + 11.5, 'F1', 6.9);
      x += COL_WIDTHS[0];

      if (row.type === 'CASH_IN') {
        cur.setFillRgb(0.016, 0.471, 0.341);
        cur.drawText('CASH IN', x + 5, y + 11.5, 'F2', 6.7);
      } else {
        cur.setFillRgb(0.745, 0.071, 0.235);
        cur.drawText('EXPENSE', x + 5, y + 11.5, 'F2', 6.7);
      }
      x += COL_WIDTHS[1];

      cur.setFillRgb(0.059, 0.09, 0.165);
      cur.drawText(
        cur.truncateText(`${row.description} [${row.category}]`, COL_WIDTHS[2] - 10, 'F2', 7.1),
        x + 5,
        y + 11,
        'F2',
        7.1
      );
      if (row.note) {
        cur.setFillRgb(0.39, 0.45, 0.55);
        cur.drawText(
          cur.truncateText(`Ref: ${row.note}`, COL_WIDTHS[2] - 10, 'F1', 6.2),
          x + 5,
          y + 19.5,
          'F1',
          6.2
        );
      }
      x += COL_WIDTHS[2];

      if (row.type === 'CASH_IN') {
        cur.setFillRgb(0.016, 0.471, 0.341);
        cur.drawText(formatPKR(row.amountPkr), x + COL_WIDTHS[3] - 5, y + 11.5, 'F2', 7, 'right');
      } else {
        cur.setFillRgb(0.6, 0.65, 0.72);
        cur.drawText('-', x + COL_WIDTHS[3] - 5, y + 11.5, 'F1', 7, 'right');
      }
      x += COL_WIDTHS[3];

      if (row.type === 'EXPENSE') {
        cur.setFillRgb(0.745, 0.071, 0.235);
        cur.drawText(formatPKR(row.amountPkr), x + COL_WIDTHS[4] - 5, y + 11.5, 'F2', 7, 'right');
      } else {
        cur.setFillRgb(0.6, 0.65, 0.72);
        cur.drawText('-', x + COL_WIDTHS[4] - 5, y + 11.5, 'F1', 7, 'right');
      }
      x += COL_WIDTHS[4];

      if (row.runningBalancePkr < 0) cur.setFillRgb(0.745, 0.071, 0.235);
      else cur.setFillRgb(0.059, 0.09, 0.165);
      cur.drawText(
        formatPKR(row.runningBalancePkr),
        x + COL_WIDTHS[5] - 5,
        y + 11.5,
        'F2',
        7.1,
        'right'
      );

      y += rowH;
    });
  }

  // Totals Footer Row
  if (y + 24 > bottomLimit) {
    cur = new PdfPageCanvas();
    pages.push(cur);
    y = 34;
  }
  cur.setFillRgb(0.933, 0.949, 1);
  cur.fillRect(MARGIN_X, y, CONTENT_WIDTH, 22);
  cur.setStrokeRgb(0, 0.137, 0.737);
  cur.setLineWidth(0.9);
  cur.strokeRect(MARGIN_X, y, CONTENT_WIDTH, 22);

  cur.setFillRgb(0, 0.137, 0.737);
  cur.drawText('PERIOD TOTALS & CLOSING CASH IN HAND', MARGIN_X + 6, y + 14, 'F2', 7.4);
  const cashInRight = MARGIN_X + COL_WIDTHS[0] + COL_WIDTHS[1] + COL_WIDTHS[2] + COL_WIDTHS[3] - 5;
  const expRight = cashInRight + COL_WIDTHS[4];
  const balRight = expRight + COL_WIDTHS[5];
  cur.setFillRgb(0.016, 0.471, 0.341);
  cur.drawText(formatPKR(summary.totalCashInPkr), cashInRight, y + 14, 'F2', 7.2, 'right');
  cur.setFillRgb(0.745, 0.071, 0.235);
  cur.drawText(formatPKR(summary.totalExpensesPkr), expRight, y + 14, 'F2', 7.2, 'right');
  cur.setFillRgb(summary.closingBalancePkr < 0 ? 0.745 : 0, summary.closingBalancePkr < 0 ? 0.071 : 0.137, summary.closingBalancePkr < 0 ? 0.235 : 0.737);
  cur.drawText(formatPKR(summary.closingBalancePkr), balRight, y + 14, 'F2', 7.6, 'right');

  // Signatures block
  y += 50;
  if (y + 24 > PAGE_HEIGHT - 36) {
    cur = new PdfPageCanvas();
    pages.push(cur);
    y = 70;
  }
  cur.setStrokeRgb(0.58, 0.64, 0.72);
  cur.setLineWidth(0.7);
  cur.drawLine(MARGIN_X + 10, y, MARGIN_X + 190, y);
  cur.drawLine(MARGIN_X + CONTENT_WIDTH - 190, y, MARGIN_X + CONTENT_WIDTH - 10, y);
  cur.setFillRgb(0.28, 0.33, 0.41);
  cur.drawText('Prepared By (Accounts / Associate)', MARGIN_X + 100, y + 12, 'F2', 7.2, 'center');
  cur.drawText('Principal Approval & Stamp', MARGIN_X + CONTENT_WIDTH - 100, y + 12, 'F2', 7.2, 'center');

  const totalPages = pages.length;
  pages.forEach((canvas, idx) => drawFooter(canvas, schoolName, idx + 1, totalPages));

  return {
    bytes: assembleMultiPagePdf(pages.map((p) => p.toStream())),
    pageCount: totalPages,
  };
}

export function downloadDailyExpensesPdf(
  payload: DailyExpensesPdfPayload
): GeneratedDailyExpensesPdfResult {
  const { bytes, pageCount } = buildDailyExpensesPdfBytes(payload);
  const today = getKarachiTodayIsoDate();
  const fileName = `identity-daily-expenses-${today}.pdf`;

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
