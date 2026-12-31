'use client';

/**
 * "From your story to a ready application": the four steps on a stitched rail, beside a stage where the
 * case file (a sheet of paper) fills in as the same step plays on a 3D phone. The phone has real thickness,
 * follows the pointer (or a finger drag) and turns to a new pose for each step. Pure CSS 3D and one rAF loop, no 3D library: nothing heavy
 * on the landing page. Autoplay pauses on hover/focus, when the section is off screen or the tab is
 * hidden, and stops for good once the visitor picks a step; with prefers-reduced-motion nothing moves
 * on its own.
 *
 * The screen is an illustration of the app's flow. Its example (a stolen wallet: Penal Code s.379,
 * up to 3 years, a fine or both; a GD at the police station) matches the verified corpus answer.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUp,
  AudioLines,
  BookOpen,
  Camera,
  Check,
  ChevronRight,
  Copy,
  Download,
  FileText,
  FolderOpen,
  Hand,
  Languages,
  MessageCircle,
  MessageSquare,
  Mic,
  RotateCcw,
  Scale,
  X,
} from 'lucide-react';
import { useApp } from '@/components/AppContext';

type SceneId = 'ask' | 'answer' | 'casefile' | 'draft';

interface Scene {
  id: SceneId;
  title: [string, string];
  body: [string, string];
  /** Resting pose of the phone for this step, in degrees. */
  pose: { rx: number; ry: number };
}

const SCENES: Scene[] = [
  {
    id: 'ask',
    title: ['বলুন, লিখুন বা চিঠির ছবি দিন', 'Speak, write, or snap a notice'],
    body: [
      'এজেন্ট মোডে মুখে কথা বলুন, নিজের ভাষায় লিখুন, কিংবা কোনো চিঠি বা নোটিশের ছবি তুলে দিন।',
      'Talk live in Agent Mode, type in your own words, or snap a photo of a letter or legal notice.',
    ],
    pose: { rx: 3, ry: -13 },
  },
  {
    id: 'answer',
    title: ['সহজ ব্যাখ্যা ও যাচাইকৃত আইন', 'Plain answer & verified law'],
    body: [
      'বাংলাদেশ কোডের আসল ধারা ও আপনার অধিকার সহজ কথায় বুঝিয়ে দেয়, যাচাইকৃত উৎসসহ।',
      'Explains your rights and exact Bangladesh Code sections in plain words, linked straight to the statute.',
    ],
    pose: { rx: 3, ry: -8 },
  },
  {
    id: 'casefile',
    title: ['স্বয়ংক্রিয় লাইভ কেস ফাইল', 'Live case file built as you talk'],
    body: [
      'কথা এগোলেই ঘটনা, প্রয়োজনীয় কাগজ, সরকারি ফি আর করণীয় তালিকা এক ফাইলে গুছিয়ে নেয়।',
      'Facts, required papers, official fees, and your action checklist fill in automatically in one private file.',
    ],
    pose: { rx: 3, ry: -11 },
  },
  {
    id: 'draft',
    title: ['আবেদন ও কেস শিট প্রস্তুত', 'Ready application & case sheet'],
    body: [
      'কেস ফাইলের তথ্য থেকেই জিডি বা অভিযোগপত্র তৈরি হয়। এক ক্লিকে প্রিন্ট বা পিডিএফ নিন।',
      'Your GD or complaint auto-fills from the case file. Copy, print, or download a clean A4 PDF in one tap.',
    ],
    pose: { rx: 4, ry: -7 },
  },
];

const SCENE_MS = 4200;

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
  const [chosen, setChosen] = useState(false); // the visitor picked a step: stop playing on our own

  const sectionRef = useRef<HTMLElement | null>(null);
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

  // In view?
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const paused = !started || chosen || reduced || hovering || dragging || !inView;

  // Autoplay; the thread to the next step is stitched by rAF (pauses keep the elapsed time).
  const elapsed = useRef(0);
  useEffect(() => {
    elapsed.current = 0;
    progressRef.current?.style.setProperty('--sewn', '0%');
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
      progressRef.current?.style.setProperty('--sewn', `${(p * 100).toFixed(1)}%`);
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
    let prev = t0;
    let lastRx = Number.NaN;
    let lastRy = Number.NaN;
    const small = window.matchMedia('(max-width: 639px)');
    const loop = (now: number) => {
      if (document.hidden) {
        prev = now;
        raf = requestAnimationFrame(loop);
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;
      // On a small screen the phone stands almost straight: easier to read, and less movement beside the text.
      const full = SCENES[activeRef.current].pose;
      const pose = small.matches ? { rx: full.rx * 0.3, ry: full.ry * 0.3 } : full;
      const float = reduced ? 0 : Math.sin((now - t0) / 1400) * (small.matches ? 0.4 : 1.2);
      const goalRx = pose.rx + target.current.rx + dragOffset.current.rx + float * 0.5;
      const goalRy = pose.ry + target.current.ry + dragOffset.current.ry + float;
      const speed = drag.current ? 18 : 6.5;
      const k = reduced ? 1 : 1 - Math.exp(-dt * speed);
      current.current.rx += (goalRx - current.current.rx) * k;
      current.current.ry += (goalRy - current.current.ry) * k;
      const phone = phoneRef.current;
      if (phone) {
        const { rx, ry } = current.current;
        if (Number.isNaN(lastRx) || Math.abs(rx - lastRx) > 0.005 || Math.abs(ry - lastRy) > 0.005) {
          lastRx = rx;
          lastRy = ry;
          phone.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
          phone.style.setProperty('--glare-x', `${50 - ry * 2.2}%`);
          phone.style.setProperty('--shadow-x', `${ry * 1.4}px`);
        }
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

  const go = (i: number) => {
    setChosen(true);
    setActive(i);
  };
  const onTabKey = (e: React.KeyboardEvent) => {
    const step = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (active + step + SCENES.length) % SCENES.length;
    go(next);
    document.getElementById(`ps-tab-${SCENES[next].id}`)?.focus();
  };
  const scene = SCENES[active];

  return (
    <section
      ref={sectionRef}
      id="see-it-work"
      aria-labelledby="see-it-work-title"
      className="ps-section border-b border-border-light/80 py-10 sm:py-16 lg:py-20 scroll-mt-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="ps-layout">
          <div className="ps-intro">
            <h2 id="see-it-work-title" className="home-title">
              {t('কথা বলা থেকে আবেদন তৈরি, চার ধাপে', 'From your story to a ready application, in four steps')}
            </h2>
            <p className="home-lead hidden sm:block">
              {t(
                'আপনি শুধু ঘটনাটা বলুন। প্রতি ধাপে কেস ফাইল নিজে থেকেই ভরে ওঠে।',
                'You tell the story. The case file fills itself in at every step.'
              )}
            </p>
          </div>

          <div
            className="ps-controls"
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
            onFocus={() => setHovering(true)}
            onBlur={() => setHovering(false)}
          >
            <div role="tablist" aria-label={t('MyLaws যেভাবে কাজ করে', 'How MyLaws works')} className="ps-rail" onKeyDown={onTabKey}>
              {SCENES.map((s, i) => {
                const on = i === active;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    id={`ps-tab-${s.id}`}
                    aria-selected={on}
                    aria-controls="ps-screen"
                    tabIndex={on ? 0 : -1}
                    onClick={() => go(i)}
                    className="ps-stop"
                    data-state={on ? 'on' : i < active ? 'done' : 'ahead'}
                  >
                    <span className="ps-node">{digits(i + 1, bn)}</span>
                    {i < SCENES.length - 1 && (
                      <span className="ps-thread" aria-hidden="true">
                        <span ref={on ? progressRef : undefined} className="ps-thread-sewn" />
                      </span>
                    )}
                    <span className="ps-stop-text">
                      <span className={`${bn ? 'font-anek' : 'font-display'} ps-stop-title`}>{L(s.title)}</span>
                      <span className="ps-stop-body">
                        <span>{L(s.body)}</span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Phones: the rail above shows numbers only, and the open step's words appear once, here. The
                height is fixed so the page does not jump when the steps play. */}
            <div className="sm:hidden mt-4 min-h-[6.75rem]" aria-hidden="true">
              <p className={`${bn ? 'font-anek' : 'font-display'} text-lg font-bold leading-snug text-primary-light`}>{L(scene.title)}</p>
              <p className="mt-1 font-hind text-base leading-relaxed text-secondary-light">{L(scene.body)}</p>
            </div>
          </div>

          <div className="ps-actions-row">
            <Link href="/ask?mode=agent" className="btn-ink max-sm:w-full">
              <AudioLines className="h-[18px] w-[18px] text-[#E8CF9C]" aria-hidden="true" />
              {t('এজেন্ট মোড চালু করুন', 'Try Agent Mode')}
            </Link>
            <Link href="/ask" className="btn-line max-sm:w-full">
              <MessageSquare className="h-[18px] w-[18px]" aria-hidden="true" />
              {t('চ্যাটে প্রশ্ন করুন', 'Ask in Chat')}
            </Link>
          </div>

          {/* Stage: the case file on paper, and the phone in front of it */}
          <div
            ref={stageRef}
            className={`ps-stage select-none ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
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
            <CaseSheet bn={bn} step={active} />

            <div className="ps-phone-spot">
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
                      <StatusBar />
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
              </div>
            </div>

            {!reduced && (
              <div className="ps-hint" aria-hidden="true">
                <Hand className="h-4 w-4" />
                {t('ফোনটা টেনে ঘোরান', 'Drag the phone to turn it')}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * The case file as a sheet of paper. Its four parts have the names used in Agent Mode (CaseFilePanel) and are
 * written in as the steps play. Decorative: the phone panel and the step text say the same for screen readers.
 */
function CaseSheet({ bn, step }: { bn: boolean; step: number }) {
  const parts: Array<{ label: string; lines: string[] }> = bn
    ? [
        { label: 'যা হয়েছে', lines: ['মানিব্যাগ চুরি, ভেতরে ব্যাংক কার্ড ছিল'] },
        { label: 'যে আইন কাজে লাগবে', lines: ['দণ্ডবিধি, ১৮৬০: ধারা ৩৭৯ (চুরি)'] },
        { label: 'এরপর যা করবেন', lines: ['কার্ড বন্ধ করুন', 'থানায় জিডি করুন, ফি লাগে না', 'সিলযুক্ত কপি রাখুন'] },
        { label: 'দরখাস্ত', lines: ['জিডির আবেদন, প্রিন্টের জন্য তৈরি'] },
      ]
    : [
        { label: 'What happened', lines: ['Wallet stolen, with bank cards inside'] },
        { label: 'Law that applies', lines: ['Penal Code, 1860: section 379 (theft)'] },
        { label: 'What to do next', lines: ['Block the cards', 'File a GD at the police station, no fee', 'Keep the stamped copy'] },
        { label: 'Application', lines: ['GD application, ready to print'] },
      ];
  return (
    <div className="cs-sheet" aria-hidden="true">
      <p className="cs-title">{bn ? 'কেস ফাইল' : 'Case file'}</p>
      {parts.map((part, i) => (
        <div key={part.label} className="cs-part" data-written={i <= step} data-now={i === step}>
          <p className="cs-label">
            <span>{part.label}</span>
            <Check className="h-4 w-4" />
          </p>
          {part.lines.map((line, n) => (
            <p key={line} className="cs-line" style={{ ['--d' as string]: `${250 + n * 240}ms` } as React.CSSProperties}>
              <span>{line}</span>
            </p>
          ))}
        </div>
      ))}
    </div>
  );
}

/* ---------------------------------------------------------------- phone screen parts */

function StatusBar() {
  return (
    <div className="ps-status">
      <span>10:30</span>
      <span className="flex items-center gap-1">
        <span className="ps-bars">
          <i /> <i /> <i /> <i />
        </span>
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
      <span className="flex items-center gap-2">
        <span className="ps-menu">
          <i />
          <i />
          <i />
        </span>
        <span className="ps-brand">
          <Scale className="h-3 w-3 text-[#102332]" />
          <span>MyLaws</span>
        </span>
      </span>
      <span className="ps-lang">
        <Languages className="h-2.5 w-2.5 text-[#825A23]" />
        {bn ? 'বাংলা' : 'English'}
      </span>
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
      if (i < text.length) timer = window.setTimeout(step, 28);
    }, 220);
    let timer = startDelay;
    return () => window.clearTimeout(timer);
  }, [text, run, reduced]);
  return text.slice(0, n);
}

/** Steps ticked so far on the checklist screen, in time with the CSS ticks (450 ms + 500 ms per step). */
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
    const timers = Array.from({ length: total }, (_, i) => window.setTimeout(() => setN(i + 1), 450 + i * 500));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [total, run, reduced]);
  return n;
}

const BN_DIGITS = '০১২৩৪৫৬৭৮৯';
const digits = (n: number, bn: boolean) => (bn ? String(n).replace(/\d/g,(d) => BN_DIGITS[Number(d)]) : String(n));

function SceneScreen({ id, bn, active, reduced }: { id: SceneId; bn: boolean; active: boolean; reduced: boolean }) {
  const q = bn ? QUESTION[0] : QUESTION[1];
  const typed = useTyping(q, active && id === 'ask', reduced);
  const ticked = useTicked(3, active && id === 'casefile', reduced);

  if (id === 'ask') {
    const done = typed.length === q.length;
    return (
      <div className="ps-pane ps-start-pane">
        <div className="ps-mode-pill">
          <span>{bn ? 'চ্যাট' : 'Chat'}</span>
          <b className="is-on">
            <AudioLines className="h-2.5 w-2.5" />
            {bn ? 'এজেন্ট' : 'Agent'}
          </b>
        </div>
        <div className="ps-start-head">
          <b>{bn ? 'বলুন, কী হয়েছে?' : 'Tell me what happened'}</b>
          <small>
            {bn
              ? 'নিজের ভাষায় বলুন। আইন, কাগজ, ফি আর দরখাস্ত এক ফাইলে গুছিয়ে দেব।'
              : 'Say it in your own words. Law, papers, fees and draft in one file.'}
          </small>
        </div>
        <div className="ps-kantha-wrap">
          <span className="ps-kantha-ring">
            <svg viewBox="-14 -14 128 128" aria-hidden="true">
              {Array.from({ length: 16 }, (_, i) => (
                <g key={`p${i}`} className="ps-kantha-petal" transform={`rotate(${(360 / 16) * i} 50 50)`}>
                  <path d="M42.6 7.5 C41.5 0 46 -5 50 -9 C54 -5 58.5 0 57.4 7.5" />
                  <path d="M50 4 V-2" />
                </g>
              ))}
              {Array.from({ length: 40 }, (_, i) => (
                <line key={`s${i}`} x1="50" x2="50" y1="13.5" y2="11" transform={`rotate(${(360 / 40) * i} 50 50)`} />
              ))}
            </svg>
            <span className="ps-kantha-center">
              <Mic className="h-4 w-4" />
            </span>
          </span>
          <b>{bn ? 'কথা বলুন' : 'Talk now'}</b>
        </div>
        <div className="ps-agent-composer">
          <Camera className="h-3 w-3 shrink-0 text-[#825a23]" />
          <span className={`ps-input ${done ? 'is-empty' : ''}`}>
            {done ? (bn ? 'অথবা এখানে লিখুন' : 'Or write it here') : typed}
            {!done && <span className="ps-caret" />}
          </span>
          <span className={`ps-send-circle ${done ? 'is-sent' : ''}`}>
            <ArrowUp className="h-3 w-3" />
          </span>
        </div>
        <div className="ps-photo-start">
          <Camera className="h-3.5 w-3.5 shrink-0 text-[#825a23]" />
          <span>
            <b>{bn ? 'চিঠি বা নোটিশ পেয়েছেন?' : 'Got a letter or a notice?'}</b>{' '}
            {bn ? 'ছবি তুলে দিন, কী লেখা আছে বুঝিয়ে দেব।' : 'Take a photo and I will explain what it says.'}
          </span>
        </div>
        <p className="ps-start-small">
          {bn
            ? 'এজেন্ট মানুষ বা আইনজীবী নয়। এনআইডি বা পিন বলবেন না।'
            : 'Not a lawyer. Do not say an NID number, PIN or password.'}
        </p>
      </div>
    );
  }

  if (id === 'answer') {
    return (
      <div className="ps-pane ps-pane-flush">
        <div className="ps-desk-bar">
          <span className="ps-file-btn">
            <FolderOpen className="h-3 w-3 shrink-0" />
            <span>{bn ? 'কেস ফাইল' : 'Case file'}</span>
            <b>{digits(3, bn)}</b>
            <span className="ps-stitch-bar" aria-hidden="true">
              <i className="is-on" />
              <i className="is-on" />
              <i />
              <i />
            </span>
            <ChevronRight className="h-3 w-3 shrink-0" />
          </span>
          <span className="ps-desk-reset" aria-hidden="true">
            <RotateCcw className="h-3 w-3" />
          </span>
        </div>
        <div className="ps-talk-scroll">
          <div className="ps-you ps-pop">{q}</div>
          <div className="ps-agent-msg ps-rise" style={{ animationDelay: '120ms' }}>
            <p>
              {bn
                ? 'অসৎ উদ্দেশ্যে মানিব্যাগ নেওয়া দণ্ডবিধির ধারা ৩৭৯ অনুযায়ী চুরি (সর্বোচ্চ ৩ বছর কারাদণ্ড বা জরিমানা)। আগে ব্যাংক কার্ড বন্ধ করুন, এরপর থানায় জিডি করুন।'
                : 'Taking your wallet dishonestly is theft under Penal Code s.379 (up to 3 years or fine). Block your cards first, then file a GD at your nearest police station.'}
            </p>
            <div className="ps-laws ps-rise" style={{ animationDelay: '260ms' }}>
              <span className="ps-law-act">{bn ? 'দণ্ডবিধি, ১৮৬০' : 'Penal Code, 1860'}</span>
              <span className="ps-law-pill">{bn ? 'ধারা ৩৭৯' : 'Section 379'}</span>
            </div>
          </div>
        </div>
        <div className="ps-dock">
          <div className="ps-asks">
            <span className="ps-tap">{bn ? 'এখন কী করব?' : 'What do I do now?'}</span>
            <span className="ps-tap">{bn ? 'কী কাগজ লাগবে?' : 'Which papers?'}</span>
          </div>
          <div className="ps-say">
            <div className="ps-agent-composer">
              <Camera className="h-3 w-3 shrink-0 text-[#825a23]" />
              <span className="ps-input is-empty">
                {bn ? 'লিখুন, বা মাইকে চাপ দিন' : 'Write, or press the mic'}
              </span>
            </div>
            <span className="ps-mini-mic" aria-hidden="true">
              <Mic className="h-3 w-3" />
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (id === 'casefile') {
    const stages = [
      { label: bn ? 'কী হয়েছে' : 'Your story', done: true, icon: MessageCircle },
      { label: bn ? 'আইন' : 'Law', done: true, icon: BookOpen },
      { label: bn ? 'কাগজ' : 'Papers', done: true, icon: FolderOpen },
      { label: bn ? 'দরখাস্ত' : 'Application', done: false, icon: FileText },
    ];
    const steps = bn
      ? ['ব্যাংক ও বিকাশ/নগদ কার্ড বন্ধ করুন', 'নিকটস্থ থানায় জিডি করুন', 'জিডির সিলযুক্ত কপি রাখুন']
      : ['Block bank & mobile-wallet cards', 'File a GD at the nearest police station', 'Keep the stamped GD copy'];
    return (
      <div className="ps-pane ps-pane-flush ps-folder-pane">
        <div className="ps-folder-head">
          <b>{bn ? 'কেস ফাইল' : 'Case file'}</b>
          <X className="h-3 w-3 text-[#4a453e]" aria-hidden="true" />
        </div>
        <div className="ps-folder-body">
          <p className="ps-folder-title">{bn ? 'মানিব্যাগ চুরি — জিডি' : 'Stolen wallet — GD'}</p>
          <ol className="ps-stages">
            {stages.map(({ label, done, icon: Icon }) => (
              <li key={label} data-done={done}>
                <span className="ps-stage-dot">
                  {done ? <Check className="h-2.5 w-2.5" /> : <Icon className="h-2.5 w-2.5" />}
                </span>
                <span>{label}</span>
              </li>
            ))}
          </ol>
          <section className="ps-folder-part">
            <div className="ps-folder-part-head">
              <h3>{bn ? 'এরপর যা করবেন' : 'What to do next'}</h3>
              <span>{digits(ticked, bn)}/{digits(3, bn)}</span>
            </div>
            <ul className="ps-stitch-checks">
              {steps.map((s, i) => (
                <li key={s} data-checked={i < ticked}>
                  <span className="ps-stitch-box">
                    <Check className="h-2.5 w-2.5" />
                  </span>
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </section>
          <section className="ps-guide">
            <h3>{bn ? 'সরকারি নিয়ম: সাধারণ ডায়েরি (জিডি)' : 'The official way: General Diary'}</h3>
            <div className="ps-guide-row">
              <span>{bn ? 'সরকারি ফি' : 'Official fee'}</span>
              <b>{bn ? 'বিনামূল্যে (০ ৳)' : 'Free (৳0)'}</b>
            </div>
          </section>
          <p className="ps-folder-note">
            {bn ? 'এই ফাইল শুধু এই ব্রাউজার ট্যাবে থাকে।' : 'This file stays only in this browser tab.'}
          </p>
        </div>
      </div>
    );
  }

  // draft — replica of ApplicationCard + CaseFilePanel export buttons
  return (
    <div className="ps-pane ps-pane-flush ps-folder-pane">
      <div className="ps-folder-head">
        <b>{bn ? 'কেস ফাইল' : 'Case file'}</b>
        <X className="h-3 w-3 text-[#4a453e]" aria-hidden="true" />
      </div>
      <div className="ps-folder-body">
        <div className="ps-app-card">
          <p className="ps-app-name">
            <FileText className="h-3.5 w-3.5 shrink-0 text-[#102332]" />
            <span>{bn ? 'সাধারণ ডায়েরি (জিডি) আবেদন' : 'General Diary (GD) application'}</span>
          </p>
          <span className="ps-stitch-bar" aria-hidden="true">
            <i className="is-on" />
            <i className="is-on" />
            <i className="is-on" />
            <i className="is-on" />
          </span>
          <p className="ps-app-quiet">
            {bn
              ? 'সব তথ্য বসেছে। জমা দেওয়ার আগে পড়ে মিলিয়ে নিন।'
              : 'All details are in. Read and check before you submit.'}
          </p>
          <div className="ps-mini-doc">
            <small>{bn ? 'বরাবর, অফিসার ইনচার্জ' : 'To: Officer-in-Charge'}</small>
            <small className="ps-doc-subj">{bn ? 'বিষয়: মানিব্যাগ চুরি প্রসঙ্গে' : 'Subject: Theft of my wallet'}</small>
            <div className="ps-lines">
              {[92, 80, 95, 68, 86, 52].map((w, i) => (
                <i key={i} style={{ ['--w' as string]: `${w}%`, ['--d' as string]: `${120 + i * 80}ms` } as React.CSSProperties} />
              ))}
            </div>
            <div className="ps-sign">
              <span />
              <small>{bn ? 'আবেদনকারীর স্বাক্ষর' : 'Applicant’s signature'}</small>
            </div>
          </div>
          <span className="ps-app-primary">{bn ? 'দরখাস্ত খুলে পড়ুন' : 'Open and read it'}</span>
        </div>
        <div className="ps-take-row ps-rise" style={{ animationDelay: '620ms' }}>
          <span className="ps-app-outline ps-app-outline-wide">
            <Download className="h-3 w-3 shrink-0" />
            <span>{bn ? 'উকিলকে দেখানোর পিডিএফ' : 'PDF for a lawyer'}</span>
          </span>
          <span className="ps-app-outline">
            <Copy className="h-3 w-3 shrink-0" />
            <span>{bn ? 'কপি' : 'Copy'}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
