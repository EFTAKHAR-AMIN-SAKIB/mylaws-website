'use client';

/**
 * Interactive 3D phone preview for the landing page: the MyLaws flow (ask → cited answer → checklist →
 * draft) played on a phone with real thickness that follows the pointer (or a finger drag)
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
  Smartphone,
  X,
} from 'lucide-react';
import { useApp } from '@/components/AppContext';

type SceneId = 'ask' | 'answer' | 'casefile' | 'draft';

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
    icon: Mic,
    title: ['বলুন, লিখুন বা চিঠির ছবি দিন', 'Speak, write, or snap a notice'],
    body: [
      'এজেন্ট মোডে মুখে কথা বলুন, নিজের ভাষায় লিখুন, কিংবা কোনো চিঠি বা নোটিশের ছবি তুলে দিন।',
      'Talk live in Agent Mode, type in your own words, or snap a photo of a letter or legal notice.',
    ],
    pose: { rx: 6, ry: -18 },
    callout: ['কণ্ঠ · লেখা · ছবির পাঠক', 'Voice · Text · Photo reader'],
  },
  {
    id: 'answer',
    icon: BookOpen,
    title: ['সহজ ব্যাখ্যা ও যাচাইকৃত আইন', 'Plain answer & verified law'],
    body: [
      'বাংলাদেশ কোডের আসল ধারা ও আপনার অধিকার সহজ কথায় বুঝিয়ে দেয়, যাচাইকৃত উৎসসহ।',
      'Explains your rights and exact Bangladesh Code sections in plain words, linked straight to the statute.',
    ],
    pose: { rx: 4, ry: -6 },
    callout: ['দণ্ডবিধি ১৮৬০ · ধারা ৩৭৯', 'Penal Code 1860 · s.379'],
  },
  {
    id: 'casefile',
    icon: FolderOpen,
    title: ['স্বয়ংক্রিয় লাইভ কেস ফাইল', 'Live case file built as you talk'],
    body: [
      'কথা এগোলেই ঘটনা, প্রয়োজনীয় কাগজ, সরকারি ফি আর করণীয় তালিকা এক ফাইলে গুছিয়ে নেয়।',
      'Facts, required papers, official fees, and your action checklist fill in automatically in one private file.',
    ],
    pose: { rx: 5, ry: 10 },
    callout: ['কাগজ · সরকারি ফি · করণীয়', 'Papers · Fees · Checklist'],
  },
  {
    id: 'draft',
    icon: FileText,
    title: ['আবেদন ও কেস শিট প্রস্তুত', 'Ready application & case sheet'],
    body: [
      'কেস ফাইলের তথ্য থেকেই জিডি বা অভিযোগপত্র তৈরি হয় — এক ক্লিকে প্রিন্ট বা পিডিএফ নিন।',
      'Your GD or complaint auto-fills from the case file — copy, print, or download a clean A4 PDF in one tap.',
    ],
    pose: { rx: 7, ry: -12 },
    callout: ['অটো-ফিলড · A4 PDF · বাংলা', 'Auto-filled · A4 PDF · Bangla'],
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
    const small = window.matchMedia('(max-width: 639px)');
    const loop = (now: number) => {
      // On a small screen the phone stands almost straight: easier to read, and less movement beside the text.
      const full = SCENES[activeRef.current].pose;
      const pose = small.matches ? { rx: full.rx * 0.3, ry: full.ry * 0.3 } : full;
      const float = reduced ? 0 : Math.sin((now - t0) / 1400) * (small.matches ? 0.4 : 1.2);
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
      className="ps-section relative overflow-hidden border-b border-border-light/80 py-8 sm:py-16 scroll-mt-16"
    >
      <div className="ps-aurora" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-sm:text-left space-y-2.5 mb-4 sm:mb-8 max-w-2xl mx-auto">
          <div className="flex sm:justify-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DEC9] bg-[#FAF8F4] px-3 py-1 text-xs font-bold text-[#5C3F17] font-hind">
              <AudioLines className="h-3.5 w-3.5 text-accent-light" aria-hidden="true" />
              {t('চ্যাট ও এজেন্ট মোড · কণ্ঠ, লেখা ও ছবি', 'Chat & Agent Mode · Voice, text & photo')}
            </span>
          </div>
          <h2
            id="see-it-work-title"
            className={`${bn ? 'font-anek font-extrabold leading-[1.3]' : 'font-display font-bold leading-tight'} text-2xl sm:text-4xl text-primary-light tracking-tight [text-wrap:balance]`}
          >
            {t('কথা বলা থেকে আবেদন তৈরি, চার ধাপে', 'From your story to a ready application, in four steps')}
          </h2>
          <p className="hidden sm:block text-base text-secondary-light font-hind">
            {t('যেকোনো ধাপে চাপ দিয়ে দেখুন MyLaws কীভাবে পুরো কেস ফাইল গুছিয়ে দেয়।', 'Tap any step to see how MyLaws builds your case file.')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-10 items-center">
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
              className="ps-steps relative max-sm:grid max-sm:grid-cols-4 max-sm:gap-2 sm:flex lg:flex-col gap-2.5 sm:overflow-x-auto lg:overflow-visible snap-x snap-mandatory sm:-mx-4 sm:px-4 lg:mx-0 lg:px-0 sm:pb-2 lg:pb-0"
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
                    className={`ps-step group relative sm:shrink-0 snap-start sm:w-[46%] lg:w-full text-left rounded-xl sm:rounded-2xl border max-sm:shadow-none px-2 py-2 sm:px-4 sm:py-3.5 transition-all duration-300 ${
                      on
                        ? 'border-accent-light/40 bg-surface-cardLight shadow-[0_10px_30px_-12px_rgba(130,90,35,0.35)]'
                        : 'border-border-light bg-surface-light/60 hover:bg-surface-cardLight hover:border-border-accentLight'
                    }`}
                  >
                    <div className="flex items-start justify-center sm:justify-start gap-3">
                      <span
                        className={`sm:mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors duration-300 ${
                          on ? 'bg-[#141210] text-[#E8CF9C]' : 'bg-accent-light/10 text-accent-light'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0 sr-only sm:not-sr-only">
                        <span className="flex items-center gap-2">
                          <span className="text-sm font-bold text-accent-light">
                            {digits(i + 1, bn)}
                          </span>
                          <span className={`${bn ? 'font-anek' : 'font-display'} text-base font-bold text-primary-light leading-snug`}>
                            {L(s.title)}
                          </span>
                        </span>
                        <span
                          className={`ps-step-body block font-hind text-base leading-relaxed text-secondary-light ${on ? 'is-open' : ''}`}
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

            {/* Phones: the tabs above are icons only, and the open step's words appear once, here. The height is
                fixed so the page does not jump when the steps play. */}
            <div className="sm:hidden mt-4 min-h-[6.75rem]" aria-hidden="true">
              <p className={`${bn ? 'font-anek' : 'font-display'} text-lg font-bold leading-snug text-primary-light`}>
                {digits(active + 1, bn)}. {L(scene.title)}
              </p>
              <p className="mt-1 font-hind text-base leading-relaxed text-secondary-light">{L(scene.body)}</p>
            </div>

            <div className="mt-1 sm:mt-5 flex flex-wrap sm:justify-center lg:justify-start gap-2.5">
              <Link
                href="/ask?mode=agent"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#102332] min-h-[48px] sm:min-h-[44px] max-sm:w-full px-4 py-2.5 text-base font-bold text-white font-hind shadow-sm hover:bg-[#1F4560] transition-colors active-press"
              >
                <AudioLines className="h-4 w-4 text-[#E8CF9C]" />
                {t('এজেন্ট মোড চালু করুন', 'Try Agent Mode')}
                <ArrowRight className="h-3.5 w-3.5 text-white/75" />
              </Link>
              <Link
                href="/ask"
                className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-border-light bg-surface-cardLight min-h-[44px] px-4 py-2.5 text-base font-bold text-primary-light font-hind hover:border-accent-light hover:text-accent-light transition-colors active-press"
              >
                <MessageSquare className="h-4 w-4 text-accent-light" />
                {t('চ্যাটে প্রশ্ন করুন', 'Ask in Chat')}
              </Link>
              <Link
                href="/download"
                className="inline-flex items-center gap-2 rounded-xl border border-border-light bg-surface-cardLight min-h-[48px] sm:min-h-[44px] max-sm:w-full max-sm:justify-center px-4 py-2.5 text-base font-bold text-primary-light font-hind hover:border-accent-light hover:text-accent-light transition-colors active-press"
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
          <div className="ps-agent-msg ps-rise" style={{ animationDelay: '160ms' }}>
            <p>
              {bn
                ? 'অসৎ উদ্দেশ্যে মানিব্যাগ নেওয়া দণ্ডবিধির ধারা ৩৭৯ অনুযায়ী চুরি (সর্বোচ্চ ৩ বছর কারাদণ্ড বা জরিমানা)। আগে ব্যাংক কার্ড বন্ধ করুন, এরপর থানায় জিডি করুন।'
                : 'Taking your wallet dishonestly is theft under Penal Code s.379 (up to 3 years or fine). Block your cards first, then file a GD at your nearest police station.'}
            </p>
            <div className="ps-laws ps-rise" style={{ animationDelay: '360ms' }}>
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
                <i key={i} style={{ ['--w' as string]: `${w}%`, ['--d' as string]: `${180 + i * 110}ms` } as React.CSSProperties} />
              ))}
            </div>
            <div className="ps-sign">
              <span />
              <small>{bn ? 'আবেদনকারীর স্বাক্ষর' : 'Applicant’s signature'}</small>
            </div>
          </div>
          <span className="ps-app-primary">{bn ? 'দরখাস্ত খুলে পড়ুন' : 'Open and read it'}</span>
        </div>
        <div className="ps-take-row ps-rise" style={{ animationDelay: '900ms' }}>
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
