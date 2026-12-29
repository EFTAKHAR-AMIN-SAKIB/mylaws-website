/**
 * Evidence pack of the Draft page: the attachment list names exactly the photos added (plus what the person typed),
 * in every template; the checks on a chosen file; and PDF pages that never cut a line of text.
 */
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import { DRAFT_CATALOG, getActiveDraftFields, prepareDraftDocument } from '@/lib/drafts';
import { attachmentsText, evidenceCaption, isCompleteImage, MAX_LABEL_LENGTH, outputSize, readImageHeader, isVeryTall } from '@/lib/evidence';
import { EVIDENCE_HINTS } from '@/lib/evidenceHints';
import { findPageEnds, placePhoto, wrapText } from '@/lib/pdf';
import type { DocumentType, DraftFacts } from '@/types/contracts';

const receipt = { label: 'ক্রয়ের রসিদ', transactionId: '9F7A2K' };
const chat = { label: 'চ্যাটের স্ক্রিনশট', transactionId: '' };

const facts = (attachments: string): DraftFacts => ({
  fields: [{ fieldId: 'attachments', value: attachments, status: attachments ? 'user_confirmed' : 'unknown', provenance: 'user_editor' }],
});
const draftText = (type: DocumentType, attachments: string) =>
  prepareDraftDocument(type, facts(attachments), 'd1').paragraphs.join('\n\n');

describe('attachment list', () => {
  it('names a photo by number, label and transaction ID', () => {
    expect(evidenceCaption(0, { label: 'ক্রয়ের রসিদ', transactionId: '' })).toBe('সংযুক্তি ১: ক্রয়ের রসিদ');
    expect(evidenceCaption(1, receipt)).toBe('সংযুক্তি ২: ক্রয়ের রসিদ (লেনদেন নম্বর: 9F7A2K)');
  });

  it('calls a photo without a label a photo, and never says what it might show', () => {
    expect(evidenceCaption(2, { label: '  ', transactionId: ' ' })).toBe('সংযুক্তি ৩: ছবি');
  });

  it('keeps a caption on one line of the list', () => {
    expect(evidenceCaption(0, { label: ' ক্রয়ের \n রসিদ ', transactionId: ' 9F \t 7A ' })).toBe('সংযুক্তি ১: ক্রয়ের রসিদ (লেনদেন নম্বর: 9F 7A)');
  });

  it('lists the photos in their order, then what the person typed', () => {
    expect(attachmentsText(' জাতীয় পরিচয়পত্রের অনুলিপি\n', [chat, receipt])).toBe(
      'সংযুক্তি ১: চ্যাটের স্ক্রিনশট\nসংযুক্তি ২: ক্রয়ের রসিদ (লেনদেন নম্বর: 9F7A2K)\nজাতীয় পরিচয়পত্রের অনুলিপি'
    );
  });

  it('is the typed text, unchanged, when there are no photos', () => {
    expect(attachmentsText('', [])).toBe('');
    expect(attachmentsText(' দুটি রসিদ \n', [])).toBe(' দুটি রসিদ \n');
  });
});

describe('every draft template with evidence', () => {
  const papersOf = (id: DocumentType, values: Record<string, string> = {}) =>
    getActiveDraftFields(id, values).find((f) => f.key.startsWith('papers'))!;

  it.each(DRAFT_CATALOG.map((d) => d.id))('%s: says nothing about evidence that was not given', (id) => {
    const text = draftText(id, '');
    expect(text).not.toMatch(/সংযুক্ত|সংযুক্তি|প্রমাণপত্র|যদি থাকে|প্রযোজ্য ক্ষেত্রে\)/);
  });

  it.each(DRAFT_CATALOG.map((d) => d.id))('%s: photos are named in the list and mentioned in the body', (id) => {
    const before = prepareDraftDocument(id, facts(''), 'd1');
    const after = prepareDraftDocument(id, facts(attachmentsText('পণ্যের মোড়ক', [receipt, chat])), 'd1');
    const lists = after.paragraphs.filter((p) => p.includes('সংযুক্তি ১'));
    expect(lists).toHaveLength(1);
    expect(lists[0].split('\n').slice(1)).toEqual([evidenceCaption(0, receipt), evidenceCaption(1, chat), 'পণ্যের মোড়ক']);
    expect(after.paragraphs.filter((p) => p.includes('“অন্যান্য সংযুক্তি”'))).toHaveLength(1);
    expect(after.paragraphs).toHaveLength(before.paragraphs.length + 2);
    expect(after.unresolvedPlaceholders).toEqual(before.unresolvedPlaceholders); // evidence never completes or blocks a draft
  });

  it.each(DRAFT_CATALOG.map((d) => d.id))('%s: exactly the ticked papers appear', (id) => {
    const papers = papersOf(id);
    const [ticked, ...rest] = papers.options;
    const text = prepareDraftDocument(
      id,
      { fields: [{ fieldId: papers.key, value: ticked.id, status: 'user_confirmed', provenance: 'user_editor' }] },
      'd1'
    ).paragraphs.join('\n');
    const mentions = (s: string) => s.split(ticked.bn).length - 1;
    expect(mentions(text) - mentions(draftText(id, ''))).toBe(2); // once in the body, once in the list
    for (const o of rest) expect(text, o.id).not.toContain(o.bn);
  });

  it('drops the answers of a GD kind the person switched away from', () => {
    const fields = Object.entries({ gdKind: 'threat', phoneImei1: '356938035643809', papersGdMobile: 'box' }).map(([fieldId, value]) => ({
      fieldId, value, status: 'user_confirmed' as const, provenance: 'user_editor',
    }));
    expect(prepareDraftDocument('gd', { fields }, 'd1').paragraphs.join('\n')).not.toMatch(/IMEI|সংযুক্ত/);
  });
});

describe('suggested photos', () => {
  it('every application has its own suggestions, in both languages', () => {
    expect(Object.keys(EVIDENCE_HINTS).sort()).toEqual(DRAFT_CATALOG.map((d) => d.id).sort());
    const lists = Object.values(EVIDENCE_HINTS).map((h) => h.examples.map((e) => e.bn).join('|'));
    expect(new Set(lists).size).toBe(lists.length);
    for (const [id, { examples, label }] of Object.entries(EVIDENCE_HINTS)) {
      expect(examples.length, id).toBeGreaterThanOrEqual(2);
      expect(examples.length, id).toBeLessThanOrEqual(6);
      for (const { bn, en } of examples) {
        expect(bn, id).toMatch(/[\u0980-\u09FF]/);
        expect(en, id).toMatch(/^[\x20-\x7E]+$/);
      }
      expect(label.length, id).toBeLessThanOrEqual(MAX_LABEL_LENGTH);
    }
  });

  it('suggests photos of goods only for a consumer complaint', () => {
    const text = (id: DocumentType) => EVIDENCE_HINTS[id].examples.map((e) => e.bn).join(' ');
    expect(text('dncrp')).toContain('পণ্যের ছবি');
    expect(text('gd')).toContain('হুমকি');
    expect(text('dife')).toContain('বেতনের রসিদ');
    for (const { id } of DRAFT_CATALOG) if (id !== 'dncrp') expect(text(id), id).not.toContain('পণ্য');
  });
});

describe('chosen files', () => {
  const bytes = (...parts: Array<string | number[]>) =>
    new Uint8Array(parts.flatMap((p) => (typeof p === 'string' ? [...p].map((c) => c.charCodeAt(0)) : p)));

  it('reads the real type and size of JPG, PNG and WebP', () => {
    const exif = [0xff, 0xe1, 0x00, 0x04, 0x00, 0x00];
    const huffman = [0xff, 0xc4, 0x00, 0x03, 0x00];
    const sof = [0xff, 0xc2, 0x00, 0x11, 0x08, 0x0f, 0xc0, 0x0b, 0xd0, 0x03, 0, 0, 0];
    expect(readImageHeader(bytes([0xff, 0xd8], exif, huffman, sof))).toEqual({ type: 'jpeg', width: 3024, height: 4032 });
    expect(readImageHeader(bytes([0x89], 'PNG\r\n', [0x1a, 0x0a, 0, 0, 0, 13], 'IHDR', [0, 0, 4, 56, 0, 0, 9, 96]))).toEqual({
      type: 'png', width: 1080, height: 2400,
    });
    expect(readImageHeader(bytes('RIFF', [0, 0, 0, 0], 'WEBPVP8X', [10, 0, 0, 0, 0, 0, 0, 0, 55, 4, 0, 95, 9, 0]))).toEqual({
      type: 'webp', width: 1080, height: 2400,
    });
  });

  it('refuses other files whatever their name says', () => {
    expect(readImageHeader(bytes('%PDF-1.7 and more text to fill the header'))).toBeNull();
    expect(readImageHeader(bytes([0, 0, 0, 24], 'ftypheic', [0, 0, 0, 0], 'mif1heic and more'))).toBeNull();
    expect(readImageHeader(bytes('GIF89a', [1, 0, 1, 0]))).toBeNull();
    expect(readImageHeader(new Uint8Array())).toBeNull();
  });

  it('does not loop or throw on a JPEG header cut anywhere', () => {
    const full = bytes([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 1, 2, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x00, 0x10, 0x00, 0x20, 3, 0]);
    for (let n = 3; n <= full.length; n++) expect(readImageHeader(full.subarray(0, n))?.type).toBe('jpeg');
  });

  it('notices a file that was cut off, but allows data after the picture', () => {
    // A header segment holding a small preview with its own end mark, then the picture data.
    const start = [0xff, 0xd8, 0xff, 0xe1, 0x00, 0x08, 0xff, 0xd8, 0x01, 0xff, 0xd9, 0x00, 0xff, 0xda, 0x00, 0x02, 0x11, 0x22];
    expect(isCompleteImage(bytes(start), 'jpeg')).toBe(false);
    expect(isCompleteImage(bytes(start, [0xff, 0xd9]), 'jpeg')).toBe(true);
    expect(isCompleteImage(bytes(start, [0xff, 0xd9], 'a short video after the photo'), 'jpeg')).toBe(true);
    const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    expect(isCompleteImage(bytes(png, 'IDAT data'), 'png')).toBe(false);
    expect(isCompleteImage(bytes(png, 'IDAT data', [0, 0, 0, 0], 'IEND', [1, 2, 3, 4]), 'png')).toBe(true);
    expect(isCompleteImage(bytes('RIFF', [10, 0, 0, 0], 'WEBPVP8 '), 'webp')).toBe(false);
    expect(isCompleteImage(bytes('RIFF', [8, 0, 0, 0], 'WEBPVP8 '), 'webp')).toBe(true);
  });

  it('shrinks a photo without changing its shape, and never enlarges it', () => {
    for (const [w, h] of [[4000, 3000], [3000, 4000], [1080, 2400], [1080, 9000], [9000, 1200]]) {
      const out = outputSize(w, h);
      expect(out.width * out.height).toBeLessThanOrEqual(3_210_000);
      expect(Math.max(out.width, out.height)).toBeLessThanOrEqual(4096);
      expect(out.width / out.height).toBeCloseTo(w / h, 1);
    }
    expect(outputSize(1080, 2400)).toEqual({ width: 1080, height: 2400 }); // a screenshot keeps every pixel
    expect(outputSize(300, 200)).toEqual({ width: 300, height: 200 });
    expect(isVeryTall({ width: 1080, height: 2400 })).toBe(false);
    expect(isVeryTall({ width: 1080, height: 9000 })).toBe(true);
  });
});

describe('PDF pages', () => {
  /** Rows of text lines: [ink] rows of letters, then [gap] blank rows. */
  const page = (lines: number, ink: number, gap: number) =>
    Array.from({ length: lines * (ink + gap) }, (_, y) => (y % (ink + gap) < ink ? 0 : 1));

  it('ends every page between two lines, wherever the fixed height falls', () => {
    const rows = page(120, 32, 20);
    for (let pageRows = 900; pageRows < 960; pageRows++) {
      const ends = findPageEnds(rows, pageRows, 8);
      expect(ends.at(-1)).toBe(rows.length);
      let start = 0;
      for (const end of ends) {
        expect(end - start).toBeGreaterThan(0);
        expect(end - start).toBeLessThanOrEqual(pageRows);
        if (end < rows.length) expect([rows[end - 1], rows[end]], `page height ${pageRows}`).toEqual([1, 1]);
        start = end;
      }
    }
  });

  it('does not cut between a letter and the dot below it', () => {
    // 28 rows of letter, 3 blank, 3 rows of dot (as in র), then the space between lines.
    const line = [...Array(28).fill(0), ...Array(3).fill(1), ...Array(3).fill(0), ...Array(20).fill(1)];
    const rows = Array.from({ length: 60 }, () => line).flat();
    for (let pageRows = 700; pageRows < 760; pageRows++) {
      for (const end of findPageEnds(rows, pageRows, 8).slice(0, -1)) expect(end % line.length).toBeGreaterThan(34);
    }
  });

  it('keeps a short draft on one page and still ends when there is no gap at all', () => {
    expect(findPageEnds(page(10, 32, 20), 1000, 8)).toEqual([520]);
    expect(findPageEnds(new Array(2500).fill(0), 1000, 8)).toEqual([1000, 2000, 2500]);
  });

  it('places photos inside the margins, upright shape kept', () => {
    for (const [w, h] of [[1549, 2066], [2066, 1549], [1080, 2400], [553, 4096], [200, 100]]) {
      const box = placePhoto(w, h, 42);
      expect(box.width / box.height).toBeCloseTo(w / h, 5);
      expect(box.x).toBeGreaterThanOrEqual(35.99);
      expect(box.x + box.width).toBeLessThanOrEqual(595.28 - 35.99);
      expect(box.y).toBeGreaterThan(36 + 42);
      expect(box.y + box.height).toBeLessThanOrEqual(841.89 - 35.99);
    }
  });

  it('wraps a long caption without losing or splitting a joined letter', () => {
    const measure = (s: string) => [...s].length;
    const text = 'সংযুক্তি ১: নষ্ট পণ্যের ছবি ও দোকানের ক্যাশ মেমো (লেনদেন নম্বর: 9F7A2K)';
    const lines = wrapText(text, 24, measure);
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.join(' ')).toBe(text);
    expect(lines.every((l) => measure(l) <= 24)).toBe(true);
    const long = wrapText('A'.repeat(50), 24, measure);
    expect(long.map((l) => l.length)).toEqual([24, 24, 2]);
  });
});

describe('photos stay on the device', () => {
  const read = (f: string) => fs.readFileSync(path.resolve(__dirname, '..', f), 'utf8');

  it('the evidence code has no upload, storage or logging', () => {
    for (const f of ['src/lib/evidence.ts', 'src/components/EvidencePhotos.tsx', 'src/lib/pdf.ts']) {
      expect(read(f), f).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon|localStorage|sessionStorage|indexedDB|caches\.|console\./);
    }
  });

  it('the page and the privacy policy say so, and nothing promises acceptance', () => {
    const shown = read('src/components/EvidencePhotos.tsx');
    expect(shown).toContain('ছবি কোথাও আপলোড হয় না');
    expect(shown).toContain('Photos are not uploaded');
    expect(read('src/app/privacy/page.tsx')).toContain('Evidence photos:');
    expect(shown + read('src/app/drafts/page.tsx')).not.toMatch(/court[- ]ready|আদালতে গ্রহণযোগ্য|সব (?:সরকারি )?পোর্টাল/i);
  });

  it('the camera stays off (the microphone is only for our own Agent Mode)', () => {
    expect(read('next.config.ts')).toContain('camera=(), microphone=(self), geolocation=()');
  });
});
