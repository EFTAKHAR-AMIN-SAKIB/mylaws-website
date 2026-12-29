
import type { jsPDF as JsPdf } from 'jspdf';

export interface PdfExportOptions {
  fileName?: string;
  elementId?: string;
  isFinal?: boolean;
}

/** A photo that gets its own page after the draft, under its caption. */
export interface PdfPhotoPage {
  caption: string;
  /** A JPEG. */
  blob: Blob;
  width: number;
  height: number;
}

// Standard A4 dimensions in typographic points (72 pt/inch)
const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN_X = 36; // Left and right margins
const MARGIN_Y = 36; // Top and bottom margins
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN_X * 2;
const CONTENT_HEIGHT = PAGE_HEIGHT - MARGIN_Y * 2;

const RENDER_SCALE = 2;
/**
 * Blank rows that count as the space between two lines. The space between lines is about 20 px at this scale; the
 * gap between a letter and the dot below it (র, ড়, য়) is only 2-3 px and must not be taken for one.
 */
const MIN_LINE_GAP = 4 * RENDER_SCALE;

/**
 * Where each page of a tall picture of text ends. A page is at most [pageRows] tall and ends inside a run of at least
 * [minGap] blank rows, so no line of text is cut. Only if the lower half of a page has no such gap is it cut at full
 * height. [blank] has one entry per row: 1 for a row with nothing on it.
 */
export function findPageEnds(blank: ArrayLike<number>, pageRows: number, minGap: number): number[] {
  const ends: number[] = [];
  let start = 0;
  while (blank.length - start > pageRows) {
    const limit = start + pageRows;
    let end = limit;
    let run = 0;
    for (let y = limit - 1; y >= start + pageRows / 2; y--) {
      run = blank[y] ? run + 1 : 0;
      if (run === minGap) {
        end = y + Math.ceil(minGap / 2);
        break;
      }
    }
    ends.push(end);
    start = end;
  }
  ends.push(blank.length);
  return ends;
}

/** One entry per canvas row, 1 when the row is blank. The empty rows after the last line are left out. */
function readBlankRows(canvas: HTMLCanvasElement): Uint8Array {
  const { width, height } = canvas;
  const blank = new Uint8Array(height).fill(1);
  const ctx = canvas.getContext('2d');
  if (!ctx) return blank;
  let lastInk = height - 1;
  const strip = 256; // read a little at a time to keep memory low
  for (let top = 0; top < height; top += strip) {
    const rows = Math.min(strip, height - top);
    const { data } = ctx.getImageData(0, top, width, rows);
    for (let y = 0; y < rows; y++) {
      const from = y * width * 4;
      for (let i = from; i < from + width * 4; i += 4) {
        if (data[i] < 235 || data[i + 1] < 235 || data[i + 2] < 235) {
          blank[top + y] = 0;
          lastInk = top + y;
          break;
        }
      }
    }
  }
  return blank.subarray(0, Math.min(height, lastInk + 1 + MIN_LINE_GAP));
}

/** Splits [text] into lines no wider than [maxWidth]; a single word that is too long is broken between letters. */
export function wrapText(text: string, maxWidth: number, measure: (s: string) => number): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const joined = line ? `${line} ${word}` : word;
    if (measure(joined) <= maxWidth) {
      line = joined;
      continue;
    }
    if (line) lines.push(line);
    line = '';
    for (const { segment } of new Intl.Segmenter('bn', { granularity: 'grapheme' }).segment(word)) {
      if (line && measure(line + segment) > maxWidth) {
        lines.push(line);
        line = '';
      }
      line += segment;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Draws a caption with the browser's own text engine: jsPDF's fonts have no Bangla. */
async function drawCaption(caption: string, fontFamily: string): Promise<{ jpeg: string; height: number }> {
  const scale = 3;
  const lineHeight = 21;
  const font = `600 ${12.5 * scale}px ${fontFamily}`;
  await document.fonts?.load(font, caption);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is not available');
  ctx.font = font;
  const lines = wrapText(caption, CONTENT_WIDTH * scale, (s) => ctx.measureText(s).width);
  const height = lines.length * lineHeight;
  canvas.width = Math.round(CONTENT_WIDTH * scale);
  canvas.height = height * scale;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.font = font; // resizing the canvas resets it
  ctx.fillStyle = '#111827';
  lines.forEach((line, i) => ctx.fillText(line, 0, (i + 0.7) * lineHeight * scale));
  const jpeg = canvas.toDataURL('image/jpeg', 0.96);
  canvas.width = canvas.height = 0;
  return { jpeg, height };
}

/** Where a photo goes under a caption of [captionHeight]: as large as fits, same shape, centred. */
export function placePhoto(width: number, height: number, captionHeight: number) {
  const top = MARGIN_Y + captionHeight + 10;
  // A small picture is enlarged to at most 1 pt per pixel (72 dots per inch).
  const scale = Math.min(CONTENT_WIDTH / width, (PAGE_HEIGHT - MARGIN_Y - top) / height, 1);
  return { x: (PAGE_WIDTH - width * scale) / 2, y: top, width: width * scale, height: height * scale };
}

function drawFooter(pdf: JsPdf, pageNumber: number, totalPages: number, isFinal: boolean) {
  if (isFinal && totalPages <= 1) return;
  // Official A4 running footer
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor(140, 140, 140);
  const label = isFinal ? `Page ${pageNumber}` : `MyLaws Legal Draft • Page ${pageNumber}`;
  pdf.text(label, PAGE_WIDTH / 2, PAGE_HEIGHT - 18, { align: 'center' });
}

/**
 * Exports a DOM element containing Bangla text to a clean, multi-page A4 PDF.
 * Uses html2canvas for high-fidelity native browser complex text shaping (conjuncts/diacritics),
 * then builds an authentic A4 PDF document, breaking pages between lines of text, with clean margins.
 * [photos] follow the draft, one page each. They are added directly, not through html2canvas: one very long canvas
 * can fail on iPhones. Photos shown inside [element] must carry data-html2canvas-ignore.
 */
export async function exportElementToA4Pdf(
  element: HTMLElement,
  fileName = 'MyLaws_Bangla_Draft.pdf',
  photos: readonly PdfPhotoPage[] = [],
  options?: { isFinal?: boolean }
): Promise<void> {
  const isFinal = Boolean(options?.isFinal);
  // Loaded on demand: these libraries are about 530 kB and only this export needs them.
  const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
    import('jspdf'),
    import('html2canvas'),
  ]);

  // Wait for all web fonts to load so Bengali ligatures & glyphs render without broken conjuncts
  if (typeof document !== 'undefined' && document.fonts) {
    await document.fonts.ready;
  }

  // Render high-DPI canvas (scale: 2 for 300+ DPI razor-sharp print quality)
  const canvas = await html2canvas(element, {
    scale: RENDER_SCALE,
    useCORS: true,
    logging: false,
    backgroundColor: '#ffffff',
    windowWidth: 800, // Fixed baseline width for consistent layout across mobile/desktop
    onclone: (_clonedDoc, clonedElement) => {
      // Remove any decorative watermark, seal, or screen-only action elements
      const noPrintEls = clonedElement.querySelectorAll('.no-print');
      noPrintEls.forEach((el) => el.remove());

      // Strip web card artifacts: remove rounded borders, web shadows, and arbitrary container bounds
      clonedElement.style.boxShadow = 'none';
      clonedElement.style.border = 'none';
      clonedElement.style.borderRadius = '0px';
      clonedElement.style.width = '750px';
      clonedElement.style.minHeight = 'auto';
      clonedElement.style.padding = '36px 44px';
      clonedElement.style.backgroundColor = '#ffffff';
      clonedElement.style.color = '#111827';
      clonedElement.style.overflow = 'visible';
    },
  });

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
    compress: true,
  });

  // Calculate proportional height per A4 page in canvas pixel units
  const pageHeightInCanvas = Math.floor(canvas.width * (CONTENT_HEIGHT / CONTENT_WIDTH));
  let currentY = 0;
  let pageNumber = 1;

  // Slices the canvas into independent pages, always at a blank gap so no line of text is cut in half
  const pageEnds = findPageEnds(readBlankRows(canvas), pageHeightInCanvas, MIN_LINE_GAP);
  const totalPages = pageEnds.length + photos.length;
  for (const pageEnd of pageEnds) {
    if (pageNumber > 1) {
      pdf.addPage('a4', 'portrait');
    }

    const sliceHeight = pageEnd - currentY;

    // Create an in-memory canvas for the exact page slice
    const pageCanvas = document.createElement('canvas');
    pageCanvas.width = canvas.width;
    pageCanvas.height = sliceHeight;
    const ctx = pageCanvas.getContext('2d');

    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      ctx.drawImage(
        canvas,
        0, currentY, canvas.width, sliceHeight, // Source sub-rect
        0, 0, canvas.width, sliceHeight          // Destination rect
      );
    }

    const pageImgData = pageCanvas.toDataURL('image/jpeg', 0.96);
    const destHeight = (sliceHeight * CONTENT_WIDTH) / canvas.width;

    // Place the page slice with uniform margins
    pdf.addImage(pageImgData, 'JPEG', MARGIN_X, MARGIN_Y, CONTENT_WIDTH, destHeight, undefined, 'FAST');
    drawFooter(pdf, pageNumber, totalPages, isFinal);

    currentY = pageEnd;
    pageNumber++;
  }
  canvas.width = canvas.height = 0; // free the memory before the photos

  const { fontFamily } = getComputedStyle(element);
  for (const photo of photos) {
    pdf.addPage('a4', 'portrait');
    const caption = await drawCaption(photo.caption, fontFamily);
    pdf.addImage(caption.jpeg, 'JPEG', MARGIN_X, MARGIN_Y, CONTENT_WIDTH, caption.height);
    const box = placePhoto(photo.width, photo.height, caption.height);
    pdf.addImage(new Uint8Array(await photo.blob.arrayBuffer()), 'JPEG', box.x, box.y, box.width, box.height);
    drawFooter(pdf, pageNumber, totalPages, isFinal);
    pageNumber++;
  }

  pdf.save(fileName);
}
