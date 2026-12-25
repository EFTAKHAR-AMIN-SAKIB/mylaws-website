'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp, FolderOpen, Mic, MicOff, PenLine, PhoneOff, Square, Trash2, Volume2, VolumeX, X } from 'lucide-react';
import { useApp } from '@/components/AppContext';
import { useAuth } from '@/components/AuthContext';
import { UrgentHelp } from '@/components/UrgentHelp';
import { caseItemCount } from '@/lib/agent/caseFile';
import type { TalkEntry } from '@/lib/agent/transcript';
import { useEscapeKey } from '@/lib/useEscapeKey';
import { ApplicationCard } from './ApplicationCard';
import { CaseFilePanel } from './CaseFilePanel';
import { LawChips } from './LawChips';
import { Stages } from './Stages';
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
  }, [entries, call.urgent, call.problem, call.micHint, activity, file.application, phase]);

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

  const status = {
    listening: t('শুনছি, বলুন', 'Listening'),
    thinking: t('একটু ভাবছি…', 'Thinking…'),
    searching: t('আইন খুঁজছি…', 'Looking for the law…'),
    speaking: call.micOn ? t('বলছি। আপনি কথা বললে থেমে যাব', 'Speaking. Talk to stop me') : t('উত্তর দিচ্ছি', 'Answering'),
    quiet: t('লিখুন, বা মাইক চালু করুন', 'Type, or turn the mic on'),
    reconnecting: t('লাইন কেটে গেছে, আবার জুড়ছি…', 'Line dropped, connecting again…'),
  }[activity];

  const composer = (
    <div className={s.composer}>
      <textarea
        ref={inputRef}
        rows={1}
        value={input}
        maxLength={MAX_TYPED}
        aria-label={t('এজেন্টকে লিখুন', 'Write to the agent')}
        placeholder={phase === 'idle' ? t('অথবা এখানে লিখুন', 'Or write it here') : t('লিখে বলুন', 'Write a message')}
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
        <p className={s.lead}>{t('নিজের ভাষায় বলুন বা লিখুন। বাকিটা এজেন্ট আপনার সাথে মিলে গুছিয়ে দেবে।', 'Say it or write it in your own words. The agent works through the rest with you.')}</p>
        <button type="button" className={s.startButton} disabled={busy || authLoading} onClick={() => void call.talk()} data-testid="agent-talk">
          <VoiceRing activity={busy ? 'starting' : 'idle'}>
            <Mic className="h-9 w-9" aria-hidden="true" />
          </VoiceRing>
          <span aria-live="polite">{busy ? t('লাইন জুড়ছি…', 'Connecting…') : t('কথা বলুন', 'Talk now')}</span>
        </button>
        <div className={s.startWrite}>
          {call.urgent && <UrgentHelp kind={call.urgent} language={lang} />}
          {problem}
          {composer}
          <div className={s.starters}>
            <p id="agent-starters">{t('এমন কিছু হলে চাপ দিয়েই শুরু করুন', 'Is it one of these? Tap to start')}</p>
            <div role="group" aria-labelledby="agent-starters">
              {[
                t('মালিক দুই মাস বেতন দিচ্ছে না', 'My employer has not paid me for two months'),
                t('ফোন হারিয়ে গেছে, জিডি করতে চাই', 'I lost my phone and want to file a GD'),
                t('বাড়িওয়ালা অগ্রিমের টাকা ফেরত দিচ্ছে না', 'My landlord will not return my advance'),
                t('জন্ম নিবন্ধনে নামের বানান ভুল', 'My name is misspelt on my birth certificate'),
              ].map((text) => (
                <button key={text} type="button" className={s.starter} disabled={wait} onClick={() => void say(text)}>
                  {text}
                </button>
              ))}
            </div>
          </div>
          <Stages />
          <p className={s.small}>
            {t(
              'এজেন্ট মানুষ বা আইনজীবী নয়, ভুল হতে পারে। উত্তর তৈরির জন্য আপনার কথা যায় Google-এ, আর লেখা যায় আমাদের AI সেবায়; MyLaws জমা রাখে না। এনআইডি নম্বর, পিন বা পাসওয়ার্ড বলবেন না।',
              'The agent is not a person or a lawyer and can make mistakes. To make the answer, your voice goes to Google and your writing to our AI services; MyLaws does not keep them. Do not say an NID number, PIN or password.'
            )}
          </p>
        </div>
      </div>
    );
  }

  const count = caseItemCount(file);
  const isLive = phase === 'live';
  const lastWord = [...entries].reverse().find((e) => e.who !== 'law');
  const suggest = !wait && !input.trim() && lastWord?.who === 'agent' && !lastWord.open && (activity === 'quiet' || activity === 'listening');
  return (
    <div className={s.desk} data-testid="agent-desk">
      <h1 className="sr-only">{t('MyLaws এজেন্ট', 'MyLaws agent')}</h1>
      <div className={s.talkSide}>
        <div className={s.bar}>
          <VoiceRing activity={isLive || writing ? activity : busy ? 'starting' : 'idle'} level={call.level}>
            {activity === 'speaking' ? <Volume2 className="h-5 w-5 lg:h-6 lg:w-6" /> : call.micOn || busy ? <Mic className="h-5 w-5 lg:h-6 lg:w-6" /> : isLive ? <MicOff className="h-5 w-5 lg:h-6 lg:w-6" /> : <PenLine className="h-5 w-5 lg:h-6 lg:w-6" />}
          </VoiceRing>
          <p className={s.status} role="status">
            {isLive || writing ? status : busy ? t('লাইন জুড়ছি…', 'Connecting…') : t('লিখুন, বা মুখে বলুন', 'Write, or talk')}
            {isLive && minutesLeft !== null && minutesLeft <= 2 && (
              <span>{t(`আর ${num(String(Math.max(1, minutesLeft)))} মিনিট বাকি`, `${Math.max(1, minutesLeft)} min left`)}</span>
            )}
          </p>
          <button ref={fileButtonRef} type="button" className={s.fileButton} onClick={() => setFileOpen(true)} aria-haspopup="dialog">
            <FolderOpen className="h-5 w-5" aria-hidden="true" />
            <span>{t('কেস ফাইল', 'Case file')}</span>
            {count > 0 && <b>{num(String(count))}</b>}
          </button>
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
          {entries.map((e, i) => (
            <Entry key={e.id} entry={e} newest={i === entries.length - 1 && e.who === 'agent'} onOpenLaw={onOpenLaw} />
          ))}
          {isLive && !entries.length && <p className={s.opening}>{t('লাইন জুড়েছে। এজেন্ট এখনই কথা শুরু করবে।', 'Connected. The agent is about to speak.')}</p>}
          {file.application && !writing && <ApplicationCard application={file.application} className={s.inTalk} />}
          {call.urgent && <UrgentHelp kind={call.urgent} language={lang} />}
          {problem}
          {micHint}
        </div>

        <div className={s.dock}>
          {suggest && (
            <div className={s.asks} role="group" aria-label={t('পরের প্রশ্ন', 'What to ask next')}>
              {[t('এখন আমি কী করব?', 'What do I do now?'), t('কী কী কাগজ লাগবে?', 'Which papers?'), ...(file.application ? [] : [t('দরখাস্ত তৈরি করে দিন', 'Prepare my application')])].map((text) => (
                <button key={text} type="button" onClick={() => void say(text)}>
                  {text}
                </button>
              ))}
            </div>
          )}
          {composer}
          <div className={s.controls}>
            {isLive ? (
              <>
                <button type="button" className={call.micOn ? s.control : s.micOn} onClick={() => void call.toggleMic()}>
                  {call.micOn ? <MicOff className="h-5 w-5" aria-hidden="true" /> : <Mic className="h-5 w-5" aria-hidden="true" />}
                  <span>{call.micOn ? t('মাইক বন্ধ করুন', 'Turn mic off') : t('মাইক চালু করুন', 'Turn mic on')}</span>
                </button>
                <button type="button" className={`${s.control} ${s.iconOnPhone}`} onClick={call.toggleVoice}>
                  {call.voiceOn ? <VolumeX className="h-5 w-5" aria-hidden="true" /> : <Volume2 className="h-5 w-5" aria-hidden="true" />}
                  <span>{call.voiceOn ? t('শব্দ বন্ধ করুন', 'Turn sound off') : t('শব্দ চালু করুন', 'Turn sound on')}</span>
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
                <button type="button" className={`${s.endCall} ${s.iconOnPhone}`} onClick={() => call.end()}>
                  <PhoneOff className="h-5 w-5" aria-hidden="true" />
                  <span>{t('শেষ করুন', 'End')}</span>
                </button>
              </>
            ) : askClear ? (
              <>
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
                <button type="button" className={s.control} onClick={() => setAskClear(false)}>
                  {t('রেখে দিন', 'Keep')}
                </button>
              </>
            ) : (
              <>
                <button type="button" className={s.micOn} disabled={busy || authLoading} onClick={() => void call.talk()}>
                  <Mic className="h-5 w-5" aria-hidden="true" />
                  <span>{t('কথা বলুন', 'Talk')}</span>
                </button>
                <button type="button" className={s.control} disabled={busy} onClick={() => setAskClear(true)}>
                  <Trash2 className="h-5 w-5" aria-hidden="true" />
                  <span>{t('নতুন করে শুরু', 'Start over')}</span>
                </button>
              </>
            )}
          </div>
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
        <CaseFilePanel
          file={file}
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

function Entry({ entry, newest, onOpenLaw }: { entry: TalkEntry; newest: boolean; onOpenLaw: (id: string) => void }) {
  const { t, num } = useApp();
  if (entry.who === 'law') {
    const ids = entry.lawIds;
    return (
      <div className={s.law}>
        <p>
          {!ids
            ? t('আইন খুঁজছি…', 'Looking for the law…')
            : ids.length
              ? t('এই আইনগুলো মিলতে পারে। চাপ দিলে পড়া যাবে:', 'These sections may fit. Tap one to read it:')
              : t('মেলে এমন ধারা পাইনি।', 'No matching section found.')}
        </p>
        {!!ids?.length && <LawChips ids={ids} onOpen={onOpenLaw} />}
      </div>
    );
  }
  return (
    <div className={entry.who === 'you' ? s.you : s.agent} data-newest={newest || undefined}>
      <span className="sr-only">{entry.who === 'you' ? t('আপনি: ', 'You: ') : t('এজেন্ট: ', 'Agent: ')}</span>
      <p>{entry.text}</p>
      {!!entry.unmatched?.length && (
        <p className={s.unmatched}>
          {t(
            `ধারা ${entry.unmatched.map(num).join(', ')} আমাদের আইনের তালিকায় মেলাতে পারিনি। ব্যবহার করার আগে যাচাই করুন।`,
            `We could not match section ${entry.unmatched.join(', ')} in our law library. Check it before you use it.`
          )}
        </p>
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
