export const MAX_HOMEWORK_PDF_BYTES = 2 * 1024 * 1024; // 2 MB limit for fast localStorage persistence

export type ReadPdfResult =
  | {
      ok: true;
      fileName: string;
      fileSize: number;
      dataUrl: string;
    }
  | {
      ok: false;
      error: string;
    };

export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

export function isValidPdfDataUrl(url: string | undefined | null): url is string {
  return typeof url === 'string' && url.startsWith('data:application/pdf');
}

export function validateAndReadPdfFile(file: File): Promise<ReadPdfResult> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || typeof FileReader === 'undefined') {
      resolve({
        ok: false,
        error: 'PDF file reading is only available in the browser.',
      });
      return;
    }

    const fileName = file.name.trim();
    const hasPdfExtension = fileName.toLowerCase().endsWith('.pdf');
    const hasPdfMime = file.type === 'application/pdf';

    if (!hasPdfExtension && !hasPdfMime) {
      resolve({
        ok: false,
        error: 'Only PDF (.pdf) files are allowed. Please select a valid PDF document.',
      });
      return;
    }

    if (file.size <= 0) {
      resolve({
        ok: false,
        error: 'The selected PDF file appears to be empty.',
      });
      return;
    }

    if (file.size > MAX_HOMEWORK_PDF_BYTES) {
      resolve({
        ok: false,
        error: `PDF exceeds the 2 MB limit (${formatFileSize(file.size)} selected). Please upload a smaller file.`,
      });
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      resolve({
        ok: false,
        error: 'Unable to read the selected PDF file. Please try again.',
      });
    };
    reader.onload = () => {
      const rawResult = typeof reader.result === 'string' ? reader.result : '';
      if (!rawResult.startsWith('data:')) {
        resolve({
          ok: false,
          error: 'Could not encode the selected PDF file.',
        });
        return;
      }

      // Normalize MIME header to application/pdf when OS reported generic octet-stream for a .pdf file
      const commaIdx = rawResult.indexOf(',');
      const normalizedDataUrl =
        rawResult.startsWith('data:application/pdf')
          ? rawResult
          : commaIdx !== -1
          ? `data:application/pdf;base64,${rawResult.slice(commaIdx + 1)}`
          : '';

      if (!isValidPdfDataUrl(normalizedDataUrl)) {
        resolve({
          ok: false,
          error: 'Invalid PDF format. Please upload a valid .pdf document.',
        });
        return;
      }

      resolve({
        ok: true,
        fileName: hasPdfExtension ? fileName : `${fileName}.pdf`,
        fileSize: file.size,
        dataUrl: normalizedDataUrl,
      });
    };

    reader.readAsDataURL(file);
  });
}

export type PdfBlobConversionResult =
  | {
      ok: true;
      blob: Blob;
      byteLength: number;
    }
  | {
      ok: false;
      error: string;
    };

export interface PdfSourceInput {
  dataUrl?: string | null;
  blob?: Blob | null;
  url?: string | null;
}

export type PdfBytesConversionResult =
  | {
      ok: true;
      bytes: Uint8Array;
      blob: Blob;
      byteLength: number;
    }
  | {
      ok: false;
      error: string;
    };

function hasPdfSignatureHeader(bytes: Uint8Array): boolean {
  // Valid PDFs contain "%PDF-" near the start of the file (within the first 1024 bytes per spec).
  const limit = Math.min(bytes.length, 1024);
  for (let i = 0; i <= limit - 5; i += 1) {
    if (
      bytes[i] === 0x25 && // %
      bytes[i + 1] === 0x50 && // P
      bytes[i + 2] === 0x44 && // D
      bytes[i + 3] === 0x46 && // F
      bytes[i + 4] === 0x2d // -
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Decodes a PDF Data URL (`data:application/pdf;base64,...`) into both raw `Uint8Array` bytes
 * (for in-modal PDF.js canvas rendering) and an `application/pdf` `Blob` (for object URLs & downloads).
 */
export function decodePdfSourceToBytes(source: PdfSourceInput): PdfBytesConversionResult {
  const raw = (source.dataUrl ?? source.url ?? '').trim();
  if (!raw) {
    return {
      ok: false,
      error: 'No PDF document data was found for this attachment.',
    };
  }

  if (raw.startsWith('blob:')) {
    return {
      ok: false,
      error: 'Direct blob URLs require fetching or passing the underlying PDF data.',
    };
  }

  if (!raw.startsWith('data:')) {
    return {
      ok: false,
      error: 'Unsupported PDF source format. Expected a valid PDF data URL or file blob.',
    };
  }

  const commaIndex = raw.indexOf(',');
  if (commaIndex === -1) {
    return {
      ok: false,
      error: 'The PDF attachment data appears corrupted or incomplete.',
    };
  }

  const header = raw.slice(5, commaIndex).toLowerCase(); // after "data:"
  const mimeType = header.split(';')[0].trim();
  if (
    mimeType &&
    mimeType !== 'application/pdf' &&
    mimeType !== 'application/octet-stream' &&
    mimeType !== 'application/x-pdf'
  ) {
    return {
      ok: false,
      error: `Unsupported attachment format (${mimeType}). Only PDF files can be previewed.`,
    };
  }

  const payload = raw.slice(commaIndex + 1);
  if (!payload) {
    return {
      ok: false,
      error: 'The attached PDF payload is empty.',
    };
  }

  try {
    const isBase64 = header.split(';').some((part) => part.trim() === 'base64');
    let bytes: Uint8Array;

    if (isBase64) {
      const cleanedBase64 = payload.replace(/\s+/g, '');
      const decodeBase64 =
        typeof window !== 'undefined' && typeof window.atob === 'function'
          ? window.atob.bind(window)
          : atob;
      const binaryString = decodeBase64(cleanedBase64);
      bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i += 1) {
        bytes[i] = binaryString.charCodeAt(i);
      }
    } else {
      const decoded = decodeURIComponent(payload);
      bytes = new TextEncoder().encode(decoded);
    }

    if (bytes.byteLength === 0) {
      return {
        ok: false,
        error: 'The decoded PDF document is empty (0 bytes).',
      };
    }

    if (!hasPdfSignatureHeader(bytes)) {
      return {
        ok: false,
        error: 'This file does not appear to be a valid PDF document (missing %PDF header).',
      };
    }

    const pdfBlob = new Blob([bytes.buffer.slice(0) as ArrayBuffer], { type: 'application/pdf' });
    return {
      ok: true,
      bytes,
      blob: pdfBlob,
      byteLength: pdfBlob.size,
    };
  } catch {
    return {
      ok: false,
      error: 'Unable to decode this PDF attachment. The file data may be corrupted.',
    };
  }
}

/**
 * Safely converts a PDF Data URL (`data:application/pdf;base64,...`), raw `Blob`,
 * or URL-encoded PDF data string into a clean `application/pdf` Blob so callers
 * can generate an in-browser `URL.createObjectURL(blob)` without raw `data:` frame limits.
 */
export function convertPdfSourceToBlob(source: PdfSourceInput): PdfBlobConversionResult {
  if (source.blob instanceof Blob) {
    if (source.blob.size <= 0) {
      return {
        ok: false,
        error: 'The attached PDF file is empty (0 bytes) and cannot be displayed.',
      };
    }
    if (
      source.blob.type &&
      source.blob.type !== 'application/pdf' &&
      source.blob.type !== 'application/octet-stream'
    ) {
      return {
        ok: false,
        error: `Unsupported file type "${source.blob.type}". Only PDF documents can be previewed.`,
      };
    }
    const normalizedBlob =
      source.blob.type === 'application/pdf'
        ? source.blob
        : new Blob([source.blob], { type: 'application/pdf' });
    return {
      ok: true,
      blob: normalizedBlob,
      byteLength: normalizedBlob.size,
    };
  }

  const decoded = decodePdfSourceToBytes(source);
  if (!decoded.ok) {
    return decoded;
  }

  return {
    ok: true,
    blob: decoded.blob,
    byteLength: decoded.byteLength,
  };
}

/**
 * Asynchronously resolves bytes and a normalized `application/pdf` Blob from a
 * Data URL, `Blob`, or direct viewable URL (such as same-origin or `blob:` URLs).
 */
export async function loadPdfSourceBytes(
  source: PdfSourceInput,
  signal?: AbortSignal
): Promise<PdfBytesConversionResult> {
  if (source.blob instanceof Blob) {
    if (source.blob.size <= 0) {
      return {
        ok: false,
        error: 'The attached PDF file is empty (0 bytes) and cannot be displayed.',
      };
    }
    if (
      source.blob.type &&
      source.blob.type !== 'application/pdf' &&
      source.blob.type !== 'application/octet-stream'
    ) {
      return {
        ok: false,
        error: `Unsupported file type "${source.blob.type}". Only PDF documents can be previewed.`,
      };
    }
    try {
      const arrayBuffer = await source.blob.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      if (bytes.byteLength === 0) {
        return {
          ok: false,
          error: 'The attached PDF file is empty (0 bytes) and cannot be displayed.',
        };
      }
      if (!hasPdfSignatureHeader(bytes)) {
        return {
          ok: false,
          error: 'This file does not appear to be a valid PDF document (missing %PDF header).',
        };
      }
      const normalizedBlob =
        source.blob.type === 'application/pdf'
          ? source.blob
          : new Blob([bytes.buffer.slice(0) as ArrayBuffer], { type: 'application/pdf' });
      return {
        ok: true,
        bytes,
        blob: normalizedBlob,
        byteLength: normalizedBlob.size,
      };
    } catch {
      return {
        ok: false,
        error: 'Unable to read the attached PDF blob data.',
      };
    }
  }

  if (source.dataUrl || (source.url && source.url.trim().startsWith('data:'))) {
    return decodePdfSourceToBytes(source);
  }

  if (isDirectViewableUrl(source.url)) {
    try {
      const response = await fetch(source.url.trim(), { signal });
      if (!response.ok) {
        return {
          ok: false,
          error: `Unable to load the PDF file (HTTP ${response.status}).`,
        };
      }
      const arrayBuffer = await response.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      if (bytes.byteLength === 0) {
        return {
          ok: false,
          error: 'The loaded PDF document is empty (0 bytes).',
        };
      }
      if (!hasPdfSignatureHeader(bytes)) {
        return {
          ok: false,
          error: 'The loaded resource does not appear to be a valid PDF document.',
        };
      }
      const pdfBlob = new Blob([bytes.buffer.slice(0) as ArrayBuffer], { type: 'application/pdf' });
      return {
        ok: true,
        bytes,
        blob: pdfBlob,
        byteLength: pdfBlob.size,
      };
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return {
          ok: false,
          error: 'PDF loading was cancelled.',
        };
      }
      return {
        ok: false,
        error: 'Unable to load the PDF inline due to network or cross-origin restrictions.',
      };
    }
  }

  return {
    ok: false,
    error: 'The attached PDF file is missing or uses an unsupported format.',
  };
}

export function isDirectViewableUrl(url: string | undefined | null): url is string {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  return (
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('/')
  );
}

