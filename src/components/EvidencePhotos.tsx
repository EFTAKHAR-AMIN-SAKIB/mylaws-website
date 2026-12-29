'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowDown, ArrowUp, Camera, ImagePlus, Loader2, ShieldCheck, Trash2 } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import {
  EVIDENCE_ACCEPT,
  EvidencePhotoError,
  isVeryTall,
  MAX_EVIDENCE_PHOTOS,
  MAX_LABEL_LENGTH,
  MAX_PHOTO_MB,
  MAX_PHOTO_MEGAPIXELS,
  MAX_TRANSACTION_ID_LENGTH,
  preparePhoto,
  type EvidencePhoto,
  type EvidenceProblem,
} from '@/lib/evidence';
import { EVIDENCE_HINTS } from '@/lib/evidenceHints';
import type { DocumentType } from '@/types/contracts';

interface Notice {
  problem: EvidenceProblem | 'limit';
  /** The person's own name for the file, shown on screen only. */
  fileName?: string;
}

interface Props {
  /** The chosen application: it decides which photos are suggested. */
  docType: DocumentType;
  /** Its number among the form's steps. */
  step: number;
  photos: EvidencePhoto[];
  /** Called with an updater, like a state setter: photos are added one by one while others may be edited. */
  onChange: (update: (photos: EvidencePhoto[]) => EvidencePhoto[]) => void;
  busy: boolean;
  onBusyChange: (busy: boolean) => void;
}

/**
 * The evidence photos of a draft: add, label, reorder and remove. Photos are kept in this page's memory only; nothing
 * is uploaded or stored.
 */
export function EvidencePhotos({ docType, step, photos, onChange, busy, onBusyChange }: Props) {
  const { t, num } = useApp();
  const hint = EVIDENCE_HINTS[docType];
  const [notices, setNotices] = useState<Notice[]>([]);
  const [progress, setProgress] = useState({ at: 0, of: 0 });
  const mounted = useRef(true);
  const latest = useRef(photos);
  latest.current = photos;

  // Leaving the page frees the photos.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      latest.current.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, []);

  const addFiles = async (files: File[]) => {
    if (busy || files.length === 0) return;
    const accepted = files.slice(0, MAX_EVIDENCE_PHOTOS - photos.length);
    setNotices(accepted.length < files.length ? [{ problem: 'limit' }] : []);
    onBusyChange(true);
    // One at a time: several full-size photos open at once can crash the browser on a budget phone.
    for (const [i, file] of accepted.entries()) {
      setProgress({ at: i + 1, of: accepted.length });
      try {
        const photo = await preparePhoto(file);
        if (!mounted.current) {
          URL.revokeObjectURL(photo.url);
          return;
        }
        onChange((prev) => [...prev, photo]);
      } catch (err) {
        if (!mounted.current) return;
        const problem = err instanceof EvidencePhotoError ? err.problem : 'open';
        setNotices((prev) => [...prev, { problem, fileName: file.name }]);
      }
    }
    onBusyChange(false);
  };

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = ''; // so the same photo can be chosen again after removing it
    void addFiles(files);
  };

  const edit = (id: string, change: Partial<Pick<EvidencePhoto, 'label' | 'transactionId'>>) =>
    onChange((prev) => prev.map((p) => (p.id === id ? { ...p, ...change } : p)));

  const move = (index: number, by: -1 | 1) =>
    onChange((prev) => {
      const next = [...prev];
      [next[index], next[index + by]] = [next[index + by], next[index]];
      return next;
    });

  const remove = (photo: EvidencePhoto) => {
    onChange((prev) => prev.filter((p) => p.id !== photo.id));
    URL.revokeObjectURL(photo.url);
  };

  const noticeText = ({ problem }: Notice): string => {
    switch (problem) {
      case 'limit':
        return t(
          num(`সর্বোচ্চ ${MAX_EVIDENCE_PHOTOS}টি ছবি দেওয়া যায়। বাকিগুলো যোগ হয়নি।`),
          `You can add up to ${MAX_EVIDENCE_PHOTOS} photos. The rest were not added.`
        );
      case 'type':
        return t(
          'এই ধরনের ফাইল নেওয়া যায় না। JPG, PNG বা WebP ছবি দিন।',
          'This type of file cannot be added. Choose a JPG, PNG or WebP photo.'
        );
      case 'size':
        return t(
          num(`ছবিটি খুব বড়। ${MAX_PHOTO_MB} MB ও ${MAX_PHOTO_MEGAPIXELS} মেগাপিক্সেলের কম ছবি দিন, অথবা ছবিটির স্ক্রিনশট দিন।`),
          `This photo is too large. Choose one under ${MAX_PHOTO_MB} MB and ${MAX_PHOTO_MEGAPIXELS} megapixels, or use a screenshot of it.`
        );
      default:
        return t(
          'ছবিটি খোলা যায়নি। ফাইলটি নষ্ট হতে পারে। আবার চেষ্টা করুন বা অন্য ছবি দিন।',
          'This photo could not be opened. The file may be damaged. Try again or choose another photo.'
        );
    }
  };

  const full = photos.length >= MAX_EVIDENCE_PHOTOS;
  const disabled = busy || full;
  const inputClass =
    'w-full text-xs rounded-xl border border-border-light bg-surface-light p-2.5 text-primary-light focus:bg-surface-cardLight focus:border-accent-light focus:ring-1 focus:ring-accent-light/30 transition-all outline-none';
  const iconButtonClass =
    'h-10 w-10 inline-flex items-center justify-center rounded-xl border border-border-light bg-surface-light text-secondary-light hover:text-primary-light hover:border-accent-light/40 disabled:opacity-40 disabled:cursor-default transition-all cursor-pointer';
  const addButtonClass = `flex-1 min-h-11 px-3 py-2.5 rounded-xl border border-accent-light/35 bg-surface-light text-accent-light text-xs font-semibold flex items-center justify-center gap-1.5 transition-all focus-within:ring-2 focus-within:ring-accent-light/40 ${
    disabled ? 'opacity-50' : 'cursor-pointer hover:border-accent-light active-press'
  }`;

  return (
    <section
      data-html2canvas-ignore
      aria-labelledby="evidence-title"
      className="p-4 sm:p-5 rounded-2xl border border-border-light bg-surface-cardLight shadow-xs space-y-3.5"
    >
      <div className="flex items-center gap-2 border-b border-border-light/70 pb-2.5">
        <div className="h-6 w-6 rounded-lg bg-accent-light/10 text-accent-light flex items-center justify-center shrink-0">
          <ImagePlus className="h-3.5 w-3.5" />
        </div>
        <h3 id="evidence-title" className="font-anek font-bold text-xs sm:text-sm text-primary-light">
          {t(num(`${step}. প্রমাণের ছবি (ঐচ্ছিক)`), `${step}. Evidence Photos (optional)`)}
        </h3>
        <span className="ml-auto text-xs text-secondary-light font-hind shrink-0">
          {num(`${photos.length}/${MAX_EVIDENCE_PHOTOS}`)}
        </span>
      </div>

      <div className="text-xs font-hind leading-relaxed space-y-2">
        <p id="evidence-examples" className="font-semibold text-primary-light">
          {t('এই আবেদনে যেসব ছবি কাজে লাগতে পারে:', 'Photos that can help with this application:')}
        </p>
        <ul aria-labelledby="evidence-examples" className="list-disc pl-4 space-y-1 text-secondary-light marker:text-accent-light">
          {hint.examples.map((example) => (
            <li key={example.en}>{t(example.bn, example.en)}</li>
          ))}
        </ul>
        <p className="text-secondary-light">
          {t(
            'এগুলোর মধ্যে যা আপনার কাছে আছে, তার ছবি দিন। আবেদনের পরে প্রতিটি ছবি আলাদা পাতায় বসবে, আর ছবির নাম সংযুক্ত কাগজপত্রের তালিকায় নিজে থেকেই উঠবে।',
            'Add photos of the ones you have. Each photo gets its own page after the application, and its name is added to the attachment list for you.'
          )}
        </p>
      </div>

      {photos.length > 0 && (
        <ol className="space-y-3">
          {photos.map((photo, i) => {
            const name = t(num(`সংযুক্তি ${i + 1}`), `Attachment ${i + 1}`);
            return (
              <li key={photo.id} className="p-3 rounded-xl border border-border-light bg-surface-light/60 space-y-3">
                <div className="flex gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.url}
                    alt={photo.label || name}
                    className="h-24 w-20 shrink-0 rounded-lg border border-border-light bg-white object-contain"
                  />
                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="space-y-1">
                      <label htmlFor={`evidence-label-${photo.id}`} className="block text-xs font-medium text-secondary-light font-hind">
                        {t(`${name}: কীসের ছবি?`, `${name}: what is it?`)}
                      </label>
                      <input
                        id={`evidence-label-${photo.id}`}
                        type="text"
                        value={photo.label}
                        maxLength={MAX_LABEL_LENGTH}
                        onChange={(e) => edit(photo.id, { label: e.target.value })}
                        placeholder={t(`যেমন: ${hint.label}`, `e.g. ${hint.label}`)}
                        className={inputClass}
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor={`evidence-trx-${photo.id}`} className="block text-xs font-medium text-secondary-light font-hind">
                        {t('লেনদেন নম্বর / TrxID (যদি থাকে)', 'Transaction ID / TrxID (if any)')}
                      </label>
                      <input
                        id={`evidence-trx-${photo.id}`}
                        type="text"
                        value={photo.transactionId}
                        maxLength={MAX_TRANSACTION_ID_LENGTH}
                        autoComplete="off"
                        autoCapitalize="characters"
                        spellCheck={false}
                        onChange={(e) => edit(photo.id, { transactionId: e.target.value })}
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>

                {isVeryTall(photo) && (
                  <p className="text-xs text-secondary-light font-hind leading-relaxed">
                    {t(
                      'ছবিটি খুব লম্বা, তাই এক পাতায় লেখা ছোট দেখাবে। কয়েকটি ছোট স্ক্রিনশটে ভাগ করে দিলে পড়া সহজ হবে।',
                      'This picture is very tall, so its text will look small on one page. Several shorter screenshots are easier to read.'
                    )}
                  </p>
                )}

                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                    aria-label={t(`${name} উপরে নিন`, `Move ${name} up`)}
                    className={iconButtonClass}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={i === photos.length - 1}
                    onClick={() => move(i, 1)}
                    aria-label={t(`${name} নিচে নিন`, `Move ${name} down`)}
                    className={iconButtonClass}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(photo)}
                    aria-label={t(`${name} বাদ দিন`, `Remove ${name}`)}
                    className={`${iconButtonClass} w-auto gap-1.5 px-3 text-xs font-medium`}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>{t('বাদ দিন', 'Remove')}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {notices.length > 0 && (
        <div role="alert" className="p-3 rounded-xl border border-red-200 bg-red-50 text-red-800 text-xs font-hind flex items-start gap-2">
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
          <ul className="flex-1 min-w-0 space-y-1.5">
            {notices.map((notice, i) => (
              <li key={i} className="leading-relaxed">
                {notice.fileName && <strong className="block truncate font-semibold">{notice.fileName}</strong>}
                {noticeText(notice)}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setNotices([])}
            className="text-red-600 hover:text-red-900 text-xs font-bold px-2 py-0.5 rounded cursor-pointer"
            aria-label={t('বন্ধ করুন', 'Dismiss error')}
          >
            ✕
          </button>
        </div>
      )}

      <div className="flex gap-2">
        {/* Phones only: some Android versions open the gallery without offering the camera. This opens the phone's own
            camera app, not a live camera in the page, so the site's camera policy still holds. */}
        <label className={`${addButtonClass} hidden [@media(pointer:coarse)]:flex`}>
          <Camera className="h-4 w-4 shrink-0" />
          <span>{t('ছবি তুলুন', 'Take a photo')}</span>
          <input type="file" accept={EVIDENCE_ACCEPT} capture="environment" disabled={disabled} onChange={pick} className="sr-only" />
        </label>
        <label className={addButtonClass}>
          {busy ? <Loader2 className="h-4 w-4 shrink-0 animate-spin" /> : <ImagePlus className="h-4 w-4 shrink-0" />}
          <span role="status">
            {busy
              ? t(num(`ছবি তৈরি হচ্ছে ${progress.at}/${progress.of}`), `Preparing photo ${progress.at}/${progress.of}`)
              : full
              ? t(num(`${MAX_EVIDENCE_PHOTOS}টি ছবি হয়েছে`), `${MAX_EVIDENCE_PHOTOS} photos added`)
              : t('ছবি বেছে নিন', 'Choose photos')}
          </span>
          <input type="file" accept={EVIDENCE_ACCEPT} multiple disabled={disabled} onChange={pick} className="sr-only" data-testid="evidence-input" />
        </label>
      </div>

      <div className="flex items-start gap-2 text-xs text-secondary-light font-hind leading-relaxed">
        <ShieldCheck className="h-4 w-4 text-accent-light shrink-0 mt-0.5" />
        <p>
          {t(
            'ছবি কোথাও আপলোড হয় না, আপনার ফোন বা কম্পিউটারেই থাকে। পাতাটি বন্ধ বা রিফ্রেশ করলে এখান থেকে মুছে যাবে। মূল কাগজ, জিনিস ও আসল ছবি নিজের কাছে রেখে দিন, পরে দেখাতে হতে পারে।',
            'Photos are not uploaded. They stay on your phone or computer, and are cleared from this page when you close or refresh it. Keep the original papers, items and photos; you may have to show them later.'
          )}
        </p>
      </div>
    </section>
  );
}
