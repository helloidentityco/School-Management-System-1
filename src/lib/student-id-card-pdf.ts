import {
  School,
  StudentRecord,
  getStudentContactPhone,
  getStudentFatherName,
  isMainSchool,
} from './types';

export interface StudentIdCardPdfResult {
  fileName: string;
  byteSize: number;
}

const PAGE_WIDTH = 595;
const PAGE_HEIGHT = 842;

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
  const cleaned = (text ?? '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u00b7/g, '|')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (estimateWidth(cleaned, fontSize, font) <= maxWidth) return cleaned;
  let out = cleaned;
  while (out.length > 3 && estimateWidth(`${out}...`, fontSize, font) > maxWidth) {
    out = out.slice(0, -1).trimEnd();
  }
  return `${out}...`;
}

function getStudentInitials(name: string): string {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

interface DecodedJpeg {
  bytes: Uint8Array;
  width: number;
  height: number;
}

function parseJpegDataUrl(dataUrl?: string): DecodedJpeg | null {
  if (!dataUrl || !/^data:image\/jpe?g;base64,/i.test(dataUrl)) {
    return null;
  }
  try {
    const base64 = dataUrl.split(',')[1];
    if (!base64) return null;
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }

    // Verify JPEG SOI marker (0xFF 0xD8)
    if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
      return null;
    }

    // Scan SOF0/SOF2 markers for exact pixel dimensions
    let width = 300;
    let height = 360;
    let offset = 2;
    while (offset + 8 < bytes.length) {
      if (bytes[offset] !== 0xff) {
        offset += 1;
        continue;
      }
      const marker = bytes[offset + 1];
      if (marker === 0xd9 || marker === 0xda) break;
      if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
        height = (bytes[offset + 5] << 8) | bytes[offset + 6];
        width = (bytes[offset + 7] << 8) | bytes[offset + 8];
        break;
      }
      const segLen = (bytes[offset + 2] << 8) | bytes[offset + 3];
      if (segLen < 2) break;
      offset += 2 + segLen;
    }

    return { bytes, width, height };
  } catch {
    return null;
  }
}

class IdCardPdfBuilder {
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

  drawImage(name: string, x: number, topY: number, width: number, height: number) {
    const pdfY = PAGE_HEIGHT - topY - height;
    this.commands.push(
      `q ${width.toFixed(2)} 0 0 ${height.toFixed(2)} ${x.toFixed(2)} ${pdfY.toFixed(
        2
      )} cm /${name} Do Q`
    );
  }

  toStream(): string {
    return this.commands.join('\n');
  }
}

export function buildStudentIdCardPdfBytes(
  student: StudentRecord,
  school: School,
  parentSchoolName?: string | null
): Uint8Array {
  const c = new IdCardPdfBuilder();
  const jpegPhoto = parseJpegDataUrl(student.photoUrl);

  // Clean white A4 page background
  c.setFillRgb(1, 1, 1);
  c.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);

  // Page header note above the cuttable Official Student ID Card
  c.setFillRgb(0, 0.137, 0.737);
  c.drawText('IDENTITY OFFICIAL STUDENT IDENTITY CARD', 54, 56, 'F2', 11);
  c.setFillRgb(0.42, 0.48, 0.57);
  c.drawText(
    `${school.name}  |  Print-ready card sheet (cut along guide border to laminate)`,
    54,
    72,
    'F1',
    8.5
  );
  c.setStrokeRgb(0.831, 0.847, 0.91);
  c.setLineWidth(0.75);
  c.drawLine(54, 82, PAGE_WIDTH - 54, 82);

  // Official Landscape Student ID Card (centered nicely on upper half of A4)
  const cardW = 486;
  const cardH = 312;
  const cardX = (PAGE_WIDTH - cardW) / 2;
  const cardY = 108;

  // Subtle crop / cut guides around the card
  c.setStrokeRgb(0.65, 0.7, 0.78);
  c.setLineWidth(0.5);
  const g = 10;
  // Top-left
  c.drawLine(cardX - g, cardY, cardX - 3, cardY);
  c.drawLine(cardX, cardY - g, cardX, cardY - 3);
  // Top-right
  c.drawLine(cardX + cardW + 3, cardY, cardX + cardW + g, cardY);
  c.drawLine(cardX + cardW, cardY - g, cardX + cardW, cardY - 3);
  // Bottom-left
  c.drawLine(cardX - g, cardY + cardH, cardX - 3, cardY + cardH);
  c.drawLine(cardX, cardY + cardH + 3, cardX, cardY + cardH + g);
  // Bottom-right
  c.drawLine(cardX + cardW + 3, cardY + cardH, cardX + cardW + g, cardY + cardH);
  c.drawLine(cardX + cardW, cardY + cardH + 3, cardX + cardW, cardY + cardH + g);

  // Card Base
  c.setFillRgb(1, 1, 1);
  c.fillRect(cardX, cardY, cardW, cardH);

  // 1. Royal Blue Header Banner (#0023BC)
  const headerH = 66;
  c.setFillRgb(0, 0.137, 0.737);
  c.fillRect(cardX, cardY, cardW, headerH);

  // Lime Green Accent Strip (#B8F00F)
  c.setFillRgb(0.722, 0.941, 0.059);
  c.fillRect(cardX, cardY + headerH, cardW, 5);

  // Campus level tag inside header
  const campusLevel = isMainSchool(school)
    ? 'MAIN SCHOOL'
    : `BRANCH CAMPUS${parentSchoolName ? ` (${parentSchoolName})` : ''}`;

  c.setFillRgb(0.722, 0.941, 0.059);
  c.drawText('STUDENT IDENTITY CARD', cardX + 18, cardY + 21, 'F2', 8.5);

  c.setFillRgb(1, 1, 1);
  c.drawText(
    truncateToWidth(school.name, 315, 14, 'F2'),
    cardX + 18,
    cardY + 41,
    'F2',
    14
  );

  c.setFillRgb(0.84, 0.89, 1);
  c.drawText(
    truncateToWidth(`${campusLevel}  |  ${school.city}`, 320, 8, 'F1'),
    cardX + 18,
    cardY + 56,
    'F1',
    8
  );

  // Right Header Badge: Official ID Card
  const officialBadgeW = 96;
  const officialBadgeH = 24;
  const officialBadgeX = cardX + cardW - officialBadgeW - 16;
  const officialBadgeY = cardY + 21;
  c.setFillRgb(0.722, 0.941, 0.059);
  c.fillRect(officialBadgeX, officialBadgeY, officialBadgeW, officialBadgeH);
  c.setFillRgb(0, 0, 0);
  c.drawText(
    'OFFICIAL ID CARD',
    officialBadgeX + officialBadgeW / 2,
    officialBadgeY + 15,
    'F2',
    8,
    'center'
  );

  // 2. Left Column: Passport-Size Student Photo Frame (35:45 ratio)
  const photoX = cardX + 20;
  const photoY = cardY + headerH + 20;
  const photoW = 102;
  const photoH = 124;

  // Frame backdrop
  c.setFillRgb(0.933, 0.949, 1);
  c.fillRect(photoX, photoY, photoW, photoH);

  if (jpegPhoto) {
    c.drawImage('Im1', photoX + 2, photoY + 2, photoW - 4, photoH - 4);
  } else {
    // Crisp initials portrait fallback
    c.setFillRgb(0, 0.137, 0.737);
    c.fillRect(photoX + 2, photoY + 2, photoW - 4, photoH - 4);
    c.setFillRgb(0.722, 0.941, 0.059);
    c.drawText(getStudentInitials(student.name), photoX + photoW / 2, photoY + 68, 'F2', 28, 'center');
    c.setFillRgb(0.84, 0.89, 1);
    c.drawText('PASSPORT PHOTO', photoX + photoW / 2, photoY + 104, 'F2', 7, 'center');
  }

  c.setStrokeRgb(0, 0.137, 0.737);
  c.setLineWidth(1.2);
  c.strokeRect(photoX, photoY, photoW, photoH);

  // ACTIVE STUDENT Badge under photo
  const activeY = photoY + photoH + 8;
  c.setFillRgb(0.722, 0.941, 0.059);
  c.fillRect(photoX, activeY, photoW, 18);
  c.setFillRgb(0, 0, 0);
  c.drawText('ACTIVE STUDENT', photoX + photoW / 2, activeY + 12, 'F2', 7.8, 'center');

  // Student ID Box under Active Badge
  const idPillY = activeY + 23;
  c.setFillRgb(0.957, 0.965, 0.988);
  c.fillRect(photoX, idPillY, photoW, 20);
  c.setStrokeRgb(0.831, 0.847, 0.91);
  c.setLineWidth(0.7);
  c.strokeRect(photoX, idPillY, photoW, 20);
  c.setFillRgb(0, 0.137, 0.737);
  c.drawText(
    truncateToWidth(student.admissionNo, photoW - 8, 8.2, 'F3'),
    photoX + photoW / 2,
    idPillY + 13,
    'F3',
    8.2,
    'center'
  );

  // 3. Right Column: 5 Exact Official Student Fields Only
  const infoX = photoX + photoW + 22;
  const infoMaxW = cardX + cardW - infoX - 18;
  const fatherName = getStudentFatherName(student);
  const emergencyContact = getStudentContactPhone(student);

  // Field 1: Student Full Name
  c.setFillRgb(0.42, 0.48, 0.57);
  c.drawText('STUDENT FULL NAME', infoX, photoY + 18, 'F2', 7.5);
  c.setFillRgb(0, 0, 0);
  c.drawText(
    truncateToWidth(student.name, infoMaxW, 16, 'F2'),
    infoX,
    photoY + 37,
    'F2',
    16
  );

  // Divider hairline
  c.setStrokeRgb(0.831, 0.847, 0.91);
  c.setLineWidth(0.75);
  c.drawLine(infoX, photoY + 49, cardX + cardW - 18, photoY + 49);

  const col1X = infoX;
  const col2X = infoX + 172;
  const row1Y = photoY + 72;
  const row2Y = photoY + 124;

  // Row 1: Field 2 (Student ID / Roll No) & Field 3 (Gender)
  c.setFillRgb(0.42, 0.48, 0.57);
  c.drawText('STUDENT ID / ROLL NO', col1X, row1Y, 'F2', 7.5);
  c.setFillRgb(0, 0.137, 0.737);
  c.drawText(student.admissionNo, col1X, row1Y + 15, 'F3', 11.5);

  c.setFillRgb(0.42, 0.48, 0.57);
  c.drawText('GENDER', col2X, row1Y, 'F2', 7.5);
  c.setFillRgb(0, 0, 0);
  c.drawText(student.gender || 'Not Specified', col2X, row1Y + 15, 'F2', 10.5);

  // Row 2: Field 4 (Father Name) & Field 5 (Emergency Contact)
  c.setFillRgb(0.42, 0.48, 0.57);
  c.drawText('FATHER NAME', col1X, row2Y, 'F2', 7.5);
  c.setFillRgb(0, 0, 0);
  c.drawText(
    truncateToWidth(fatherName, 162, 10.5, 'F2'),
    col1X,
    row2Y + 15,
    'F2',
    10.5
  );

  c.setFillRgb(0.42, 0.48, 0.57);
  c.drawText('EMERGENCY CONTACT', col2X, row2Y, 'F2', 7.5);
  c.setFillRgb(0, 0, 0);
  c.drawText(
    truncateToWidth(emergencyContact, 150, 9.5, 'F3'),
    col2X,
    row2Y + 15,
    'F3',
    9.5
  );

  // 4. Card Footer: Principal Signature & Verification Strip
  const footerTop = cardY + cardH - 44;
  c.setFillRgb(0.957, 0.965, 0.988);
  c.fillRect(cardX, footerTop, cardW, 44);
  c.setStrokeRgb(0.831, 0.847, 0.91);
  c.setLineWidth(0.7);
  c.drawLine(cardX, footerTop, cardX + cardW, footerTop);

  // Left: Campus verification info
  c.setFillRgb(0, 0, 0);
  c.drawText(
    truncateToWidth(`If found, please return to ${school.name}`, 280, 7.8, 'F2'),
    cardX + 18,
    footerTop + 17,
    'F2',
    7.8
  );
  c.setFillRgb(0.42, 0.48, 0.57);
  c.drawText(
    truncateToWidth(`Office: ${school.phone}  |  ${school.city}`, 280, 7.5, 'F1'),
    cardX + 18,
    footerTop + 31,
    'F1',
    7.5
  );

  // Right: Principal Signature Line
  const sigRight = cardX + cardW - 18;
  const sigLeft = sigRight - 146;
  c.setStrokeRgb(0.2, 0.25, 0.35);
  c.setLineWidth(0.8);
  c.drawLine(sigLeft, footerTop + 21, sigRight, footerTop + 21);
  c.setFillRgb(0, 0, 0);
  c.drawText('Principal Signature & Stamp', sigRight, footerTop + 33, 'F2', 7.5, 'right');

  // Outer Card Border
  c.setStrokeRgb(0, 0, 0);
  c.setLineWidth(1.2);
  c.strokeRect(cardX, cardY, cardW, cardH);

  // Verification Record Box below card on A4 sheet
  const noteY = cardY + cardH + 34;
  c.setFillRgb(0.957, 0.965, 0.988);
  c.fillRect(cardX, noteY, cardW, 74);
  c.setStrokeRgb(0.831, 0.847, 0.91);
  c.setLineWidth(0.75);
  c.strokeRect(cardX, noteY, cardW, 74);

  c.setFillRgb(0, 0.137, 0.737);
  c.drawText('CAMPUS OFFICE RECORD & VERIFICATION', cardX + 16, noteY + 18, 'F2', 8.5);
  c.setFillRgb(0.25, 0.31, 0.4);
  c.drawText(
    truncateToWidth(
      `Student: ${student.name} (${student.admissionNo})  |  Gender: ${student.gender || 'Not Specified'}`,
      cardW - 32,
      8.5,
      'F1'
    ),
    cardX + 16,
    noteY + 36,
    'F1',
    8.5
  );
  c.drawText(
    truncateToWidth(
      `Father Name: ${fatherName}  |  Emergency Contact: ${emergencyContact}  |  Principal: ${school.adminName}`,
      cardW - 32,
      8.5,
      'F1'
    ),
    cardX + 16,
    noteY + 50,
    'F1',
    8.5
  );
  c.setFillRgb(0.45, 0.51, 0.6);
  c.drawText(
    'This official Student Identity Card is generated via Identity Multi-Tenant School Management System.',
    cardX + 16,
    noteY + 64,
    'F1',
    7.5
  );

  // Assemble valid PDF 1.4 binary (with optional DCTDecode JPEG XObject)
  const encoder = new TextEncoder();
  const contentStream = c.toStream();
  const contentBytes = encoder.encode(contentStream);

  const objectBuffers: Uint8Array[] = [];
  const pushStringObj = (str: string) => {
    objectBuffers.push(encoder.encode(str));
  };

  // 1: Catalog
  pushStringObj('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  // 2: Pages
  pushStringObj('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  // 3: Page
  const xObjectEntry = jpegPhoto ? ' /XObject << /Im1 8 0 R >>' : '';
  pushStringObj(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT}] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >>${xObjectEntry} >> /Contents 7 0 R >>\nendobj\n`
  );
  // 4: Helvetica
  pushStringObj(
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n'
  );
  // 5: Helvetica-Bold
  pushStringObj(
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n'
  );
  // 6: Courier-Bold
  pushStringObj(
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>\nendobj\n'
  );
  // 7: Content stream
  pushStringObj(
    `7 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n${contentStream}\nendstream\nendobj\n`
  );

  // 8: Optional Passport JPEG XObject
  if (jpegPhoto) {
    const imgHeader = encoder.encode(
      `8 0 obj\n<< /Type /XObject /Subtype /Image /Width ${jpegPhoto.width} /Height ${jpegPhoto.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegPhoto.bytes.length} >>\nstream\n`
    );
    const imgFooter = encoder.encode('\nendstream\nendobj\n');
    const combined = new Uint8Array(imgHeader.length + jpegPhoto.bytes.length + imgFooter.length);
    combined.set(imgHeader, 0);
    combined.set(jpegPhoto.bytes, imgHeader.length);
    combined.set(imgFooter, imgHeader.length + jpegPhoto.bytes.length);
    objectBuffers.push(combined);
  }

  const chunks: Uint8Array[] = [];
  const headerBytes = encoder.encode('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
  chunks.push(headerBytes);

  let offset = headerBytes.length;
  const xrefOffsets: number[] = [0];

  for (const buf of objectBuffers) {
    xrefOffsets.push(offset);
    chunks.push(buf);
    offset += buf.length;
  }

  const xrefStart = offset;
  let xref = `xref\n0 ${objectBuffers.length + 1}\n`;
  xref += '0000000000 65535 f \n';
  for (let i = 1; i < xrefOffsets.length; i++) {
    xref += `${String(xrefOffsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  xref += `trailer\n<< /Size ${objectBuffers.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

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

export function downloadStudentIdCardPdf(
  student: StudentRecord,
  school: School,
  parentSchoolName?: string | null
): StudentIdCardPdfResult {
  const bytes = buildStudentIdCardPdfBytes(student, school, parentSchoolName);
  const safeRoll = student.admissionNo.replace(/[^A-Za-z0-9_-]/g, '-');
  const fileName = `Student-ID-Card-${safeRoll}.pdf`;

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      fileName,
      byteSize: bytes.byteLength,
    };
  }

  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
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
