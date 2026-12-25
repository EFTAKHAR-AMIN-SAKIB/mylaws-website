/**
 * Evidence photos for the Draft page: the names they get in the application, the checks on a chosen file, and the
 * on-device resize. Nothing here uploads, stores or logs a photo or its file name.
 */
import { bnNumber } from './draftTemplateEngine.mjs';

export const MAX_EVIDENCE_PHOTOS = 6;
/** Bigger files and pictures can use up a budget phone's memory while they are being opened. */
export const MAX_PHOTO_MB = 25;
export const MAX_PHOTO_MEGAPIXELS = 65;
export const EVIDENCE_ACCEPT = 'image/jpeg,image/png,image/webp';
export const MAX_LABEL_LENGTH = 80;
export const MAX_TRANSACTION_ID_LENGTH = 40;

/** Enough for small print on a receipt that fills an A4 page (about 200 dots per inch). */
const OUTPUT_MAX_PIXELS = 3_200_000;
const OUTPUT_MAX_EDGE = 4096;
const OUTPUT_QUALITY = 0.86;

export interface EvidenceLabel {
  label: string;
  transactionId: string;
}

export interface EvidencePhoto extends EvidenceLabel {
  id: string;
  /** The resized copy, never the original file. */
  blob: Blob;
  /** Object URL of [blob], for the preview and print. */
  url: string;
  width: number;
  height: number;
}

export type EvidenceProblem = 'type' | 'size' | 'open';

export class EvidencePhotoError extends Error {
  constructor(public readonly problem: EvidenceProblem) {
    super(problem);
  }
}

const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim();

/**
 * The name of photo number [index] (from 0): "সংযুক্তি ১: ক্রয়ের রসিদ (লেনদেন নম্বর: 9F7A2K)". The attachment list
 * and the photo's own page both use it, so they always match. A photo without a label is just called a photo.
 */
export function evidenceCaption(index: number, photo: EvidenceLabel): string {
  const transactionId = oneLine(photo.transactionId);
  return `সংযুক্তি ${bnNumber(index + 1)}: ${oneLine(photo.label) || 'ছবি'}${transactionId ? ` (লেনদেন নম্বর: ${transactionId})` : ''}`;
}

/**
 * The value of a draft's "attachments" field. With photos it names exactly those photos, then whatever the person
 * typed, so the template's default list (papers the person may not have) is not printed. Without photos it is the
 * typed text, unchanged.
 */
export function attachmentsText(typed: string, photos: readonly EvidenceLabel[]): string {
  if (photos.length === 0) return typed;
  return [...photos.map((p, i) => evidenceCaption(i, p)), typed.trim()].filter(Boolean).join('\n');
}

export interface ImageHeader {
  type: 'jpeg' | 'png' | 'webp';
  /** 0 when the size is not in the bytes given. */
  width: number;
  height: number;
}

/** Reads the real picture type and size from a file's first bytes (its name and MIME type can be wrong). */
export function readImageHeader(b: Uint8Array): ImageHeader | null {
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const ascii = (at: number, n: number) => String.fromCharCode(...b.subarray(at, at + n));

  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) {
    let at = 2;
    while (at + 9 < b.length && b[at] === 0xff) {
      const marker = b[at + 1];
      if (marker === 0xff) {
        at += 1; // padding
        continue;
      }
      // SOF0-SOF15 hold the size; C4, C8 and CC in that range are other segments.
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { type: 'jpeg', width: view.getUint16(at + 7), height: view.getUint16(at + 5) };
      }
      at += 2 + view.getUint16(at + 2);
    }
    return { type: 'jpeg', width: 0, height: 0 };
  }

  if (b.length >= 24 && b[0] === 0x89 && ascii(1, 3) === 'PNG') {
    return { type: 'png', width: view.getUint32(16), height: view.getUint32(20) };
  }

  if (b.length >= 30 && ascii(0, 4) === 'RIFF' && ascii(8, 4) === 'WEBP') {
    const kind = ascii(12, 4);
    if (kind === 'VP8X') {
      return {
        type: 'webp',
        width: 1 + (b[24] | (b[25] << 8) | (b[26] << 16)),
        height: 1 + (b[27] | (b[28] << 8) | (b[29] << 16)),
      };
    }
    if (kind === 'VP8L') {
      const bits = view.getUint32(21, true);
      return { type: 'webp', width: 1 + (bits & 0x3fff), height: 1 + ((bits >>> 14) & 0x3fff) };
    }
    if (kind === 'VP8 ') {
      return { type: 'webp', width: view.getUint16(26, true) & 0x3fff, height: view.getUint16(28, true) & 0x3fff };
    }
    return { type: 'webp', width: 0, height: 0 };
  }

  return null;
}

/**
 * Whether the file holds the whole picture. Browsers open a cut-off file (a stopped download, a full memory card) and
 * leave the missing part blank, which must not go unnoticed on a receipt.
 */
export function isCompleteImage(b: Uint8Array, type: ImageHeader['type']): boolean {
  if (type === 'webp') return new DataView(b.buffer, b.byteOffset, b.byteLength).getUint32(4, true) + 8 <= b.length;
  // The end mark is searched from the back, because phones may add a short video or other data after the picture.
  if (type === 'png') {
    for (let i = b.length - 4; i > 8; i--) {
      if (b[i] === 0x49 && b[i + 1] === 0x45 && b[i + 2] === 0x4e && b[i + 3] === 0x44) return true; // "IEND"
    }
    return false;
  }
  // JPEG: an end mark (FF D9) after the start of the picture data (FF DA). The small preview some phones store in
  // the header has its own end mark, before that point, so the header segments are stepped over.
  let at = 2;
  while (at + 4 < b.length && b[at] === 0xff && b[at + 1] !== 0xda) {
    at += b[at + 1] === 0xff ? 1 : 2 + ((b[at + 2] << 8) | b[at + 3]);
  }
  for (let i = b.length - 2; i > at; i--) {
    if (b[i] === 0xff && b[i + 1] === 0xd9) return true;
  }
  return false;
}

/** The size a photo is saved at: same shape, never enlarged. */
export function outputSize(width: number, height: number): { width: number; height: number } {
  const scale = Math.min(1, Math.sqrt(OUTPUT_MAX_PIXELS / (width * height)), OUTPUT_MAX_EDGE / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

/** A long scrolling screenshot: on one A4 page its text would be too small to read. */
export const isVeryTall = (photo: { width: number; height: number }) => photo.height > photo.width * 3;

/**
 * Opens one chosen file and draws it, upright, into a new smaller JPEG on this device. Only the picture is drawn, so
 * the location, camera details and anything else stored inside the original file are left behind.
 * Throws EvidencePhotoError. Call it for one file at a time.
 */
export async function preparePhoto(file: File): Promise<EvidencePhoto> {
  let header: ImageHeader | null;
  try {
    header = readImageHeader(new Uint8Array(await file.slice(0, 1024 * 1024).arrayBuffer()));
  } catch {
    throw new EvidencePhotoError('open'); // moved, deleted or not readable
  }
  if (!header) throw new EvidencePhotoError(file.size === 0 ? 'open' : 'type');
  if (file.size > MAX_PHOTO_MB * 1024 * 1024 || header.width * header.height > MAX_PHOTO_MEGAPIXELS * 1_000_000) {
    throw new EvidencePhotoError('size');
  }
  const complete = await file.arrayBuffer().then(
    (all) => isCompleteImage(new Uint8Array(all), header.type),
    () => false
  );
  if (!complete) throw new EvidencePhotoError('open');

  const source = URL.createObjectURL(file);
  const image = new Image();
  const canvas = document.createElement('canvas');
  try {
    image.src = source;
    await image.decode(); // rejects for a damaged file
    const size = outputSize(image.naturalWidth, image.naturalHeight); // already turned upright by the browser
    canvas.width = size.width;
    canvas.height = size.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no canvas');
    ctx.fillStyle = '#ffffff'; // behind transparent PNG and WebP
    ctx.fillRect(0, 0, size.width, size.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, size.width, size.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', OUTPUT_QUALITY));
    if (!blob) throw new Error('no image');
    return { id: crypto.randomUUID(), label: '', transactionId: '', blob, url: URL.createObjectURL(blob), ...size };
  } catch {
    throw new EvidencePhotoError('open');
  } finally {
    // Give the memory back before the next photo is opened.
    canvas.width = canvas.height = 0;
    image.removeAttribute('src');
    URL.revokeObjectURL(source);
  }
}
