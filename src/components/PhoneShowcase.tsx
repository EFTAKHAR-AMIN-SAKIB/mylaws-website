'use client';

/**
 * Interactive 3D phone preview for the landing page: the MyLaws flow (ask → cited answer → checklist →
 * draft → offline) played on a phone with real thickness that follows the pointer (or a finger drag)
 * and turns to a new pose for each step. Pure CSS 3D and one rAF loop, no 3D library: nothing heavy
 * on the landing page. Autoplay pauses on hover/focus, when the section is off screen or the tab is
 * hidden; with prefers-reduced-motion nothing moves on its own.
 *
 * The screen is an illustration of the app's flow. Its example (a stolen wallet: Penal Code s.379,
 * up to 3 years, a fine or both; a GD at the police station) matches the verified corpus answer.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Clock3,
  Copy,
  FileText,
  MapPin,
  ShieldCheck,
  BadgeCheck,
  Languages,
  ListChecks,
  MessageSquare,
  Scale,
  Smartphone,
  WifiOff,
  Globe2,
  Hand,
} from 'lucide-react';
import { useApp } from '@/components/AppContext';

type SceneId = 'ask' | 'answer' | 'checklist' | 'draft' | 'offline';

interface Scene {
  id: SceneId;
  icon: React.ComponentType<{ className?: string }>;
  title: [string, string];
  body: [string, string];
  /** Resting pose of the phone for this step, in degrees. */
  pose: { rx: number; ry: number };
  /** Floating label next to the phone. */
  callout: [string, string];
}

const SCENES: Scene[] = [
  {
    id: 'ask',
    icon: MessageSquare,
    title: ['নিজের ভাষায় জিজ্ঞেস করুন', 'Ask in your own words'],
    body: [
      'বাংলা, ইংরেজি বা বাংলিশে সমস্যাটি লিখুন। আইনের ভাষা জানার দরকার নেই।',
      'Type the problem in Bangla, English or Banglish. No legal words needed.',
    ],
    pose: { rx: 6, ry: -18 },
    callout: ['বাংলা · English · Banglish', 'বাংলা · English · Banglish'],
  },
  {
    id: 'answer',
    icon: BookOpen,
    title: ['সহজ উত্তর, আইনের ধারাসহ', 'A plain answer, with the law cited'],
    body: [
      'প্রতিটি উত্তর বাংলাদেশের প্রযোজ্য আইনের ধারা থেকে আসে, আর সেই ধারা খুলে দেখা যায়।',
      'Every answer comes from the Bangladesh provisions that apply, and you can open each one.',
    ],
    pose: { rx: 4, ry: -6 },
    callout: ['দণ্ডবিধি ১৮৬০ · ধারা ৩৭৯', 'Penal Code 1860 · s.379'],
  },
  {
    id: 'checklist',
    icon: ListChecks,
    title: ['ধাপে ধাপে করণীয়', 'A step-by-step checklist'],
    body: [
      'কী আগে করবেন, কোথায় যাবেন, কী সাথে নেবেন: কাজ শেষ হলে টিক দিন।',
      'What to do first, where to go, what to bring: tick each step as you go.',
    ],
    pose: { rx: 5, ry: 10 },
    callout: ['আপনার অগ্রগতি সংরক্ষিত', 'Your progress is saved'],
  },
  {
    id: 'draft',
    icon: FileText,
    title: ['প্রস্তুত খসড়া আবেদন', 'A ready draft application'],
    body: [
      'জিডি বা অভিযোগের খসড়া আপনার তথ্য দিয়ে তৈরি হয়। জমা আপনি নিজে দেন; MyLaws কিছু দাখিল করে না।',
      'A GD or complaint draft filled with your details. You file it yourself; MyLaws never submits anything.',
    ],
    pose: { rx: 7, ry: -12 },
    callout: ['PDF · A4 · বাংলা', 'PDF · A4 · Bangla'],
  },
  {
    id: 'offline',
    icon: WifiOff,
    title: ['ইন্টারনেট ছাড়াও চলে', 'Works without internet'],
    body: [
      'অ্যান্ড্রয়েড অ্যাপে আইন ভাণ্ডার ফোনেই থাকে, তাই নেটওয়ার্ক না থাকলেও যাচাই করা উত্তর পান।',
      'In the Android app the law pack lives on your phone, so verified answers work with no network.',
    ],
    pose: { rx: 3, ry: 16 },
    callout: ['অফলাইন আইন ভাণ্ডার', 'Offline law pack'],
  },
];

const SCENE_MS = 5600;

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return reduced;
}

export function PhoneShowcase() {
  const { lang, t } = useApp();
  const bn = lang === 'bn';
  const L = (pair: [string, string]) => (bn ? pair[0] : pair[1]);

  const reduced = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const [hovering, setHovering] = useState(false);
  const [inView, setInView] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [started, setStarted] = useState(false); // after mount: no autoplay state in the prerender

  const sectionRef = useRef<HTMLElement | null>(null);
  const tablistRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const phoneRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLSpanElement | null>(null);

  // Pointer tilt (added to the scene pose), smoothed in one rAF loop.
  const target = useRef({ rx: 0, ry: 0 });
  const current = useRef({ rx: SCENES[0].pose.rx, ry: SCENES[0].pose.ry });
  const drag = useRef<{ x: number; y: number; ry: number; rx: number } | null>(null);
  const dragOffset = useRef({ rx: 0, ry: 0 });
  const activeRef = useRef(0);
  activeRef.current = active;

  useEffect(() => setStarted(true), []);

  useEffect(() => {
    const list = tablistRef.current;
    if (!list || list.scrollWidth <= list.clientWidth + 4) return;
    const btn = list.children[active] as HTMLElement | undefined;
    if (btn) list.scrollTo({ left: Math.max(0, btn.offsetLeft - 16), behavior: reduced ? 'auto' : 'smooth' });
  }, [active, reduced]);

  // In view?
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const paused = !started || reduced || hovering || dragging || !inView;

  // Autoplay with a progress bar driven by rAF (pauses keep the elapsed time).
  const elapsed = useRef(0);
  useEffect(() => {
    elapsed.current = 0;
    if (progressRef.current) progressRef.current.style.transform = 'scaleX(0)';
  }, [active]);
  useEffect(() => {
    if (paused) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      if (document.hidden) {
        last = now;
        raf = requestAnimationFrame(tick);
        return;
      }
      elapsed.current += now - last;
      last = now;
      const p = Math.min(1, elapsed.current / SCENE_MS);
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${p})`;
      if (p >= 1) {
        setActive((a) => (a + 1) % SCENES.length);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused, active]);

  // Phone pose loop: scene pose + pointer tilt + drag, eased; idle float when nothing else moves.
  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      const pose = SCENES[activeRef.current].pose;
      const float = reduced ? 0 : Math.sin((now - t0) / 1400) * 1.2;
      const goalRx = pose.rx + target.current.rx + dragOffset.current.rx + float * 0.5;
      const goalRy = pose.ry + target.current.ry + dragOffset.current.ry + float;
      const k = reduced ? 1 : drag.current ? 0.35 : 0.075;
      current.current.rx += (goalRx - current.current.rx) * k;
      current.current.ry += (goalRy - current.current.ry) * k;
      const phone = phoneRef.current;
      if (phone) {
        const { rx, ry } = current.current;
        phone.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
        phone.style.setProperty('--glare-x', `${50 - ry * 2.2}%`);
        phone.style.setProperty('--shadow-x', `${ry * 1.4}px`);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [inView, reduced]);

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (reduced) return;
      const stage = stageRef.current;
      if (!stage) return;
      if (drag.current) {
        dragOffset.current = {
          ry: Math.max(-40, Math.min(40, drag.current.ry + (e.clientX - drag.current.x) * 0.35)),
          rx: Math.max(-20, Math.min(20, drag.current.rx - (e.clientY - drag.current.y) * 0.2)),
        };
        return;
      }
      if (e.pointerType !== 'mouse') return;
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      target.current = { ry: nx * 22, rx: -ny * 14 };
    },
    [reduced]
  );

  const onPointerDown = (e: React.PointerEvent) => {
    if (reduced) return;
    drag.current = { x: e.clientX, y: e.clientY, ...dragOffset.current };
    setDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const endDrag = () => {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
    // Spring back to the scene pose.
    dragOffset.current = { rx: 0, ry: 0 };
  };

  const go = (i: number) => setActive(((i % SCENES.length) + SCENES.length) % SCENES.length);
  const scene = SCENES[active];

  return (
    <section
      ref={sectionRef}
      id="see-it-work"
      aria-labelledby="see-it-work-title"
      className="ps-section relative overflow-hidden border-b border-border-light/80 py-12 sm:py-20 scroll-mt-16"
    >
      <div className="ps-aurora" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-8 sm:mb-12 max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent-light/30 bg-accent-light/10 text-accent-light text-[11px] font-semibold uppercase tracking-[0.18em] font-cinzel">
            <span className="ps-live-dot" aria-hidden="true" />
            {t('সরাসরি দেখুন', 'Live preview')}
          </span>
          <h2
            id="see-it-work-title"
            className={`${bn ? 'font-anek font-extrabold leading-[1.3]' : 'font-display font-bold leading-tight'} text-2xl sm:text-4xl text-primary-light tracking-tight`}
          >
            {t('প্রশ্ন থেকে প্রস্তুত খসড়া পর্যন্ত, এক জায়গায়', 'From your question to a ready draft, in one place')}
          </h2>
          <p className="text-sm sm:text-base text-secondary-light font-hind">
            {t(
              'নিচের ফোনে দেখুন MyLaws কীভাবে কাজ করে। ধাপগুলোতে চাপ দিন, অথবা ফোনটি টেনে ঘুরিয়ে দেখুন।',
              'Watch MyLaws work on the phone below. Tap a step, or drag the phone to turn it.'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Steps */}
          <div
            className="order-2 lg:order-1 lg:col-span-5"
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
            onFocus={() => setHovering(true)}
            onBlur={() => setHovering(false)}
          >
            <div
              ref={tablistRef}
              role="tablist"
              aria-label={t('MyLaws যেভাবে কাজ করে', 'How MyLaws works')}
              className="ps-steps relative flex lg:flex-col gap-2.5 overflow-x-auto lg:overflow-visible snap-x snap-mandatory -mx-4 px-4 lg:mx-0 lg:px-0 pb-2 lg:pb-0"
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                  e.preventDefault();
                  go(active + 1);
                } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                  e.preventDefault();
                  go(active - 1);
                }
              }}
            >
              {SCENES.map((s, i) => {
                const Icon = s.icon;
                const on = i === active;
                return (
                  <button
                    key={s.id}
                    role="tab"
                    id={`ps-tab-${s.id}`}
                    aria-selected={on}
                    aria-controls="ps-screen"
                    tabIndex={on ? 0 : -1}
                    onClick={() => go(i)}
                    className={`ps-step group relative shrink-0 snap-start w-[78%] sm:w-[46%] lg:w-full text-left rounded-2xl border px-4 py-3.5 transition-all duration-300 ${
                      on
                        ? 'border-accent-light/40 bg-surface-cardLight shadow-[0_10px_30px_-12px_rgba(130,90,35,0.35)]'
                        : 'border-border-light bg-surface-light/60 hover:bg-surface-cardLight hover:border-border-accentLight'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors duration-300 ${
                          on ? 'bg-[#141210] text-[#E8CF9C]' : 'bg-accent-light/10 text-accent-light'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="flex items-center gap-2">
                          <span className="font-cinzel text-[10px] font-bold tracking-[0.16em] text-accent-light">
                            {String(i + 1).padStart(2, '0')}
                          </span>
                          <span className={`${bn ? 'font-anek' : 'font-display'} text-[15px] font-bold text-primary-light leading-snug`}>
                            {L(s.title)}
                          </span>
                        </span>
                        <span
                          className={`ps-step-body block font-hind text-[13px] leading-relaxed text-secondary-light ${on ? 'is-open' : ''}`}
                        >
                          {L(s.body)}
                        </span>
                      </span>
                    </div>
                    <span className="absolute left-4 right-4 bottom-0 h-[2px] overflow-hidden rounded-full bg-transparent" aria-hidden="true">
                      {on && <span ref={progressRef} className="ps-progress block h-full w-full origin-left bg-accent-light" />}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap justify-center lg:justify-start gap-2.5">
              <Link
                href="/ask"
                className="inline-flex items-center gap-2 rounded-xl bg-[#141210] px-4 py-2.5 text-xs font-bold text-white font-hind shadow-sm hover:bg-[#231F1C] transition-colors active-press"
              >
                <Globe2 className="h-4 w-4 text-[#C9A96E]" />
                {t('ওয়েবে এখনই চেষ্টা করুন', 'Try it on the web now')}
                <ArrowRight className="h-3.5 w-3.5 text-white/70" />
              </Link>
              <Link
                href="/download"
                className="inline-flex items-center gap-2 rounded-xl border border-border-light bg-surface-cardLight px-4 py-2.5 text-xs font-bold text-primary-light font-hind hover:border-accent-light hover:text-accent-light transition-colors active-press"
              >
                <Smartphone className="h-4 w-4 text-accent-light" />
                {t('অ্যান্ড্রয়েড অ্যাপ', 'Android app')}
              </Link>
            </div>
          </div>

          {/* Phone stage */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <div
              ref={stageRef}
              className={`ps-stage relative mx-auto select-none ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
              onPointerMove={onPointerMove}
              onPointerLeave={() => {
                target.current = { rx: 0, ry: 0 };
              }}
              onPointerDown={onPointerDown}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onMouseEnter={() => setHovering(true)}
              onMouseLeave={() => setHovering(false)}
            >
              <div className="ps-floor" aria-hidden="true" />

              <div ref={phoneRef} className="ps-phone">
                {/* Body thickness: stacked edge layers */}
                {Array.from({ length: 9 }, (_, i) => (
                  <div key={i} aria-hidden="true" className="ps-edge" style={{ transform: `translateZ(${-1.2 - i * 1.2}px)` }} />
                ))}
                <div className="ps-back" aria-hidden="true" />
                <div className="ps-btn ps-btn-power" aria-hidden="true" />
                <div className="ps-btn ps-btn-vol1" aria-hidden="true" />
                <div className="ps-btn ps-btn-vol2" aria-hidden="true" />

                <div className="ps-front">
                  <div className="ps-screen" id="ps-screen" role="tabpanel" aria-labelledby={`ps-tab-${scene.id}`}>
                    <div aria-hidden="true">
                      <StatusBar offline={scene.id === 'offline'} />
                      <AppBar bn={bn} />
                    </div>
                    <div className="ps-viewport">
                      {SCENES.map((s, i) => (
                        <div key={s.id} className={`ps-scene ${i === active ? 'is-active' : ''}`} data-scene={s.id} aria-hidden={i !== active}>
                          <SceneScreen id={s.id} bn={bn} active={i === active} reduced={reduced} />
                        </div>
                      ))}
                    </div>
                    <div className="ps-glare" aria-hidden="true" />
                  </div>
                  <div className="ps-island" aria-hidden="true" />
                </div>

                {/* Floating callouts in front of the glass */}
                {SCENES.map((s, i) => (
                  <div key={s.id} aria-hidden="true" className={`ps-callout ps-callout-${s.id} ${i === active ? 'is-active' : ''}`}>
                    <span className="ps-callout-dot" />
                    {L(s.callout)}
                  </div>
                ))}
              </div>

            </div>
            {!reduced && (
              <div className="ps-hint" aria-hidden="true">
                <Hand className="h-3.5 w-3.5" />
                {t('টেনে ঘোরান', 'Drag to turn')}
              </div>
            )}

          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- phone screen parts */

function StatusBar({ offline }: { offline: boolean }) {
  return (
    <div className="ps-status">
      <span>10:30</span>
      <span className="flex items-center gap-1">
        {offline ? (
          <span className="ps-plane" title="">✈</span>
        ) : (
          <span className="ps-bars">
            <i /> <i /> <i /> <i />
          </span>
        )}
        <span className="ps-battery">
          <i />
        </span>
      </span>
    </div>
  );
}

function AppBar({ bn }: { bn: boolean }) {
  return (
    <div className="ps-appbar">
      <span className="ps-menu">
        <i />
        <i />
        <i />
      </span>
      <span className="flex items-center gap-1.5">
        <span className="ps-lang">
          <Languages className="h-2.5 w-2.5 text-[#825A23]" />
          {bn ? 'বাংলা' : 'English'}
        </span>
        <span className="ps-account">
          <i>S</i>
          {bn ? '১৬' : '16'}
        </span>
      </span>
    </div>
  );
}

/** The answer card's header, as in the app: who answered, when, and that it was checked against the law. */
function AnswerHead({ bn }: { bn: boolean }) {
  return (
    <div className="ps-ahead">
      <span className="ps-avatar-light">
        <Scale className="h-3 w-3" />
      </span>
      <span className="ps-ahead-meta">
        <b>MyLaws</b>
        <small>
          <Clock3 className="h-2 w-2" /> {bn ? 'সকাল ১০:৩০' : '10:30 AM'}
          <BadgeCheck className="h-2.5 w-2.5 text-[#825A23] ml-1" /> {bn ? 'যাচাইকৃত' : 'Verified'}
        </small>
      </span>
      <span className="ps-pill-dark ml-auto">
        <Languages className="h-2.5 w-2.5" /> {bn ? 'English' : 'বাংলা'}
      </span>
      <Copy className="h-3 w-3 text-[#6b6359]" />
    </div>
  );
}

const QUESTION: [string, string] = ['আমার মানিব্যাগ চুরি হয়েছে, এখন কী করব?', 'My wallet was stolen. What should I do?'];

function useTyping(text: string, run: boolean, reduced: boolean): string {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) {
      setN(0);
      return;
    }
    if (reduced) {
      setN(text.length);
      return;
    }
    setN(0);
    let i = 0;
    const startDelay = window.setTimeout(function step() {
      i += 1;
      setN(i);
      if (i < text.length) timer = window.setTimeout(step, 42);
    }, 450);
    let timer = startDelay;
    return () => window.clearTimeout(timer);
  }, [text, run, reduced]);
  return text.slice(0, n);
}

/** Steps ticked so far on the checklist screen, in time with the CSS ticks (400 ms + 700 ms per step). */
function useTicked(total: number, run: boolean, reduced: boolean): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) {
      setN(0);
      return;
    }
    if (reduced) {
      setN(total);
      return;
    }
    setN(0);
    const timers = Array.from({ length: total }, (_, i) => window.setTimeout(() => setN(i + 1), 750 + i * 700));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [total, run, reduced]);
  return n;
}

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const digits = (n: number, bn: boolean) => (bn ? String(n).replace(/\d/g,(d) => BN_DIGITS[Number(d)]) : String(n));

function SceneScreen({ id, bn, active, reduced }: { id: SceneId; bn: boolean; active: boolean; reduced: boolean }) {
  const q = bn ? QUESTION[0] : QUESTION[1];
  const typed = useTyping(q, active && id === 'ask', reduced);
  const ticked = useTicked(3, active && id === 'checklist', reduced);

  if (id === 'ask') {
    const done = typed.length === q.length;
    return (
      <div className="ps-pane">
        <div className="ps-greet">
          <span className="ps-avatar">
            <Scale className="h-3.5 w-3.5" />
          </span>
          <div>
            <b>{bn ? 'আসসালামু আলাইকুম' : 'Hello'}</b>
            <small>{bn ? 'আপনার আইনি সমস্যাটি লিখুন' : 'Describe your legal problem'}</small>
          </div>
        </div>
        <div className="ps-chips">
          {(bn ? ['মজুরি বকেয়া', 'জমি', 'সাইবার হয়রানি'] : ['Unpaid wages', 'Land', 'Cyber harassment']).map((c) => (
            <span key={c}>{c}</span>
          ))}
        </div>
        {done && <div className="ps-bubble-user ps-pop">{q}</div>}
        {done && (
          <div className="ps-thinking ps-rise" style={{ animationDelay: '350ms' }}>
            <span className="ps-avatar ps-avatar-sm">
              <Scale className="h-3 w-3" />
            </span>
            <span className="ps-dots">
              <i />
              <i />
              <i />
            </span>
            <small>{bn ? 'আইনের ধারা খোঁজা হচ্ছে…' : 'Reading the law…'}</small>
          </div>
        )}
        <div className="ps-composer">
          <span className={`ps-input ${done ? 'is-empty' : ''}`}>
            {done ? (bn ? 'আরও লিখুন…' : 'Ask a follow-up…') : typed}
            {!done && <span className="ps-caret" />}
          </span>
          <span className={`ps-send ${done ? 'is-sent' : ''}`}>
            <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </div>
    );
  }

  if (id === 'answer') {
    return (
      <div className="ps-pane">
        <div className="ps-bubble-user">{q}</div>
        <div className="ps-card ps-answer ps-rise" style={{ animationDelay: '80ms' }}>
          <AnswerHead bn={bn} />
          <div className="ps-topic ps-rise" style={{ animationDelay: '220ms' }}>
            <i />
            <b>{bn ? 'মানিব্যাগ চুরি: আপনার করণীয়' : 'Stolen wallet: what to do'}</b>
          </div>
          <p className="ps-understood ps-rise" style={{ animationDelay: '320ms' }}>
            {bn ? 'আপনার মানিব্যাগ চুরি হয়েছে, এখন কী করবেন জানতে চান।' : 'Your wallet was stolen and you want to know what to do.'}
          </p>
          <p className="ps-body ps-rise" style={{ animationDelay: '440ms' }}>
            {bn ? (
              <>
                অনুমতি ছাড়া অসৎ উদ্দেশ্যে কারও জিনিস নেওয়া <mark>চুরি</mark>। <mark>দণ্ডবিধি</mark>র ধারা ৩৭৯ অনুযায়ী শাস্তি
                সর্বোচ্চ ৩ বছর কারাদণ্ড, জরিমানা বা উভয়ই।
              </>
            ) : (
              <>
                Taking someone’s property dishonestly is <mark>theft</mark>. Under <mark>Penal Code</mark> s.379 it is
                punishable with up to 3 years’ imprisonment, a fine, or both.
              </>
            )}
          </p>
          <div className="ps-fact ps-rise" style={{ animationDelay: '600ms' }}>
            <MapPin className="h-2.5 w-2.5" />
            <b>{bn ? 'কোথায় যাবেন:' : 'Where to go:'}</b> {bn ? 'নিকটস্থ থানা' : 'the nearest police station'}
          </div>
          <div className="ps-rights ps-rise" style={{ animationDelay: '740ms' }}>
            <b>
              <ShieldCheck className="h-3 w-3" /> {bn ? 'আপনার অধিকার ও উপায়' : 'Your rights and options'}
            </b>
            <span>{bn ? 'থানায় জিডি বা মামলা করতে পারেন।' : 'You can file a GD or a case at the police station.'}</span>
          </div>
          <div className="ps-tile ps-rise" style={{ animationDelay: '880ms' }}>
            <BookOpen className="h-3 w-3" />
            <span>{bn ? 'আইনি উৎস ও ধারা (১টি)' : 'Law sections used (1)'}</span>
            <ChevronDown className="h-3 w-3 ml-auto" />
          </div>
          <div className="ps-tile ps-rise" style={{ animationDelay: '980ms' }}>
            <ListChecks className="h-3 w-3" />
            <span>{bn ? 'এখন কী করবেন, ধাপে ধাপে' : 'What to do next, step by step'}</span>
            <em>{bn ? '০/৩' : '0/3'}</em>
            <ChevronDown className="h-3 w-3" />
          </div>
        </div>
      </div>
    );
  }

  if (id === 'checklist') {
    const steps = bn
      ? ['ব্যাংক ও বিকাশ/নগদ কার্ড বন্ধ করুন', 'নিকটস্থ থানায় জিডি করুন', 'জিডির সিলযুক্ত কপি রাখুন']
      : ['Block bank & mobile-wallet cards', 'File a GD at the nearest police station', 'Keep the stamped GD copy'];
    return (
      <div className="ps-pane">
        <div className="ps-card ps-answer">
          <div className="ps-topic">
            <i />
            <b>{bn ? 'মানিব্যাগ চুরি: আপনার করণীয়' : 'Stolen wallet: what to do'}</b>
          </div>
          <div className="ps-tile is-open">
            <ListChecks className="h-3 w-3" />
            <span>{bn ? 'এখন কী করবেন, ধাপে ধাপে' : 'What to do next, step by step'}</span>
            <em className="ps-progress">
              {digits(ticked, bn)}/{digits(3, bn)}
              {bn ? ' সম্পন্ন' : ' done'}
            </em>
          </div>
          <ul className="ps-checks">
            {steps.map((s, i) => (
              <li key={s} style={{ ['--d' as string]: `${400 + i * 700}ms` } as React.CSSProperties}>
                <span className="ps-box">
                  <Check className="h-2.5 w-2.5" />
                </span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="ps-offer ps-rise" style={{ animationDelay: '2500ms' }}>
          <b>{bn ? 'আবেদনের খসড়া লাগবে?' : 'Need the application drafted?'}</b>
          <span className="ps-offer-row">
            <span className="ps-avatar-light">
              <FileText className="h-3 w-3" />
            </span>
            <span>{bn ? 'সাধারণ ডায়েরি (জিডি) আবেদন' : 'General Diary (GD) application'}</span>
          </span>
          <span className="ps-offer-btn">
            <FileText className="h-3 w-3" /> {bn ? 'খসড়া তৈরি করুন' : 'Prepare the draft'}
          </span>
        </div>
        <div className="ps-note ps-rise" style={{ animationDelay: '2800ms' }}>
          {bn ? 'জরুরি বিপদে ৯৯৯ · আইনি সহায়তা ১৬৬৯৯' : 'Emergency 999 · Legal aid 16699'}
        </div>
      </div>
    );
  }

  if (id === 'draft') {
    return (
      <div className="ps-pane">
        <div className="ps-doc">
          <div className="ps-doc-head">
            <b>{bn ? 'সাধারণ ডায়েরি (জিডি) আবেদন' : 'General Diary (GD) application'}</b>
            <small>{bn ? 'বরাবর, অফিসার ইনচার্জ' : 'To: Officer-in-Charge'}</small>
            <small className="ps-doc-subj">{bn ? 'বিষয়: মানিব্যাগ চুরি প্রসঙ্গে' : 'Subject: theft of my wallet'}</small>
          </div>
          <div className="ps-lines">
            {[92, 80, 96, 70, 88, 60, 94, 84, 72, 40].map((w, i) => (
              <i key={i} style={{ ['--w' as string]: `${w}%`, ['--d' as string]: `${200 + i * 120}ms` } as React.CSSProperties} />
            ))}
          </div>
          <div className="ps-sign">
            <span />
            <small>{bn ? 'আবেদনকারীর স্বাক্ষর' : 'Applicant’s signature'}</small>
          </div>
        </div>
        <div className="ps-download ps-rise" style={{ animationDelay: '1500ms' }}>
          <FileText className="h-3.5 w-3.5" />
          {bn ? 'পিডিএফ ডাউনলোড' : 'Download PDF'}
        </div>
      </div>
    );
  }

  // offline
  return (
    <div className="ps-pane">
      <div className="ps-offline-badge ps-rise">
        <WifiOff className="h-3.5 w-3.5" />
        {bn ? 'ইন্টারনেট নেই · অফলাইন মোড' : 'No internet · offline mode'}
      </div>
      <div className="ps-card ps-rise" style={{ animationDelay: '250ms' }}>
        <div className="ps-card-head">
          <span className="ps-chip-gold">{bn ? 'ফোনে রাখা আইন ভাণ্ডার' : 'Law pack on this phone'}</span>
        </div>
        <b className="ps-card-title">{bn ? 'মানিব্যাগ চুরি: আপনার করণীয়' : 'Stolen wallet: what to do'}</b>
        <p>
          {bn
            ? 'নেটওয়ার্ক ছাড়াও যাচাই করা ধারা ও করণীয় দেখানো হচ্ছে।'
            : 'Verified sections and next steps, shown without any network.'}
        </p>
        <div className="ps-source">
          <BookOpen className="h-3 w-3" />
          <span>{bn ? 'দণ্ডবিধি, ১৮৬০ · ধারা ৩৭৯' : 'Penal Code, 1860 · s.379'}</span>
        </div>
      </div>
      <div className="ps-pack ps-rise" style={{ animationDelay: '450ms' }}>
        <span className="ps-pack-icon">
          <FileText className="h-3.5 w-3.5" />
        </span>
        <span>
          <b>{bn ? 'আপনার খসড়া এই ফোনেই' : 'Your drafts stay on this phone'}</b>
          <small>{bn ? 'নেটওয়ার্ক ছাড়াও খোলা ও সম্পাদনা করা যায়' : 'Open and edit them with no network'}</small>
        </span>
      </div>
      <div className="ps-pack ps-rise" style={{ animationDelay: '650ms' }}>
        <span className="ps-pack-ring" />
        <span>
          <b>{bn ? 'আইন ভাণ্ডার প্রস্তুত' : 'Law pack ready'}</b>
          <small>{bn ? 'অ্যান্ড্রয়েড অ্যাপে' : 'In the Android app'}</small>
        </span>
      </div>
    </div>
  );
}
