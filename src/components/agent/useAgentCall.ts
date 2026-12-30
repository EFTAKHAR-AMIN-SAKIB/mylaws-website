'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import type { Provision } from '@/data/legal';
import { Mic, MicError, Voice, type MicProblem } from '@/lib/agent/audio';
import { applicationType, buildApplication, describeApplication } from '@/lib/agent/application';
import { addLaws, applyCaseUpdate, correctFact, EMPTY_CASE, fileForModel, removeFact, togglePaper, toggleStep, withGuide, type CaseFile } from '@/lib/agent/caseFile';
import { unmatchedSections, usedSections } from '@/lib/agent/citations';
import { unsureClaims } from '@/lib/agent/claims';
import { saveMicrophone, savedMicrophone, type Microphone } from '@/lib/agent/microphones';
import { LiveClient, type LiveEvent, type LivePass, type ToolCall } from '@/lib/agent/liveClient';
import { letterForModel, letterSearches, type Letter } from '@/lib/agent/letter';
import { AGENT_TOOLS, SILENT_TOOLS } from '@/lib/agent/toolNames';
import { addCaption, addLawSearch, addTyped, closeAll, dropEntry, finishLawSearch, wordsOfPerson, type TalkEntry } from '@/lib/agent/transcript';
import { clearTalk, loadTalk, saveTalk } from '@/lib/agent/talkStorage';
import { notesRequest, recentTurns, searchFirst, turnsFromTalk, writtenAnswer, type WrittenReply, type WrittenTurn } from '@/lib/agent/writtenTalk';
import { getDraftFields } from '@/lib/drafts';
import { urgentKind, type UrgentKind } from '@/lib/emergency';
import { getOrCreateGuestDeviceId } from '@/lib/guestDevice';
import { fetchProvision, registerProvisions } from '@/lib/provisionClientCache';

/** idle: nothing yet. resting: no voice line; the talk is here and goes on in writing, or by voice again. */
export type CallPhase = 'idle' | 'starting' | 'live' | 'resting';
export type CallActivity = 'listening' | 'thinking' | 'searching' | 'speaking' | 'quiet' | 'reconnecting';
/** silent: nothing at all comes from this microphone. unheard: there was sound, but no words came back. */
export type MicHint = 'silent' | 'unheard';
export type CallProblem =
  | `mic_${MicProblem}`
  | 'agent_not_configured'
  | 'agent_daily_limit'
  | 'agent_guest_limit'
  | 'agent_busy'
  | 'rate_limited'
  | 'session_expired'
  | 'line_lost'
  | 'line_busy'
  | 'write_limit'
  | 'no_answer'
  | 'time_up'
  | 'agent_unavailable';

export type PhotoProblem = 'unreadable' | 'private_card' | 'photo_limit' | 'photo_too_big' | 'rate_limited' | 'session_expired' | 'agent_not_configured' | 'failed';
const PHOTO_PROBLEMS = new Set(['photo_limit', 'photo_too_big', 'rate_limited', 'session_expired', 'agent_not_configured']);
const KNOWN_PROBLEMS = new Set(['agent_not_configured', 'agent_daily_limit', 'agent_guest_limit', 'agent_busy', 'rate_limited', 'session_expired']);
/** Google keeps a closed conversation for about two hours. */
const HANDLE_LIFE_MS = 100 * 60_000;
/** With the microphone off the service hangs up after 120 seconds; we rest a little before. */
const QUIET_MIC_OFF_MS = 100_000;
const QUIET_MIC_ON_MS = 180_000;

/** Even a quiet voice is above this; a dead or virtual microphone is not. */
const ANY_SOUND = 0.004;
const SILENT_AFTER_MS = 5_000;
const UNHEARD_AFTER_MS = 6_000;
/** This much loud sound (40 ms pieces) is speech, not a cough. */
const SPEECH_PIECES = 25;

export const MAX_TYPED = 1500;

const GREET = '[The talk has just started. Greet the person in one short sentence as the MyLaws agent and ask what happened.]';

export function useAgentCall({ lang, user }: { lang: 'bn' | 'en'; user: User | null }) {
  const [phase, setPhase] = useState<CallPhase>('idle');
  const [activity, setActivity] = useState<CallActivity>('quiet');
  const [problem, setProblem] = useState<CallProblem | null>(null);
  const [micOn, setMicOn] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [urgent, setUrgent] = useState<UrgentKind | null>(null);
  const [entries, setEntries] = useState<TalkEntry[]>([]);
  const [file, setFile] = useState<CaseFile>(EMPTY_CASE);
  const [mics, setMics] = useState<{ current: Microphone; all: Microphone[] } | null>(null);
  /** The case file is being written after an answer. */
  const [noting, setNoting] = useState(false);
  const [micHint, setMicHint] = useState<MicHint | null>(null);
  const activityRef = useRef(activity);
  activityRef.current = activity;
  const [endsAt, setEndsAt] = useState<number | null>(null);

  // What the live callbacks read and change. React state above mirrors the parts that are drawn.
  const live = useRef({
    client: null as LiveClient | null,
    pass: null as LivePass | null,
    voice: null as Voice | null,
    mic: null as Mic | null,
    entries: [] as TalkEntry[],
    file: EMPTY_CASE,
    found: new Map<string, Provision>(),
    /** The sections of the last search, best first, and the text of every search result: what the agent may rest on. */
    latest: [] as string[],
    sources: [] as string[],
    /** What the person changed in the case file by hand and the agent has not been told yet. */
    edits: [] as string[],
    /** Goes up when the talk is deleted, so notes still on their way are not written into a new one. */
    talk: 0,
    handle: null as string | null,
    handleAt: 0,
    handleModel: null as string | null,
    micLevel: 0,
    /** When the person was last heard, and when anything last happened. */
    lastLoud: 0,
    lastSign: 0,
    /** For the hints: when this microphone opened, whether it ever gave a sound, and speech not yet written out. */
    micSince: 0,
    micHeard: false,
    loudPieces: 0,
    skipVoice: false,
    /** The agent owes an answer. */
    waiting: false,
    searching: 0,
    /** The agent has spoken since the person's last words. */
    answered: true,
    reminded: false,
    /** The line has worked since the last start. */
    worked: false,
    /** The typed talk as the language model needs it; null while the last words were spoken. */
    turns: null as WrittenTurn[] | null,
    writing: null as AbortController | null,
    /** Goes up whenever a call starts or stops, so late replies from an older call are ignored. */
    run: 0,
    lang,
    user,
  }).current;
  live.lang = lang;
  live.user = user;

  const write = useCallback(
    (next: TalkEntry[]) => {
      if (next === live.entries) return;
      live.entries = next;
      setEntries(next);
    },
    [live]
  );
  const writeFile = useCallback(
    (next: CaseFile) => {
      live.file = next;
      setFile(next);
    },
    [live]
  );
  const doubtsAbout = useCallback(
    (said: string): string[] =>
      unsureClaims(
        said,
        [...live.found.values()],
        [...live.sources, live.file.guide ? JSON.stringify(live.file.guide) : ''],
        [...wordsOfPerson(live.entries), ...live.file.facts.map((f) => f.value)],
        live.entries.flatMap((e) => (e.letter ? [e.letter.text] : []))
      ),
    [live]
  );
  /**
   * What an answer rests on, and what in it could not be matched. The sections it used go into the case file, whether
   * or not the agent remembered to write them down.
   */
  const checkAnswer = useCallback(
    (said: string): Pick<TalkEntry, 'used' | 'unmatched' | 'unsure'> => {
      const found = [...live.found.values()];
      const used = usedSections(said, found, live.latest);
      const unmatched = unmatchedSections(said, found);
      const unsure = doubtsAbout(said);
      if (used.length) writeFile(addLaws(live.file, used));
      return { ...(used.length ? { used } : {}), ...(unmatched.length ? { unmatched } : {}), ...(unsure.length ? { unsure } : {}) };
    },
    [doubtsAbout, live, writeFile]
  );
  const remember = useCallback(() => {
    const handle = live.client?.resumeHandle;
    if (handle) {
      live.handle = handle;
      live.handleAt = Date.now();
      live.handleModel = live.pass?.model ?? null;
    }
    if (live.entries.length) {
      saveTalk({ entries: closeAll(live.entries), file: live.file, handle: live.handle, handleAt: live.handleAt, handleModel: live.handleModel });
    }
  }, [live]);

  /** What a line that does not know this talk is told first. */
  const talkSoFar = useCallback(() => {
    const said = live.entries.filter((e) => e.text).slice(-12).map((e) => `${e.who === 'you' ? 'Person' : 'You'}: ${e.text}${e.letter ? ` (a paper they photographed: "${e.letter.text.slice(0, 1200)}")` : ''}`).join('\n').slice(-3000);
    return `[You are carrying on an earlier talk with this person. Case file: ${JSON.stringify(fileForModel(live.file))}\nLast words:\n${said}\nIf their last words are still unanswered, answer them now. Otherwise say in one short sentence that you can go on, and ask the next question.]`;
  }, [live]);

  const showActivity = useCallback(() => {
    const personSpeaking = live.mic && Date.now() - live.lastLoud < 700;
    setActivity(
      live.searching > 0
        ? 'searching'
        : live.voice?.speaking && !live.skipVoice
          ? 'speaking'
          : live.waiting && !personSpeaking
            ? 'thinking'
            : live.mic
              ? 'listening'
              : 'quiet'
    );
  }, [live]);

  // Back from the application page, or a reload: show the talk again.
  useEffect(() => {
    const saved = loadTalk();
    if (!saved || !saved.entries.length || live.entries.length) return;
    write(saved.entries);
    writeFile(saved.file);
    live.handle = saved.handle;
    live.handleAt = saved.handleAt;
    live.handleModel = saved.handleModel ?? null;
    for (const id of new Set([...saved.entries.flatMap((e) => e.lawIds || []), ...saved.file.lawIds])) {
      void fetchProvision(id).then((p) => p && live.found.set(id, p));
    }
    setPhase('resting');
  }, [live, write, writeFile]);

  const stopMic = useCallback(() => {
    live.mic?.stop();
    live.mic = null;
    live.micLevel = 0;
    live.loudPieces = 0;
    setMicOn(false);
    setMicHint(null);
  }, [live]);

  /** Closes the line. The talk stays on screen. */
  const rest = useCallback(
    (why: CallProblem | null = null) => {
      live.run++;
      live.writing?.abort();
      live.writing = null;
      write(closeAll(live.entries));
      remember();
      live.client?.close();
      live.client = null;
      live.voice?.close();
      live.voice = null;
      live.waiting = false;
      live.searching = 0;
      stopMic();
      setActivity('quiet');
      setEndsAt(null);
      setProblem(why);
      setPhase(live.entries.length ? 'resting' : 'idle');
    },
    [live, remember, stopMic, write]
  );

  const headers = useCallback(async (): Promise<Record<string, string>> => {
    const token = live.user ? await live.user.getIdToken() : null;
    return {
      'Content-Type': 'application/json',
      'x-mylaws-device-id': getOrCreateGuestDeviceId(),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }, [live]);

  const runTool = useCallback(
    async (call: ToolCall, quiet = false): Promise<Record<string, unknown>> => {
      const { args } = call;
      const said = wordsOfPerson(live.entries).join(' ');
      switch (call.name) {
        case AGENT_TOOLS.findLaw: {
          const asked = typeof args.problem === 'string' ? args.problem : '';
          const started = addLawSearch(live.entries);
          write(started.list);
          live.searching++;
          showActivity();
          try {
            const res = await fetch('/api/agent/law', {
              method: 'POST',
              headers: await headers(),
              body: JSON.stringify({ problem: asked, legalWords: args.legal_words, language: live.lang }),
              signal: AbortSignal.timeout(12_000),
            });
            if (!res.ok) throw new Error(String(res.status));
            const data = await res.json();
            const provisions: Provision[] = data.provisions ?? [];
            registerProvisions(provisions);
            for (const p of provisions) live.found.set(p.id, p);
            if (data.urgent) setUrgent(data.urgent);
            const ids = provisions.map((p) => p.id);
            if (ids.length) live.latest = ids;
            live.sources = [...live.sources, JSON.stringify(data.law)].slice(-12);
            write(quiet && !ids.length ? dropEntry(live.entries, started.id) : finishLawSearch(live.entries, started.id, ids));
            if (data.guide) writeFile(withGuide(live.file, data.guide));
            return data.law;
          } catch {
            write(finishLawSearch(live.entries, started.id, []));
            return { error: 'The law search did not work. Do not state any law. Say the search failed and offer to try again.' };
          } finally {
            live.searching = Math.max(0, live.searching - 1);
          }
        }
        case AGENT_TOOLS.updateCase:
          writeFile(applyCaseUpdate(live.file, args, new Set(live.found.keys()), said));
          return { saved: true };
        case AGENT_TOOLS.applicationFields: {
          const type = applicationType(args.type);
          return type ? describeApplication(type, live.lang) : { error: 'Unknown application type.' };
        }
        case AGENT_TOOLS.prepareApplication: {
          const type = applicationType(args.type);
          if (!type) return { error: 'Unknown application type.' };
          const before = live.file.application?.type === type ? live.file.application.values : {};
          const { values, missing } = buildApplication(type, args.values, before, said);
          writeFile({ ...live.file, application: { type, values, missing } });
          const labels = getDraftFields(type).filter((f) => missing.includes(f.key)).map((f) => f[live.lang]);
          return {
            shown_on_screen: true,
            still_missing: labels,
            tell_them: 'It is in the case file; on a phone the button "কেস ফাইল" (Case file) opens that. They must open it, read every line, correct it and submit it themselves.',
          };
        }
        case AGENT_TOOLS.urgentHelp:
          setUrgent(args.kind === 'self_harm' ? 'self_harm' : 'danger');
          return { shown_on_screen: true };
        default:
          return { error: 'No such tool.' };
      }
    },
    [headers, live, showActivity, write, writeFile]
  );

  const onEvent = useCallback(
    (event: LiveEvent, run: number) => {
      if (run !== live.run) return;
      switch (event.type) {
        case 'ready':
          live.worked = true;
          setPhase('live');
          break;
        case 'audio':
          live.lastSign = Date.now();
          live.waiting = false;
          live.answered = true;
          live.loudPieces = 0;
          if (!live.skipVoice) live.voice?.play(event.data);
          break;
        case 'you': {
          live.lastSign = Date.now();
          live.skipVoice = false;
          live.loudPieces = 0;
          setMicHint(null);
          // A late caption, with the answer already under way, is not a new question.
          if (!live.entries.some((e) => e.who === 'agent' && e.open)) live.answered = live.reminded = false;
          write(addCaption(live.entries, 'you', event.text));
          const said = [...live.entries].reverse().find((e) => e.who === 'you')?.text ?? '';
          const kind = urgentKind(said);
          if (kind) setUrgent(kind);
          live.waiting = !live.voice?.speaking;
          break;
        }
        case 'agent':
          live.waiting = false;
          write(addCaption(live.entries, 'agent', event.text));
          break;
        case 'interrupted':
          live.voice?.hush();
          live.skipVoice = false;
          write(closeAll(live.entries));
          break;
        case 'turnComplete': {
          live.waiting = false;
          live.skipVoice = false;
          write(closeAll(live.entries.map((e) => (e.who === 'agent' && e.open ? { ...e, ...checkAnswer(e.text) } : e))));
          remember();
          // Now and then the model looks something up, writes its notes and ends its turn without a word.
          if (!live.answered) {
            setTimeout(() => {
              if (run !== live.run || live.answered || live.reminded || live.searching || Date.now() - live.lastLoud < 900) return;
              live.reminded = true;
              live.waiting = true;
              live.client?.sendText('[You have not answered yet. Answer the person now.]');
              showActivity();
            }, 1_000);
          }
          break;
        }
        case 'tool': {
          // Notes written before the answer: their result must lead to an answer, or the agent may stop there.
          const silent = SILENT_TOOLS.has(event.call.name) && live.answered;
          if (!silent) live.waiting = true;
          void runTool(event.call).then((response) => {
            if (run !== live.run) return;
            live.client?.toolResult(event.call, response, silent);
            if (!silent) live.waiting = true;
            showActivity();
          });
          break;
        }
        case 'reconnecting':
          setActivity('reconnecting');
          return;
        case 'switched':
          // That model's limit is reached: the backup carries on, and the person hears no more than a short pause.
          live.pass = event.pass;
          live.handle = null;
          live.worked = false;
          if (event.needsContext) {
            live.voice?.hush();
            live.skipVoice = false;
            write(closeAll(live.entries));
            live.client?.sendText(live.entries.length ? talkSoFar() : GREET);
            live.answered = true;
            live.reminded = false;
            live.waiting = true;
            setActivity('reconnecting');
          }
          return;
        case 'closed':
          // Never got through: that conversation is gone at Google's side, so the next try starts a new one.
          if (event.reason !== 'expired' && !live.worked) live.pass = null;
          rest(event.reason === 'expired' ? 'time_up' : event.reason === 'busy' ? 'line_busy' : 'line_lost');
          if (event.reason === 'lost' && !live.worked) live.handle = null;
          return;
      }
      showActivity();
    },
    [checkAnswer, live, remember, rest, runTool, showActivity, talkSoFar, write]
  );

  const startMic = useCallback(async (): Promise<boolean> => {
    if (live.mic) return true;
    const mic = new Mic();
    live.mic = mic;
    try {
      await mic.start(
        (pcm, level) => {
          live.micLevel = level;
          if (level > ANY_SOUND) live.micHeard = true;
          if (level > 0.02) {
            live.lastLoud = Date.now();
            if (!live.voice?.speaking) live.loudPieces++;
          }
          live.client?.sendAudio(pcm);
        },
        () => {
          stopMic();
          setProblem('mic_failed');
        },
        savedMicrophone()
      );
      if (live.mic !== mic) return false;
      live.micSince = Date.now();
      live.micHeard = false;
      live.loudPieces = 0;
      setMics({ current: mic.current, all: mic.all });
      setMicOn(true);
      return true;
    } catch (err) {
      if (live.mic === mic) live.mic = null;
      setProblem(`mic_${err instanceof MicError ? err.problem : 'failed'}`);
      return false;
    }
  }, [live, stopMic]);

  /** The person picked another microphone; it is used from now on. */
  const pickMic = useCallback(
    async (id: string) => {
      saveMicrophone(id);
      stopMic();
      setProblem(null);
      if (await startMic()) live.lastSign = Date.now();
      showActivity();
    },
    [live, showActivity, startMic, stopMic]
  );

  /** Opens the voice line. Must be called from a tap, a click or a key press. */
  const talk = useCallback(
    async (): Promise<boolean> => {
      const run = ++live.run;
      live.writing?.abort();
      live.writing = null;
      setProblem(null);
      setPhase('starting');
      live.waiting = false;
      live.skipVoice = false;
      live.worked = false;
      live.voice?.close();
      live.voice = new Voice(() => {
        if (run === live.run) showActivity();
      });
      setVoiceOn(true);

      // The microphone first: a refused microphone must not use up one of today's talks.
      if (!(await startMic())) {
        if (run === live.run) {
          live.voice?.close();
          live.voice = null;
          setPhase(live.entries.length ? 'resting' : 'idle');
        }
        return false;
      }
      if (run !== live.run) return false;

      let canResume = Boolean(live.handle) && Date.now() - live.handleAt < HANDLE_LIFE_MS;
      if (!live.pass || live.pass.expiresAt < Date.now() + 30_000 || !canResume) {
        live.pass = null;
        let error: string = 'agent_unavailable';
        try {
          const res = await fetch('/api/agent/session', {
            method: 'POST',
            headers: await headers(),
            body: JSON.stringify({ language: live.lang }),
            signal: AbortSignal.timeout(20_000),
          });
          const data = await res.json();
          if (res.ok) live.pass = data as LivePass;
          else error = data?.error;
        } catch {}
        if (run !== live.run) return false;
        if (!live.pass) {
          rest((KNOWN_PROBLEMS.has(error) ? error : 'agent_unavailable') as CallProblem);
          return false;
        }
      }

      canResume &&= live.handleModel === live.pass.model;

      live.lastSign = Date.now();
      setEndsAt(live.pass.expiresAt);
      const client = new LiveClient(live.pass, (e) => onEvent(e, run), { handle: canResume ? live.handle : null });
      live.client = client;
      client.connect();

      // From here the talk is spoken; a later typed one starts again from what is on screen.
      live.turns = null;
      live.answered = true;
      live.reminded = false;
      if (!canResume && live.entries.length) {
        client.sendText(talkSoFar());
        live.waiting = true;
      } else if (!live.entries.length) {
        client.sendText(GREET);
        live.waiting = true;
      }
      return true;
    },
    [headers, live, onEvent, rest, showActivity, startMic, talkSoFar]
  );

  /** One round with the chat's models, through our server. */
  const askWriter = useCallback(
    async (body: { turns: WrittenTurn[]; finish?: boolean; notes?: boolean }, stop: AbortSignal): Promise<WrittenReply> => {
      const res = await fetch('/api/agent/write', {
        method: 'POST',
        headers: await headers(),
        body: JSON.stringify({ ...body, language: live.lang }),
        signal: AbortSignal.any ? AbortSignal.any([stop, AbortSignal.timeout(50_000)]) : stop,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error);
      return data as WrittenReply;
    },
    [headers, live]
  );

  /** Brings the case file up to date after a written answer. The person reads meanwhile; if it fails, nothing is lost. */
  const takeNotes = useCallback(
    async (turns: WrittenTurn[]) => {
      const talk = live.talk;
      setNoting(true);
      try {
        const reply = await askWriter({ turns: [...recentTurns(turns), { role: 'user', text: notesRequest(live.file) }], notes: true }, AbortSignal.timeout(30_000));
        if (talk !== live.talk) return;
        const said = wordsOfPerson(live.entries).join(' ');
        for (const c of reply.calls) if (c.name === AGENT_TOOLS.updateCase) writeFile(applyCaseUpdate(live.file, c.args, new Set(live.found.keys()), said));
        remember();
      } catch {
        // The answer is on screen already; the next one brings the file up to date.
      } finally {
        if (talk === live.talk) setNoting(false);
      }
    },
    [askWriter, live, remember, writeFile]
  );

  /** Answers what was typed last, without a voice line: no call is used up, and it works when no line is free. */
  const answerInWriting = useCallback(async (): Promise<void> => {
    const run = ++live.run;
    const stop = new AbortController();
    live.writing?.abort();
    live.writing = stop;
    setProblem(null);
    setPhase('resting');
    live.waiting = true;
    showActivity();
    const turns = live.turns ?? turnsFromTalk(live.entries, live.file);
    const mine = () => run === live.run;
    const use = async (call: ToolCall, quiet = false) => {
      if (!mine()) throw new Error('stopped');
      const result = await runTool(call, quiet);
      live.waiting = true;
      showActivity();
      return result;
    };
    try {
      const { letter } = [...live.entries].reverse().find((e) => e.who === 'you') ?? {};
      await searchFirst(turns, (call) => use(call, true), letter && letterSearches(letter));
      const text = await writtenAnswer(
        turns,
        async (sent, finish) => {
          const reply = await askWriter({ turns: sent, finish }, stop.signal);
          if (!mine()) throw new Error('stopped');
          return reply;
        },
        (call) => use(call),
        { doubts: doubtsAbout, known: () => JSON.stringify(fileForModel(live.file)) }
      );
      if (!mine()) return;
      live.turns = turns;
      // The voice line does not know these words: the next spoken call starts from what is on screen.
      live.handle = null;
      live.pass = null;
      const checked = checkAnswer(text);
      write(closeAll(addCaption(live.entries, 'agent', text)).map((e, i, all) => (i === all.length - 1 ? { ...e, ...checked } : e)));
      void takeNotes([...turns]);
    } catch (err) {
      if (!mine()) return;
      write(closeAll(live.entries));
      const error = (err as Error)?.message;
      setProblem(/_limit$/.test(error) ? 'write_limit' : ((KNOWN_PROBLEMS.has(error) ? error : 'no_answer') as CallProblem));
    }
    live.writing = null;
    live.waiting = false;
    live.searching = 0;
    remember();
    showActivity();
  }, [askWriter, checkAnswer, doubtsAbout, live, remember, runTool, showActivity, takeNotes, write]);

  const type = useCallback(
    async (raw: string, letter?: Letter): Promise<boolean> => {
      const text = raw.trim().slice(0, MAX_TYPED);
      if (!text) return false;
      const kind = letter ? null : urgentKind(text);
      if (kind) setUrgent(kind);
      if (!live.client && live.writing) return false;
      if (live.file.asks.length) writeFile({ ...live.file, asks: [] });
      const words = letter ? letterForModel(letter) : text;
      const told = live.edits.length ? `[On the screen the person changed: ${live.edits.splice(0).join('; ')}]\n${words}` : words;
      if (live.client) {
        live.voice?.hush();
        live.skipVoice = false;
        live.lastSign = Date.now();
        live.waiting = true;
        live.answered = live.reminded = false;
        write(addTyped(live.entries, text, letter));
        live.client.sendText(told);
        showActivity();
        return true;
      }
      live.turns?.push({ role: 'user', text: told });
      write(addTyped(live.entries, text, letter));
      void answerInWriting();
      return true;
    },
    [answerInWriting, live, showActivity, write, writeFile]
  );

  /** Has the words on a photographed paper copied out. The photo is sent for this alone and kept nowhere. */
  const readPhoto = useCallback(
    async (jpeg: Blob, stop: AbortSignal): Promise<Letter | { problem: PhotoProblem }> => {
      try {
        const res = await fetch('/api/agent/photo', { method: 'POST', headers: { ...(await headers()), 'Content-Type': 'image/jpeg' }, body: jpeg, signal: AbortSignal.any ? AbortSignal.any([stop, AbortSignal.timeout(58_000)]) : stop });
        const data = await res.json();
        if (res.ok) return data;
        return { problem: PHOTO_PROBLEMS.has(data?.error) ? data.error : 'failed' };
      } catch {
        return { problem: 'failed' };
      }
    },
    [headers]
  );

  /** What the person changes in the case file by hand. It is kept, and the agent hears of it with the next message. */
  const change = useCallback(
    (next: CaseFile, tell: string) => {
      writeFile(next);
      live.edits = [...live.edits, tell].slice(-12);
      remember();
    },
    [live, remember, writeFile]
  );
  const edit = useMemo(
    () => ({
      correctFact: (label: string, value: string) => change(correctFact(live.file, label, value), `${label} = ${value.trim().slice(0, 300)}`),
      removeFact: (label: string) => change(removeFact(live.file, label), `"${label}" was wrong and is removed`),
      togglePaper: (name: string) => {
        const next = togglePaper(live.file, name);
        change(next, `${next.papers.find((p) => p.name === name)?.have ? 'they have' : 'they do not have'} the paper "${name.slice(0, 80)}"`);
      },
      toggleStep: (step: string) => {
        const next = toggleStep(live.file, step);
        change(next, `the step "${step.slice(0, 80)}" is ${next.done.includes(step) ? 'done' : 'not done'}`);
      },
      /** Names and numbers typed here stay in the browser: the agent is told only which detail is filled in. */
      fillApplication: (key: string, value: string) => {
        const application = live.file.application;
        const field = application && getDraftFields(application.type).find((f) => f.key === key);
        if (!application || !field) return;
        const said = wordsOfPerson(live.entries).join(' ');
        const { values, missing } = buildApplication(application.type, [{ key, value }], application.values, said);
        if (!missing.includes(key)) change({ ...live.file, application: { ...application, values, missing } }, `"${field.en}" is now filled in on the application`);
      },
    }),
    [change, live]
  );

  const toggleMic = useCallback(async () => {
    if (!live.client) return void talk();
    setProblem(null);
    if (live.mic) {
      stopMic();
      live.client.micOff();
      live.lastSign = Date.now();
    } else if (await startMic()) {
      live.lastSign = Date.now();
      live.voice?.setOn(true);
      setVoiceOn(true);
    }
    showActivity();
  }, [live, showActivity, startMic, stopMic, talk]);

  const toggleVoice = useCallback(() => {
    setVoiceOn((on) => {
      live.voice?.setOn(!on);
      live.voice?.wake();
      return !on;
    });
  }, [live]);

  /** Stop talking now; the caption keeps what was said. */
  const hush = useCallback(() => {
    live.skipVoice = true;
    live.voice?.hush();
    showActivity();
  }, [live, showActivity]);

  const clear = useCallback(() => {
    live.entries = [];
    setEntries([]);
    writeFile(EMPTY_CASE);
    rest();
    live.handle = null;
    live.pass = null;
    live.turns = null;
    live.found.clear();
    live.latest = [];
    live.sources = [];
    live.edits = [];
    live.talk++;
    setNoting(false);
    setUrgent(null);
    clearTalk();
  }, [live, rest, writeFile]);

  // Rest when nobody is talking, so a forgotten tab does not keep a paid line open.
  useEffect(() => {
    if (phase !== 'live') return;
    const timer = setInterval(() => {
      if (live.client && activityRef.current !== 'reconnecting') showActivity();
      const now = Date.now();
      if (live.mic && live.micSince) {
        if (!live.micHeard && now - live.micSince > SILENT_AFTER_MS) setMicHint('silent');
        else if (live.micHeard) {
          const unheard = live.loudPieces >= SPEECH_PIECES && now - live.lastLoud > UNHEARD_AFTER_MS && !live.voice?.speaking && !live.waiting;
          setMicHint((hint) => (unheard ? 'unheard' : hint === 'silent' ? null : hint));
        }
      }
      if (live.voice?.speaking) return;
      if (Date.now() - live.lastSign > (live.mic ? QUIET_MIC_ON_MS : QUIET_MIC_OFF_MS)) rest();
    }, 300);
    return () => clearInterval(timer);
  }, [live, phase, rest, showActivity]);

  // A phone that locks its screen cuts the microphone.
  useEffect(() => {
    if (!micOn || phase !== 'live') return;
    let lock: { release(): Promise<void> } | null = null;
    let done = false;
    const take = () =>
      document.visibilityState === 'visible' &&
      navigator.wakeLock
        ?.request('screen')
        .then((l) => (done ? void l.release() : void (lock = l)))
        .catch(() => {});
    take();
    document.addEventListener('visibilitychange', take);
    return () => {
      done = true;
      document.removeEventListener('visibilitychange', take);
      void lock?.release().catch(() => {});
    };
  }, [micOn, phase]);

  // Leaving Agent Mode or the page ends the call.
  useEffect(() => {
    const save = () => remember();
    window.addEventListener('pagehide', save);
    return () => {
      window.removeEventListener('pagehide', save);
      live.run++;
      live.writing?.abort();
      live.writing = null;
      remember();
      live.client?.close();
      live.client = null;
      live.mic?.stop();
      live.mic = null;
      live.voice?.close();
      live.voice = null;
    };
  }, [live, remember]);

  /** 0 to 1, for the moving ring. Read every frame, so it is not React state. */
  const level = useCallback(() => {
    const raw = live.voice?.speaking ? live.voice.level() : live.micLevel;
    return Math.min(1, raw * 6);
  }, [live]);

  return { phase, activity, problem, micOn, mics, micHint, pickMic, voiceOn, urgent, entries, file, noting, edit, endsAt, level, talk, type, readPhoto, retry: answerInWriting, toggleMic, toggleVoice, hush, end: rest, clear, setProblem, setUrgent };
}
