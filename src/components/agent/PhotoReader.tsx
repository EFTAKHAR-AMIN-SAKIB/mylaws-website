'use client';

import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { keyNumbers, MAX_LETTER, type Letter } from '@/lib/agent/letter';
import { EvidencePhotoError, MAX_PHOTO_MB, preparePhoto, type EvidencePhoto, type EvidenceProblem } from '@/lib/evidence';
import type { PhotoProblem, useAgentCall } from './useAgentCall';
import s from './agent.module.css';

type Step = { at: 'opening' } | { at: 'look' } | { at: 'reading' } | { at: 'compare'; letter: Letter } | { at: 'stuck'; why: PhotoProblem | EvidenceProblem };

/**
 * One photographed paper, from the chosen file to checked words. Nothing is sent until the person has seen the photo
 * and where it goes, and the agent gets only words they have compared with it. Leaving throws the photo away.
 */
export function PhotoReader({
  file,
  read,
  onUse,
  onRetake,
  onClose,
}: {
  file: File;
  read: ReturnType<typeof useAgentCall>['readPhoto'];
  onUse: (letter: Letter) => void;
  onRetake: () => void;
  onClose: () => void;
}) {
  const { t, num } = useApp();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const stopRef = useRef<AbortController | null>(null);
  const [photo, setPhoto] = useState<EvidencePhoto | null>(null);
  const [step, setStep] = useState<Step>({ at: 'opening' });
  const [text, setText] = useState('');
  const [big, setBig] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  useEffect(() => {
    let mine = true;
    let url = '';
    setPhoto(null);
    setBig(false);
    setStep({ at: 'opening' });
    preparePhoto(file).then(
      (made) => {
        if (!mine) return URL.revokeObjectURL(made.url);
        url = made.url;
        setPhoto(made);
        setStep({ at: 'look' });
      },
      (err) => mine && setStep({ at: 'stuck', why: err instanceof EvidencePhotoError ? err.problem : 'open' })
    );
    return () => {
      mine = false;
      stopRef.current?.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [file]);

  const send = async () => {
    if (!photo) return;
    const stop = new AbortController();
    stopRef.current = stop;
    setStep({ at: 'reading' });
    const got = await read(photo.blob, stop.signal);
    if (stop.signal.aborted) return;
    if ('problem' in got) return setStep({ at: 'stuck', why: got.problem });
    setText(got.text);
    setStep({ at: 'compare', letter: got });
  };

  /** Shows where a number stands in the words, ready to be corrected. */
  const goTo = (number: string) => {
    const at = text.normalize('NFC').indexOf(number);
    textRef.current?.focus();
    if (at >= 0) textRef.current?.setSelectionRange(at, at + number.length);
  };

  const why: Record<PhotoProblem | EvidenceProblem, string> = {
    type: t('এটা ছবি নয়, বা এমন ছবি যা খোলা যায় না। JPG বা PNG ছবি দিন।', 'This is not a picture we can open. Choose a JPG or PNG.'),
    size: t(`ছবিটা অনেক বড়। ${num(String(MAX_PHOTO_MB))} MB-এর ছোট ছবি দিন।`, `The picture is too big. Choose one under ${MAX_PHOTO_MB} MB.`),
    open: t('ছবিটা খোলা যাচ্ছে না। আবার ছবি তুলুন বা অন্য ছবি দিন।', 'The picture cannot be opened. Take it again or choose another.'),
    unreadable: t('লেখা পড়া যায়নি। আলোতে, কাগজের ঠিক উপর থেকে, পুরো কাগজটা রেখে আবার ছবি তুলুন।', 'The words could not be read. Take it again in good light, straight from above, with the whole paper in view.'),
    private_card: t('এটা পরিচয়পত্র বা ব্যাংক কার্ড মনে হচ্ছে। এজেন্টের এটা লাগে না। চিঠি বা নোটিশের ছবি দিন।', 'This looks like an ID or a bank card. The agent does not need it. Choose a photo of a letter or notice.'),
    photo_limit: t('আজ ছবি পড়ার সীমা শেষ। কাগজে কী লেখা আছে, তা লিখে বা মুখে বলুন।', 'You have used today’s photo readings. Type or say what the paper says.'),
    photo_too_big: t('ছবিটা অনেক বড়। কাগজটা কাছে থেকে আবার তুলুন।', 'The picture is too big. Take it again, closer to the paper.'),
    rate_limited: t('খুব তাড়াতাড়ি কয়েকটা ছবি দেওয়া হয়েছে। এক মিনিট পরে আবার চেষ্টা করুন।', 'Too many photos in a short time. Try again in a minute.'),
    session_expired: t('আপনার লগইনের মেয়াদ শেষ। আবার লগইন করুন।', 'Your sign-in has expired. Please sign in again.'),
    agent_not_configured: t('ছবি পড়ার সেবা এখন চালু নেই। কাগজে কী লেখা আছে, তা লিখে বলুন।', 'Photo reading is not switched on now. Type what the paper says.'),
    failed: t('ছবিটা পড়া যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন, বা কাগজের কথা লিখে বলুন।', 'The photo could not be read. Check your internet and try again, or type what the paper says.'),
  };
  const numbers = step.at === 'compare' ? keyNumbers(text) : [];
  const another = (
    <button type="button" className={s.outline} onClick={onRetake}>
      {t('অন্য ছবি দিন', 'Choose another photo')}
    </button>
  );

  return (
    <dialog ref={dialogRef} className={s.photo} aria-labelledby="agent-photo-title" data-testid="agent-photo-reader" onCancel={(e) => e.target === e.currentTarget && onClose()}>
      <div className={s.photoHead}>
        <h2 id="agent-photo-title">{step.at === 'compare' ? t('ছবির সাথে মিলিয়ে দেখুন', 'Compare it with the photo') : t('কাগজের ছবি', 'Photo of a paper')}</h2>
        <button type="button" className={s.fileClose} style={{ display: 'grid' }} onClick={onClose} aria-label={t('বন্ধ করুন', 'Close')}>
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className={s.photoBody} data-wide={Boolean(photo)}>
        {photo && (
          <button type="button" className={s.photoView} data-big={big} onClick={() => setBig((b) => !b)} aria-label={big ? t('ছবি ছোট করুন', 'Make the photo smaller') : t('ছবি বড় করুন', 'Make the photo bigger')}>
            {/* eslint-disable-next-line @next/next/no-img-element -- an object URL of a photo that never leaves memory */}
            <img src={photo.url} alt={t('আপনার তোলা কাগজ', 'The paper you photographed')} />
          </button>
        )}
        <div className={s.photoSide}>
          {(step.at === 'opening' || step.at === 'reading') && (
            <p className={s.working} role="status">
              <span aria-hidden="true" />
              {step.at === 'opening' ? t('ছবি খুলছি…', 'Opening the photo…') : t('লেখাগুলো পড়ছি। কয়েক সেকেন্ড লাগবে…', 'Reading the words. This takes a few seconds…')}
            </p>
          )}
          {step.at === 'look' && (
            <>
              <p>{t('পুরো কাগজটা দেখা যাচ্ছে, আর লেখা পরিষ্কার? তাহলে পড়তে দিন।', 'Is the whole paper in view, and are the words clear? Then have it read.')}</p>
              <p className={s.quiet}>
                {t(
                  'পড়ার জন্য ছবিটা Meta-র AI সেবায় যাবে, কাগজে থাকা নাম-ঠিকানাসহ। তারপর লেখাটা এজেন্টের AI সেবাগুলোতে যায়। MyLaws ছবি বা লেখা জমা রাখে না। পরিচয়পত্র, পাসপোর্ট বা ব্যাংক কার্ডের ছবি দেবেন না।',
                  'To be read, the photo goes to Meta’s AI service, with any names and addresses on it. The words then go to the agent’s AI services. MyLaws keeps neither. Do not send a photo of an ID card, passport or bank card.'
                )}
              </p>
              <div className={s.photoActions}>
                <button type="button" className={s.primary} onClick={() => void send()}>
                  {t('পাঠিয়ে পড়তে দিন', 'Send it to be read')}
                </button>
                {another}
              </div>
            </>
          )}
          {step.at === 'stuck' && (
            <>
              <p role="alert">{why[step.why]}</p>
              <div className={s.photoActions}>
                {photo && step.why === 'failed' && (
                  <button type="button" className={s.primary} onClick={() => void send()}>
                    {t('আবার চেষ্টা করুন', 'Try again')}
                  </button>
                )}
                {another}
              </div>
            </>
          )}
          {step.at === 'compare' && (
            <>
              {numbers.length > 0 && (
                <div role="group" aria-labelledby="agent-photo-numbers">
                  <h3 id="agent-photo-numbers">{t('তারিখ আর টাকার অঙ্ক ঠিক আছে তো?', 'Are the dates and amounts right?')}</h3>
                  <p className={s.quiet}>{t('পড়তে ভুল হতে পারে। ভুল থাকলে চাপ দিয়ে ঠিক করুন।', 'They can be misread. Tap one that is wrong and correct it.')}</p>
                  <div className={s.numbers}>
                    {numbers.map((n) => (
                      <button key={n} type="button" className={s.tap} onClick={() => goTo(n)}>
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <label>
                <h3>{t('কাগজে যা পড়েছি', 'What I read')}</h3>
                <textarea ref={textRef} value={text} maxLength={MAX_LETTER} onChange={(e) => setText(e.target.value)} />
              </label>
              {step.letter.cut && <p className={s.quiet}>{t('কাগজটা লম্বা, তাই শেষের অংশ বাদ গেছে।', 'The paper is long, so the end was left out.')}</p>}
              <div className={s.photoActions}>
                <button type="button" className={s.primary} disabled={!text.trim()} onClick={() => onUse({ ...step.letter, text: text.trim() })}>
                  {t('ঠিক আছে, বুঝিয়ে দিন', 'It is right, explain it')}
                </button>
                {another}
              </div>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
