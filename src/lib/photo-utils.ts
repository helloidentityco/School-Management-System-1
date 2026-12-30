export interface PassportPhotoResult {
  ok: boolean;
  dataUrl?: string;
  width?: number;
  height?: number;
  byteSize?: number;
  error?: string;
}

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const MAX_RAW_PHOTO_BYTES = 8 * 1024 * 1024; // 8 MB raw file cap before canvas compression

export const PASSPORT_PHOTO_WIDTH = 300;
export const PASSPORT_PHOTO_HEIGHT = 360; // 35:42 (~35:45 passport portrait ratio)

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read selected image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Selected file is not a valid image.'));
    img.src = src;
  });
}

/**
 * Validates a JPG / PNG / WEBP image file and center-crops + compresses it via
 * an offscreen canvas to crisp passport portrait dimensions (300x360 JPEG) so
 * localStorage stays lightweight and the JPEG can be embedded directly in PDFs.
 */
export async function processPassportPhotoFile(file: File): Promise<PassportPhotoResult> {
  if (
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    typeof FileReader === 'undefined'
  ) {
    return { ok: false, error: 'Photo processing is only available in the browser.' };
  }

  if (!file) {
    return { ok: false, error: 'No image file selected.' };
  }

  const lowerName = (file.name || '').toLowerCase();
  const hasValidExt = /\.(jpe?g|png|webp)$/.test(lowerName);
  const hasValidMime = ALLOWED_IMAGE_TYPES.has((file.type || '').toLowerCase());

  if (!hasValidMime && !hasValidExt) {
    return {
      ok: false,
      error: 'Unsupported image format. Please upload a JPG, PNG, or WEBP photo.',
    };
  }

  if (file.size > MAX_RAW_PHOTO_BYTES) {
    return {
      ok: false,
      error: 'Image file is too large (max 8 MB). Choose a smaller photo.',
    };
  }

  try {
    const rawDataUrl = await readFileAsDataUrl(file);
    const img = await loadImage(rawDataUrl);

    if (!img.naturalWidth || !img.naturalHeight) {
      return { ok: false, error: 'Could not read image dimensions.' };
    }

    const canvas = document.createElement('canvas');
    canvas.width = PASSPORT_PHOTO_WIDTH;
    canvas.height = PASSPORT_PHOTO_HEIGHT;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      return { ok: false, error: 'Browser canvas is unavailable for photo processing.' };
    }

    // Crisp white passport background (handles transparent PNG/WEBP gracefully)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, PASSPORT_PHOTO_WIDTH, PASSPORT_PHOTO_HEIGHT);

    // Cover-crop keeping upper-center portrait focus (30% vertical anchor)
    const targetAspect = PASSPORT_PHOTO_WIDTH / PASSPORT_PHOTO_HEIGHT;
    const sourceAspect = img.naturalWidth / img.naturalHeight;

    let sx = 0;
    let sy = 0;
    let sWidth = img.naturalWidth;
    let sHeight = img.naturalHeight;

    if (sourceAspect > targetAspect) {
      sWidth = img.naturalHeight * targetAspect;
      sx = (img.naturalWidth - sWidth) / 2;
    } else {
      sHeight = img.naturalWidth / targetAspect;
      sy = Math.max(0, (img.naturalHeight - sHeight) * 0.25);
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      img,
      sx,
      sy,
      sWidth,
      sHeight,
      0,
      0,
      PASSPORT_PHOTO_WIDTH,
      PASSPORT_PHOTO_HEIGHT
    );

    const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.86);
    const base64Part = compressedDataUrl.split(',')[1] ?? '';
    const estimatedBytes = Math.round((base64Part.length * 3) / 4);

    return {
      ok: true,
      dataUrl: compressedDataUrl,
      width: PASSPORT_PHOTO_WIDTH,
      height: PASSPORT_PHOTO_HEIGHT,
      byteSize: estimatedBytes,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to process selected photo.',
    };
  }
}

export function formatPhotoSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  return `${Math.round(bytes / 1024)} KB`;
}
