'use client';

import { Fragment, useEffect, useRef, type MutableRefObject } from 'react';
import { AlertCircle, Loader2, Mic, Square, X } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { prefersReducedMotion, scrollBehavior } from '@/lib/motion';
import type { DictationProblem, useDictation } from './useDictation';

type Voice = ReturnType<typeof useDictation>;

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
function formatTimer(sec: number, uiLang: 'bn' | 'en'): string {
  const m = Math.floor(sec / 60);
  const s = String(sec % 60).padStart(2, '0');
  const raw = `${m}:${s}`;
  return uiLang === 'bn' ? raw.replace(/\d/g, (d) => BN_DIGITS[Number(d)]) : raw;
}

/** Symmetric bell curve for the 11-bar live voice waveform. */
const WAVE_SHAPE = [0.28, 0.44, 0.62, 0.78, 0.92, 1, 0.92, 0.78, 0.62, 0.44, 0.28];

/** Smooth, voice-reactive waveform driven by rAF directly on DOM nodes (zero React re-renders). */
function VoiceWave({ active, levelRef }: { active: boolean; levelRef: MutableRefObject<number> }) {
  const wrapRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const nodes = wrapRef.current?.querySelectorAll('i');
    if (!nodes || !nodes.length) return;
    if (!active || prefersReducedMotion()) {
      nodes.forEach((el, i) => {
        el.style.height = `${Math.round(5 + 9 * WAVE_SHAPE[i])}px`;
        el.style.opacity = active ? '0.85' : '0.45';
      });
      return;
    }
    let frame = 0;
    let smoothLoud = 0;
    const heights = WAVE_SHAPE.map((w) => 4 + w * 4);
    const draw = (now: number) => {
      const targetLoud = Math.min(1, levelRef.current * 7.5);
      smoothLoud = smoothLoud * 0.72 + targetLoud * 0.28;
      nodes.forEach((el, i) => {
        const wave = 0.5 + 0.5 * Math.sin(now * 0.0065 + i * 0.58);
        const ripple = 0.5 + 0.5 * Math.cos(now * 0.004 - i * 0.42);
        const idleBreath = 3.5 + 3.2 * WAVE_SHAPE[i] * (0.45 + 0.55 * wave);
        const activeBoost = 14.5 * smoothLoud * WAVE_SHAPE[i] * (0.55 + 0.45 * ripple);
        const targetH = Math.min(20, Math.max(3.5, idleBreath + activeBoost));
        heights[i] = heights[i] * 0.55 + targetH * 0.45;
        el.style.height = `${heights[i].toFixed(1)}px`;
        el.style.opacity = `${(0.45 + 0.55 * Math.min(1, smoothLoud * 1.4 + WAVE_SHAPE[i] * 0.35)).toFixed(2)}`;
      });
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [active, levelRef]);

  return (
    <span ref={wrapRef} aria-hidden className="flex h-5 shrink-0 items-center gap-[2.5px]">
      {WAVE_SHAPE.map((w, i) => (
        <i
          key={i}
          className="w-[2.5px] rounded-full bg-accent-light will-change-[height,opacity]"
          style={{ height: Math.round(5 + 9 * w), opacity: 0.7 }}
        />
      ))}
    </span>
  );
}

/** The microphone in the chat box; becomes a bronze stop button with a voice-reactive halo while listening. */
export function DictationButton({ voice, disabled }: { voice: Voice; disabled?: boolean }) {
  const { t } = useApp();
  const haloRef = useRef<HTMLSpanElement>(null);
  const starting = voice.phase === 'starting';
  const listening = voice.phase === 'listening';
  const writing = voice.phase === 'writing';
  const on = starting || listening;
  const label = on ? t('বলা শেষ', 'Done speaking') : t('মুখে বলে লিখুন', 'Speak to type');

  useEffect(() => {
    if (!listening || !haloRef.current || prefersReducedMotion()) return;
    let frame = 0;
    let smooth = 0;
    const tick = () => {
      const target = Math.min(1, voice.level.current * 7);
      smooth = smooth * 0.72 + target * 0.28;
      const el = haloRef.current;
      if (el) {
        const scale = 1.04 + smooth * 0.36;
        el.style.transform = `scale(${scale.toFixed(3)})`;
        el.style.opacity = `${(0.32 + smooth * 0.5).toFixed(2)}`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [listening, voice.level]);

  return (
    <span className="relative inline-flex shrink-0 items-center justify-center">
      {listening && <span ref={haloRef} aria-hidden className="dictation-btn-halo" />}
      {starting && <span aria-hidden className="dictation-btn-ring" />}
      <button
        type="button"
        data-testid="dictate"
        disabled={disabled || writing}
        onClick={() => void (on ? (starting ? voice.cancel() : voice.finish()) : voice.start())}
        className={`tap-target relative z-[1] h-9 w-9 sm:h-10 sm:w-10 rounded-full flex items-center justify-center shrink-0 transition-all duration-200 cursor-pointer disabled:cursor-not-allowed ${
          listening
            ? 'bg-accent-light text-white shadow-[0_4px_14px_-2px_rgba(130,90,35,0.45)] hover:bg-accent-bronze active:scale-95'
            : starting
              ? 'bg-accent-light/15 text-accent-light border border-accent-light/35'
              : writing
                ? 'bg-chat-soft text-accent-light border border-chat-userLine'
                : 'text-secondary-light hover:text-chat-ink hover:bg-chat-soft'
        }`}
        title={label}
        aria-label={label}
      >
        {writing ? (
          <Loader2 className="h-4 w-4 motion-safe:animate-spin" />
        ) : on ? (
          <Square className="h-3 w-3 fill-current" />
        ) : (
          <Mic className="h-[18px] w-[18px]" />
        )}
      </button>
    </span>
  );
}

/** The box while someone speaks: confirmed words land with a crisp glow, interim draft words trail in bronze. */
export function DictationText({ voice, before, className }: { voice: Voice; before: string; className: string }) {
  const { t } = useApp();
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior: scrollBehavior() });
  }, [voice.settled, voice.draft]);
  if (voice.phase === 'off') return null;
  const settledWords = voice.settled.split(/\s+/).filter(Boolean);
  const draftWords = voice.draft.split(/\s+/).filter(Boolean);
  const hasAny = Boolean(before.trim()) || settledWords.length > 0 || draftWords.length > 0;
  return (
    <div
      ref={box}
      data-testid="dictation-text"
      className={`${className} overflow-y-auto whitespace-pre-wrap break-words ${voice.phase === 'writing' ? 'dictation-text-writing' : ''}`}
    >
      {!hasAny ? (
        <span className="font-normal text-secondary-light/70">
          {t('আপনার কথা রিয়েল-টাইমে এখানে লেখা উঠবে…', 'Your spoken words will appear here in real time…')}
          {voice.phase !== 'writing' && <span aria-hidden className="dictation-caret ml-1" />}
        </span>
      ) : (
        <>
          {before.trimEnd()}
          {before.trim() && (settledWords.length > 0 || draftWords.length > 0) && ' '}
          {settledWords.map((w, i) => (
            <Fragment key={`s-${i}`}>
              <span className="dictation-word-settled">{w}</span>{' '}
            </Fragment>
          ))}
          {draftWords.map((w, i) => (
            <Fragment key={`d-${i}-${w}`}>
              <span className="dictation-word-draft">{w}</span>{' '}
            </Fragment>
          ))}
          {voice.phase !== 'writing' && <span aria-hidden className="dictation-caret" />}
        </>
      )}
    </div>
  );
}

/** Floating capsule above the composer while speaking, and error banner when something goes wrong. */
export function DictationStatus({ voice, lang, onLang }: { voice: Voice; lang: 'bn' | 'en'; onLang: (l: 'bn' | 'en') => void }) {
  const { t, lang: uiLang } = useApp();
  const starting = voice.phase === 'starting';
  const listening = voice.phase === 'listening';
  const writing = voice.phase === 'writing';
  const active = starting || listening || writing;

  if (!active && !voice.problem) return null;

  const say: Record<DictationProblem, string> = {
    mic_blocked: t('ব্রাউজার মাইক ব্যবহার করতে দেয়নি। ঠিকানার পাশের চিহ্নে চাপ দিয়ে মাইক্রোফোন চালু করুন, বা লিখুন।', 'The browser did not allow the microphone. Allow it from the sign beside the address, or type.'),
    mic_none: t('কোনো মাইক পাওয়া যায়নি। মাইক লাগিয়ে আবার চেষ্টা করুন, বা লিখুন।', 'No microphone found. Connect one and try again, or type.'),
    mic_insecure: t('এই ঠিকানায় ব্রাউজার মাইক চালু করতে দেয় না। https দিয়ে সাইটটি খুলুন, বা লিখুন।', 'The browser blocks the microphone on this address. Open the site with https, or type.'),
    mic_failed: t('মাইক কাজ করছে না। অন্য কোনো অ্যাপ মাইক ব্যবহার করছে কি না দেখুন, বা লিখুন।', 'The microphone is not working. Check that no other app is using it, or type.'),
    nothing_heard: t('কোনো কথা শোনা যায়নি। মাইকের একটু কাছে এসে বলুন।', 'No words were heard. Speak a little closer to the microphone.'),
    limit: t('আজ মুখে বলে লেখার সীমা শেষ। এখন লিখে প্রশ্ন করুন।', 'You have used today’s voice typing. Please type your question.'),
    too_fast: t('খুব তাড়াতাড়ি কয়েকবার বলা হয়েছে। এক মিনিট পরে আবার চেষ্টা করুন।', 'Too many tries in a short time. Try again in a minute.'),
    signed_out: t('আপনার লগইনের মেয়াদ শেষ। আবার লগইন করুন।', 'Your sign-in has expired. Please sign in again.'),
    failed: t('কথাগুলো লেখা যায়নি। ইন্টারনেট দেখে আবার বলুন, বা লিখুন।', 'Your words could not be written. Check your internet and try again, or type.'),
  };

  // Case 1: Active Live Voice Capsule
  if (active) {
    return (
      <div
        data-testid="dictation-status"
        className="dictation-capsule relative mb-2.5 overflow-hidden rounded-2xl border border-chat-userLine bg-[#FFFDF9]/95 backdrop-blur-md shadow-[0_12px_30px_-14px_rgba(16,35,50,0.18),0_2px_6px_rgba(130,90,35,0.06)] font-hind"
      >
        {/* Top bar: Live state, waveform, timer | Language switcher, cancel */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            {listening ? (
              <span aria-hidden className="dictation-live-dot" />
            ) : (
              <Loader2 aria-hidden className="h-3.5 w-3.5 shrink-0 text-accent-light motion-safe:animate-spin" />
            )}
            {listening && <VoiceWave active={listening} levelRef={voice.level} />}
            <span role="status" aria-live="polite" className="flex min-w-0 items-center gap-2 text-xs sm:text-sm font-medium text-chat-ink leading-snug">
              <span className="truncate">
                {starting
                  ? t('মাইক চালু হচ্ছে…', 'Starting mic…')
                  : listening
                    ? t('শুনছি', 'Listening')
                    : t('কথাগুলো বক্সে সাজানো হচ্ছে…', 'Finalizing into box…')}
              </span>
            </span>
            {/* Outside the status line, or a screen reader would read out every second. */}
            {listening && (
              <span className="rounded-full bg-chat-soft px-2 py-0.5 text-[11px] font-semibold tabular-nums text-secondary-light border border-chat-line/80">
                {formatTimer(voice.elapsedSec, uiLang)}
              </span>
            )}
          </div>

          {(listening || starting) && (
            <div className="flex shrink-0 items-center gap-1.5">
              <span
                className="inline-flex shrink-0 items-center rounded-full border border-chat-line/80 bg-chat-soft p-0.5"
                role="group"
                aria-label={t('কোন ভাষায় বলছেন', 'Language you speak')}
              >
                {(['bn', 'en'] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    aria-pressed={lang === l}
                    onClick={() => onLang(l)}
                    className={`min-h-[24px] rounded-full px-2 text-[11px] transition-colors cursor-pointer ${
                      lang === l
                        ? 'bg-white font-semibold text-accent-light shadow-[0_1px_2px_rgba(16,35,50,0.08)]'
                        : 'text-secondary-light hover:text-chat-ink'
                    }`}
                  >
                    {l === 'bn' ? 'বাংলা' : 'EN'}
                  </button>
                ))}
              </span>
              <button
                type="button"
                data-testid="dictation-cancel"
                onClick={voice.cancel}
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-secondary-light hover:bg-chat-soft hover:text-chat-ink transition-colors cursor-pointer"
                title={t('বাতিল করুন (Esc)', 'Cancel (Esc)')}
                aria-label={t('বাতিল করুন (Esc)', 'Cancel (Esc)')}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Bottom live caption strip */}
        {(listening || writing) && (
          <div className="flex items-center justify-between gap-2 border-t border-chat-line/60 bg-chat-soft/45 px-3 py-1.5 text-xs sm:px-3.5">
            <div className="min-w-0 flex-1 overflow-hidden">
              {voice.draft ? (
                <div className="dictation-caption-mask flex items-center gap-1.5 whitespace-nowrap overflow-hidden text-ellipsis font-medium text-[#6B4E23]">
                  <span aria-hidden className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-accent-gold motion-safe:animate-pulse" />
                  <span className="truncate">{voice.draft}</span>
                </div>
              ) : writing ? (
                <span className="text-secondary-light">{t('শেষ শব্দগুলো নিশ্চিত করা হচ্ছে…', 'Confirming final words…')}</span>
              ) : voice.settled ? (
                <span className="text-secondary-light">{t('নিচের বক্সে যুক্ত হয়েছে · আরও বলুন…', 'Added to box below · keep speaking…')}</span>
              ) : voice.heard ? (
                <span className="font-medium text-accent-light/90">{t('আপনার কণ্ঠ শোনা যাচ্ছে, লেখা তৈরি হচ্ছে…', 'Voice detected, writing live…')}</span>
              ) : (
                <span className="text-secondary-light">
                  {t('আপনার কথা বলুন — রিয়েল-টাইমে এখানে লেখা উঠবে', 'Speak now — words flow live into the box')}
                </span>
              )}
            </div>
            {listening && voice.settled && (
              <span className="shrink-0 text-[11px] font-semibold text-accent-light whitespace-nowrap">
                {t('↓ বক্সে বসেছে', '↓ In box')}
              </span>
            )}
          </div>
        )}

        {(starting || writing) && <div aria-hidden className="dictation-shimmer-bar" />}
      </div>
    );
  }

  // Case 2: Problem Banner
  return (
    <div
      data-testid="dictation-status"
      className="dictation-receipt mb-2 flex items-start gap-2 rounded-xl border border-amber-300/80 bg-amber-50/90 px-3 py-2 font-hind text-xs sm:text-sm text-amber-950"
    >
      <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
      <span role="status" className="min-w-0 flex-1 leading-snug">
        {voice.problem && say[voice.problem]}
      </span>
      <button
        type="button"
        onClick={voice.clearProblem}
        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-amber-800/80 hover:text-amber-950 hover:bg-amber-200/50 transition-colors cursor-pointer"
        title={t('বন্ধ করুন', 'Dismiss')}
        aria-label={t('বন্ধ করুন', 'Dismiss')}
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
