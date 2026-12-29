'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp, Camera, ChevronRight, FileText, FolderOpen, Mic, MicOff, PhoneOff, RotateCcw, Square, Volume2, VolumeX, X } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { useAuth } from '@/components/AuthContext';
import { UrgentHelp } from '@/components/UrgentHelp';
import { caseItemCount } from '@/lib/agent/caseFile';
import type { TalkEntry } from '@/lib/agent/transcript';
import { EVIDENCE_ACCEPT } from '@/lib/evidence';
import { useEscapeKey } from '@/lib/useEscapeKey';
import { ApplicationCard } from './ApplicationCard';
import { CaseFilePanel } from './CaseFilePanel';
import { LawChips } from './LawChips';
import { PhotoReader } from './PhotoReader';
import { stagesDone } from './Stages';
import { StitchBar } from './Stitch';
import { MAX_TYPED, useAgentCall, type CallProblem } from './useAgentCall';
import { VoiceRing } from './VoiceRing';
import s from './agent.module.css';

export function AgentMode({ onOpenLaw, onUseChat }: { onOpenLaw: (id: string) => void; onUseChat: () => void }) {
  const { lang, t, num } = useApp();
  const { user, loading: authLoading, openAuthModal } = useAuth();
  const call = useAgentCall({ lang, user });
  const { phase, activity, entries, file } = call;
  const [input, setInput] = useState('');
  const [fileOpen, setFileOpen] = useState(false);
  const [askClear, setAskClear] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const photoRef = useRef<HTMLInputElement>(null);
  const [minutesLeft, setMinutesLeft] = useState<number | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const talkRef = useRef<HTMLDivElement>(null);
  const followRef = useRef(true);
  const fileButtonRef = useRef<HTMLButtonElement>(null);
  const closeFileRef = useRef<HTMLButtonElement>(null);

  const closeFile = useCallback(() => {
    setFileOpen(false);
    fileButtonRef.current?.focus();
  }, []);
  useEscapeKey(fileOpen, closeFile);
  useEffect(() => {
    if (fileOpen) closeFileRef.current?.focus();
  }, [fileOpen]);

  // Follow the newest words, unless the person has scrolled up to read.
  useEffect(() => {
    const el = talkRef.current;
    if (!el || !followRef.current) return;
    el.scrollTop = el.scrollHeight;
    // A long written answer comes all at once: show its beginning, not its end.
    const newest = el.querySelector<HTMLElement>(':scope > [data-newest]');
    if (phase === 'resting' && newest) {
      const top = newest.getBoundingClientRect().top - el.getBoundingClientRect().top;
      if (top < 0) el.scrollTop += top - 12;
    }
  }, [entries, call.noting, call.urgent, call.problem, call.micHint, activity, file.application, phase]);

  const { endsAt } = call;
  useEffect(() => {
    if (!endsAt) return setMinutesLeft(null);
    const tick = () => setMinutesLeft(Math.ceil((endsAt - Date.now()) / 60_000));
    tick();
    const timer = setInterval(tick, 5_000);
    return () => clearInterval(timer);
  }, [endsAt]);

  const busy = phase === 'starting';
  /** The answer to a typed message is on its way (no voice line). */
  const writing = phase === 'resting' && (activity === 'thinking' || activity === 'searching');
  const wait = busy || writing || authLoading;
  const say = async (text: string) => {
    if (!text.trim() || wait) return false;
    followRef.current = true;
    return call.type(text);
  };
  const send = async () => {
    const text = input;
    if (!text.trim() || wait) return;
    setInput('');
    if (inputRef.current) inputRef.current.style.height = 'auto';
    if (!(await say(text))) setInput((now) => now || text);
  };

  const isLive = phase === 'live';
  // The sections found for the question that is being answered now.
  const lastYou = entries.map((e) => e.who).lastIndexOf('you');
  const foundNow = new Set(entries.slice(lastYou + 1).flatMap((e) => (e.who === 'law' ? (e.lawIds ?? []) : []))).size;
  const status = busy
    ? t('লাইন জুড়ছি…', 'Connecting…')
    : {
        listening: t('শুনছি, বলুন', 'Listening'),
        thinking: foundNow
          ? t(`${num(String(foundNow))}টা ধারা পেয়েছি, পড়ে দেখছি…`, foundNow === 1 ? 'Found 1 section, reading it…' : `Found ${foundNow} sections, reading them…`)
          : t('একটু ভাবছি…', 'Thinking…'),
        searching: t('আইন খুঁজছি…', 'Looking for the law…'),
        speaking: call.micOn ? t('বলছি। আপনি কথা বললে থেমে যাব', 'Speaking. Talk to stop me') : t('উত্তর দিচ্ছি', 'Answering'),
        quiet: isLive ? t('মাইক বন্ধ। লিখুন, বা মাইকে চাপ দিন', 'The mic is off. Type, or press the mic') : '',
        reconnecting: t('লাইন কেটে গেছে, আবার জুড়ছি…', 'Line dropped, connecting again…'),
      }[activity];

  const composer = (
    <div className={s.composer}>
      <button type="button" className={s.photoButton} disabled={wait} onClick={() => photoRef.current?.click()} aria-label={t('চিঠি বা নোটিশের ছবি দিন', 'Add a photo of a letter or notice')} title={t('চিঠি বা নোটিশের ছবি দিন', 'Add a photo of a letter or notice')}>
        <Camera className="h-6 w-6" aria-hidden="true" />
      </button>
      <input
        ref={photoRef}
        type="file"
        accept={EVIDENCE_ACCEPT}
        hidden
        data-testid="agent-photo"
        onChange={(e) => {
          setPhoto(e.target.files?.[0] ?? null);
          e.target.value = ''; // so the same photo can be chosen again
        }}
      />
      <textarea
        ref={inputRef}
        rows={1}
        value={input}
        maxLength={MAX_TYPED}
        aria-label={t('এজেন্টকে লিখুন', 'Write to the agent')}
        placeholder={phase === 'idle' ? t('অথবা এখানে লিখুন', 'Or write it here') : isLive ? t('লিখেও বলতে পারেন', 'You can also type') : t('লিখুন, বা মাইকে চাপ দিন', 'Write, or press the mic')}
        onChange={(e) => {
          setInput(e.target.value);
          e.target.style.height = 'auto';
          e.target.style.height = `${Math.min(e.target.scrollHeight, 128)}px`;
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && window.innerWidth > 768) {
            e.preventDefault();
            void send();
          }
        }}
      />
      <button type="button" className={s.send} disabled={!input.trim() || wait} onClick={send} aria-label={t('পাঠান', 'Send')}>
        <ArrowUp className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );

  const photoReader = photo && (
    <PhotoReader
      file={photo}
      read={call.readPhoto}
      onRetake={() => photoRef.current?.click()}
      onClose={() => setPhoto(null)}
      onUse={(letter) => {
        setPhoto(null);
        followRef.current = true;
        void call.type(`${t('কাগজের ছবি', 'Photo of a paper')}: ${letter.title || t('চিঠি', 'letter')}`, letter);
      }}
    />
  );

  const problem = call.problem && (
    <Problem
      problem={call.problem}
      signedIn={Boolean(user)}
      onSignIn={() => openAuthModal('login')}
      onUseChat={onUseChat}
      onWrite={() => {
        call.setProblem(null);
        inputRef.current?.focus();
      }}
      onRetry={() => void call.retry()}
      onClose={() => call.setProblem(null)}
    />
  );

  const micHint = call.micHint && call.micOn && (
    <div className={s.problem} role="alert" data-testid="agent-mic-hint">
      <p>
        {call.micHint === 'unheard'
          ? t('শব্দ পেয়েছি, কিন্তু কথাটা বুঝতে পারিনি। মাইকের কাছে এসে আরেকবার বলুন, বা লিখে বলুন।', 'I heard a sound but could not make out the words. Come closer and say it again, or type.')
          : t(
              `এই মাইক থেকে কোনো শব্দ আসছে না${call.mics?.current.name ? `: ${call.mics.current.name}` : ''}। কথা বলে দেখুন, না হলে অন্য মাইক বেছে নিন বা লিখে বলুন।`,
              `No sound is coming from this microphone${call.mics?.current.name ? `: ${call.mics.current.name}` : ''}. Try speaking; if nothing changes, choose another one or type.`
            )}
      </p>
      {call.micHint === 'silent' &&
        call.mics?.all
          .filter((m) => m.id !== call.mics?.current.id)
          .map((m) => (
            <button key={m.id} type="button" className={s.problemAction} onClick={() => void call.pickMic(m.id)}>
              {m.name}
            </button>
          ))}
    </div>
  );

  if (phase === 'idle' || (busy && entries.length === 0)) {
    return (
      <div className={s.start} data-testid="agent-start">
        <h1>{t('বলুন, কী হয়েছে?', 'Tell me what happened')}</h1>
        <p className={s.lead}>{t('নিজের ভাষায় বলুন। আইন, কাগজ, ফি আর দরখাস্ত, সব এক ফাইলে গুছিয়ে দেব।', 'Say it in your own words. I will put the law, papers, fees and application together in one file.')}</p>
        <button type="button" className={s.startButton} disabled={busy || authLoading} onClick={() => void call.talk()} data-testid="agent-talk">
          <VoiceRing petals activity={busy ? 'starting' : 'idle'}>
            <Mic className="h-9 w-9" aria-hidden="true" />
          </VoiceRing>
          <span aria-live="polite">{busy ? t('লাইন জুড়ছি…', 'Connecting…') : t('কথা বলুন', 'Talk now')}</span>
        </button>
        <div className={s.startWrite}>
          {call.urgent && <UrgentHelp kind={call.urgent} language={lang} />}
          {problem}
          {composer}
          {photoReader}
          <button type="button" className={s.photoStart} disabled={wait} onClick={() => photoRef.current?.click()}>
            <Camera className="h-6 w-6" aria-hidden="true" />
            <span>
              <b>{t('চিঠি বা নোটিশ পেয়েছেন?', 'Got a letter or a notice?')}</b> {t('ছবি তুলে দিন, কী লেখা আছে বুঝিয়ে দেব।', 'Take a photo and I will explain what it says.')}
            </span>
          </button>
          <div className={s.small}>
            <p>{t('এজেন্ট মানুষ বা আইনজীবী নয়, ভুল হতে পারে। এনআইডি নম্বর, পিন বা পাসওয়ার্ড বলবেন না।', 'The agent is not a person or a lawyer and can make mistakes. Do not say an NID number, PIN or password.')}</p>
            <details>
              <summary>{t('আমার কথা কোথায় যায়?', 'Where do my words go?')}</summary>
              <p>{t('উত্তর তৈরির জন্য আপনার কথা যায় Google-এ, আর লেখা যায় আমাদের AI সেবায়। কাগজের ছবি দিলে তা পড়ার জন্য যায় Meta-র AI সেবায়। MyLaws এর কিছুই জমা রাখে না। কেস ফাইল শুধু আপনার এই ব্রাউজার ট্যাবে থাকে।', 'To make the answer, your voice goes to Google and your writing to our AI services. A photo of a paper goes to Meta’s AI service to be read. MyLaws keeps none of it. The case file stays only in this browser tab.')}</p>
            </details>
          </div>
        </div>
      </div>
    );
  }

  const count = caseItemCount(file);
  const stages = Object.values(stagesDone(file));
  const sewn = stages.filter(Boolean).length;
  const lastWord = [...entries].reverse().find((e) => e.who !== 'law');
  const canSuggest = !wait && !call.noting && !input.trim() && lastWord?.who === 'agent' && !lastWord.open && (activity === 'quiet' || activity === 'listening');
  const asked = new Set(entries.filter((e) => e.who === 'you').map((e) => e.text.trim()));
  const usual = [t('এখন আমি কী করব?', 'What do I do now?'), t('কী কী কাগজ লাগবে?', 'Which papers do I need?'), ...(file.application ? [] : [t('দরখাস্ত তৈরি করে দিন', 'Prepare my application')])];
  const asks = canSuggest ? (file.asks.length ? file.asks : usual).filter((x) => !asked.has(x.trim())) : [];
  const micLabel = isLive ? (call.micOn ? t('মাইক বন্ধ করুন', 'Turn mic off') : t('মাইক চালু করুন', 'Turn mic on')) : t('মুখে বলুন', 'Talk');
  const startOver = askClear ? (
    <div className={s.clear} role="group" aria-label={t('নতুন করে শুরু', 'Start over')}>
      <p>{t('কথা আর কেস ফাইল মুছে যাবে।', 'This deletes the talk and the case file.')}</p>
      <button
        type="button"
        className={s.endCall}
        onClick={() => {
          setAskClear(false);
          call.clear();
        }}
      >
        {t('মুছে ফেলুন', 'Delete')}
      </button>
      <button type="button" className={s.control} autoFocus onClick={() => setAskClear(false)}>
        {t('রেখে দিন', 'Keep')}
      </button>
    </div>
  ) : null;
  return (
    <div className={s.desk} data-testid="agent-desk">
      <h1 className="sr-only">{t('MyLaws এজেন্ট', 'MyLaws agent')}</h1>
      <div className={s.talkSide}>
        <div className={s.bar}>
          {startOver ?? (
            <>
              <p className={s.talkTitle}>{file.title || t('নতুন কথা', 'New talk')}</p>
              <button ref={fileButtonRef} type="button" className={s.fileButton} onClick={() => setFileOpen(true)} aria-haspopup="dialog">
                <FolderOpen className="h-5 w-5" aria-hidden="true" />
                <span>{t('কেস ফাইল', 'Case file')}</span>
                {/* The number is drawn again when it grows, so the eye sees that something was added. */}
                {count > 0 && <b key={count}>{num(String(count))}</b>}
                <StitchBar done={sewn} of={stages.length} label={t(`${num(String(stages.length))}টার মধ্যে ${num(String(sewn))}টা ধাপ হয়েছে`, `${sewn} of ${stages.length} parts done`)} />
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
              {!isLive && (
                <button type="button" className={s.again} disabled={busy} onClick={() => setAskClear(true)} title={t('নতুন করে শুরু', 'Start over')}>
                  <RotateCcw className="h-5 w-5" aria-hidden="true" />
                  <span>{t('নতুন করে শুরু', 'Start over')}</span>
                </button>
              )}
            </>
          )}
        </div>

        <div
          ref={talkRef}
          className={s.talk}
          tabIndex={0}
          role="log"
          aria-label={t('কথোপকথন', 'Conversation')}
          onScroll={(e) => {
            const el = e.currentTarget;
            followRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
          }}
        >
          {entries.map((e, i) => e.who !== 'law' && <Entry key={e.id} entry={e} others={otherLaws(entries, i)} newest={i === entries.length - 1 && e.who === 'agent'} onOpenLaw={onOpenLaw} />)}
          {isLive && !entries.length && <p className={s.opening}>{t('লাইন জুড়েছে। এজেন্ট এখনই কথা শুরু করবে।', 'Connected. The agent is about to speak.')}</p>}
          {(writing || (isLive && activity === 'searching')) && (
            <p className={s.working} aria-hidden="true">
              <span />
              {status}
            </p>
          )}
          {file.application && !writing && <ApplicationCard application={file.application} onFill={call.edit.fillApplication} className={s.inTalk} />}
          {call.urgent && <UrgentHelp kind={call.urgent} language={lang} />}
          {problem}
          {micHint}
        </div>

        <div className={s.dock}>
          {asks.length > 0 && (
            <div className={s.asks} role="group" aria-label={t('পরের কথা', 'What to say next')} key={asks.join()}>
              {asks.map((text) => (
                <button key={text} type="button" className={s.tap} onClick={() => void say(text)}>
                  {num(text)}
                </button>
              ))}
            </div>
          )}
          <p className={isLive || busy ? s.status : 'sr-only'} role="status">
            {status}
            {isLive && minutesLeft !== null && minutesLeft <= 2 && <span>{t(`আর ${num(String(Math.max(1, minutesLeft)))} মিনিট বাকি`, `${Math.max(1, minutesLeft)} min left`)}</span>}
          </p>
          {photoReader}
          <div className={s.say}>
            {composer}
            <button
              type="button"
              className={s.micButton}
              data-live={isLive}
              disabled={busy || authLoading}
              aria-label={micLabel}
              title={micLabel}
              onClick={() => void (isLive ? call.toggleMic() : call.talk())}
              data-testid="agent-mic"
            >
              <VoiceRing activity={isLive ? activity : busy ? 'starting' : 'idle'} level={call.level}>
                {isLive && !call.micOn ? <MicOff className="h-6 w-6" aria-hidden="true" /> : <Mic className="h-6 w-6" aria-hidden="true" />}
              </VoiceRing>
            </button>
          </div>
          {isLive && (
            <div className={s.controls}>
              <button type="button" className={s.control} onClick={call.toggleVoice}>
                {call.voiceOn ? <VolumeX className="h-5 w-5" aria-hidden="true" /> : <Volume2 className="h-5 w-5" aria-hidden="true" />}
                <span>{call.voiceOn ? t('শব্দ বন্ধ', 'Sound off') : t('শব্দ চালু', 'Sound on')}</span>
              </button>
              {activity === 'speaking' && (
                <button type="button" className={s.control} onClick={call.hush}>
                  <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>{t('থামুন', 'Stop')}</span>
                </button>
              )}
              {call.micOn && call.mics && call.mics.all.length > 1 && (
                <select className={s.micPick} aria-label={t('কোন মাইক', 'Which microphone')} value={call.mics.current.id} onChange={(e) => void call.pickMic(e.target.value)}>
                  {call.mics.all.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              )}
              <button type="button" className={s.endCall} onClick={() => call.end()}>
                <PhoneOff className="h-5 w-5" aria-hidden="true" />
                <span>{t('কথা শেষ', 'End call')}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {fileOpen && <button type="button" className={s.shade} aria-label={t('বন্ধ করুন', 'Close')} tabIndex={-1} onClick={closeFile} />}
      <aside className={s.file} data-open={fileOpen} aria-label={t('কেস ফাইল', 'Case file')} {...(fileOpen ? { role: 'dialog', 'aria-modal': true } : {})}>
        <div className={s.fileHead}>
          <h2>{t('কেস ফাইল', 'Case file')}</h2>
          <button ref={closeFileRef} type="button" className={s.fileClose} onClick={closeFile} aria-label={t('বন্ধ করুন', 'Close')}>
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className={s.filePaper} tabIndex={0} role="group" aria-label={t('কেস ফাইলের লেখা', 'What is in the case file')}>
          <p className={s.noting} data-on={call.noting} aria-hidden={!call.noting}>
            {t('ফাইলে লিখছি…', 'Writing it down…')}
          </p>
          <CaseFilePanel
            file={file}
            edit={call.edit}
            onOpenLaw={(id) => {
              setFileOpen(false);
              onOpenLaw(id);
            }}
          />
          <p className={s.fileNote}>{t('এই ফাইল শুধু আপনার এই ব্রাউজার ট্যাবে থাকে।', 'This file stays only in this browser tab.')}</p>
        </div>
      </aside>
    </div>
  );
}

/** The sections that came up for the same question but that the answer did not name. Shown once, under its last words. */
function otherLaws(entries: TalkEntry[], at: number): string[] {
  if (entries[at].who !== 'agent' || entries[at].open) return [];
  let from = at;
  while (from > 0 && entries[from - 1].who !== 'you') from--;
  let to = at + 1;
  while (to < entries.length && entries[to].who !== 'you') to++;
  const turn = entries.slice(from, to);
  if (entries.slice(at + 1, to).some((e) => e.who === 'agent')) return [];
  const used = new Set(turn.flatMap((e) => e.used ?? []));
  return [...new Set(turn.flatMap((e) => e.lawIds ?? []))].filter((id) => !used.has(id));
}

function Entry({ entry, others, newest, onOpenLaw }: { entry: TalkEntry; others: string[]; newest: boolean; onOpenLaw: (id: string) => void }) {
  const { t, num } = useApp();
  const doubts = [
    ...(entry.unmatched?.length ? [t(`ধারা ${entry.unmatched.map(num).join(', ')}`, `section ${entry.unmatched.join(', ')}`)] : []),
    ...(entry.unsure ?? []).map(num),
  ];
  return (
    <div className={entry.who === 'you' ? s.you : s.agent} data-newest={newest || undefined}>
      <span className="sr-only">{entry.who === 'you' ? t('আপনি: ', 'You: ') : t('এজেন্ট: ', 'Agent: ')}</span>
      <p>{entry.text}</p>
      {entry.letter && (
        <details className={s.more}>
          <summary>
            <FileText className="mr-2 h-4 w-4" aria-hidden="true" />
            {t('কাগজে যা লেখা', 'What the paper says')}
          </summary>
          <p className={s.letterText}>{entry.letter.text}</p>
        </details>
      )}
      {doubts.length > 0 && (
        <div className={s.doubt} role="note">
          <p>{t('এগুলো আমাদের আইনের তালিকায় মেলাতে পারিনি। ব্যবহার করার আগে যাচাই করুন:', 'We could not match these in our law library. Check them before you use them:')}</p>
          <ul>
            {doubts.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
      )}
      {!!entry.used?.length && <LawChips ids={entry.used} onOpen={onOpenLaw} />}
      {others.length > 0 && (
        <details className={s.more}>
          <summary>{t(`কাছাকাছি আরও ${num(String(others.length))}টা ধারা`, others.length === 1 ? '1 more related section' : `${others.length} more related sections`)}</summary>
          <LawChips ids={others} onOpen={onOpenLaw} />
        </details>
      )}
    </div>
  );
}

function Problem({
  problem,
  signedIn,
  onSignIn,
  onUseChat,
  onWrite,
  onRetry,
  onClose,
}: {
  problem: CallProblem;
  signedIn: boolean;
  onSignIn: () => void;
  onUseChat: () => void;
  onWrite: () => void;
  onRetry: () => void;
  onClose: () => void;
}) {
  const { t } = useApp();
  const signIn = { label: t('লগইন করুন', 'Sign in'), run: onSignIn };
  const write = { label: t('লিখে বলুন', 'Write instead'), run: onWrite };
  const chat = { label: t('চ্যাটে যান', 'Go to Chat'), run: onUseChat };
  const say: Record<CallProblem, { text: string; action?: { label: string; run: () => void } }> = {
    mic_blocked: {
      text: t(
        'ব্রাউজার মাইক ব্যবহার করতে দেয়নি। ঠিকানার পাশের তালা চিহ্নে চাপ দিয়ে মাইক্রোফোন চালু করুন, তারপর আবার চেষ্টা করুন। চাইলে লিখেও বলতে পারেন।',
        'The browser did not allow the microphone. Press the lock sign beside the address, allow the microphone and try again. You can also type.'
      ),
    },
    mic_none: { text: t('কোনো মাইক পাওয়া যায়নি। মাইক লাগিয়ে আবার চেষ্টা করুন, বা লিখে বলুন।', 'No microphone found. Connect one and try again, or type.') },
    mic_insecure: {
      text: t('এই ঠিকানায় ব্রাউজার মাইক চালু করতে দেয় না। https দিয়ে সাইটটি খুলুন, বা লিখে বলুন।', 'The browser blocks the microphone on this address. Open the site with https, or type.'),
    },
    mic_failed: { text: t('মাইক কাজ করছে না। অন্য কোনো অ্যাপ মাইক ব্যবহার করছে কি না দেখুন, বা লিখে বলুন।', 'The microphone is not working. Check that no other app is using it, or type.') },
    agent_not_configured: { text: t('এজেন্ট এখনো চালু করা হয়নি। এখন চ্যাটে প্রশ্ন করতে পারেন।', 'The agent is not switched on yet. You can ask in Chat now.'), action: chat },
    agent_daily_limit: { text: t('আজ মুখে কথা বলার সীমা শেষ। লিখে বললে এজেন্ট একইভাবে কাজ করবে।', 'You have used today’s voice calls. Write instead; the agent works the same way.'), action: write },
    agent_guest_limit: { text: t('আজ লগইন ছাড়া মুখে কথা বলার সীমা শেষ। লগইন করুন, বা লিখে বলুন।', 'You have used today’s voice calls without an account. Sign in, or write instead.'), action: signIn },
    agent_busy: { text: t('কথা বলার লাইন এখন খালি নেই। লিখে বললে এজেন্ট একইভাবে কাজ করবে।', 'No voice line is free now. Write instead; the agent works the same way.'), action: write },
    rate_limited: { text: t('খুব তাড়াতাড়ি কয়েকবার চেষ্টা হয়েছে। এক মিনিট পরে আবার চেষ্টা করুন।', 'Too many tries in a short time. Try again in a minute.') },
    session_expired: { text: t('আপনার লগইনের মেয়াদ শেষ। আবার লগইন করুন।', 'Your sign-in has expired. Please sign in again.'), action: signIn },
    line_lost: { text: t('লাইন কেটে গেছে। ইন্টারনেট দেখে আবার কথা বলুন। আগের কথা রাখা আছে।', 'The line dropped. Check your internet and talk again. Your talk is kept.') },
    line_busy: { text: t('কথা বলার লাইন এখন খালি নেই। লিখে বললে এজেন্ট একইভাবে কাজ করবে।', 'No voice line is free now. Write instead; the agent works the same way.'), action: write },
    time_up: { text: t('এই কলের সময় শেষ। আবার কথা বললে এখান থেকেই শুরু হবে।', 'This call’s time is up. Talk again to go on from here.') },
    agent_unavailable: { text: t('কথা বলার লাইন এখন জুড়ছে না। লিখে বললে এজেন্ট একইভাবে কাজ করবে।', 'The voice line cannot be reached now. Write instead; the agent works the same way.'), action: write },
    write_limit: signedIn
      ? { text: t('আজ এজেন্টের সাথে লেখার সীমা শেষ। কাল আবার পারবেন, আর এখন চ্যাটে প্রশ্ন করতে পারেন।', 'You have reached today’s limit for writing to the agent. Come back tomorrow, or ask in Chat now.'), action: chat }
      : { text: t('আজ লগইন ছাড়া লেখার সীমা শেষ। লগইন করলে আরও লিখতে পারবেন।', 'You have reached today’s limit without an account. Sign in to write more.'), action: signIn },
    no_answer: { text: t('উত্তরটা আনতে পারিনি। ইন্টারনেট আছে কি না দেখে আবার চেষ্টা করুন।', 'The answer did not come through. Check your internet and try again.'), action: { label: t('আবার চেষ্টা করুন', 'Try again'), run: onRetry } },
  };
  const { text, action } = say[problem];
  return (
    <div className={s.problem} role="alert" data-testid="agent-problem">
      <p>{text}</p>
      {action && (
        <button type="button" className={s.problemAction} onClick={action.run}>
          {action.label}
        </button>
      )}
      <button type="button" className={s.problemClose} onClick={onClose} aria-label={t('বন্ধ করুন', 'Close')}>
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
