'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicError } from '@/lib/agent/audio';
import { savedMicrophone } from '@/lib/agent/microphones';
import { LiveLine } from '@/lib/dictation/liveLine';
import { fromBase64, MAX_SECONDS, wavOf } from '@/lib/dictation/wav';

export type DictationPhase = 'off' | 'starting' | 'listening' | 'writing';
export type DictationProblem = 'mic_blocked' | 'mic_none' | 'mic_insecure' | 'mic_failed' | 'nothing_heard' | 'limit' | 'too_fast' | 'signed_out' | 'failed';

/** Even a quiet voice is above this; a dead microphone is not. The same line as in Agent Mode. */
const ANY_SOUND = 0.004;
/** Someone is speaking, not only a room. */
const VOICE_LEVEL = 0.01;
/** Nothing said for this long ends it. */
const QUIET_MS = 12_000;

/**
 * Voice typing in Chat: the words appear while the person speaks and go into the box at the end. It never sends them.
 * The sound is kept in memory until then, so a broken live line loses nothing: the recording is written out instead.
 */
export function useDictation({ lang, headers, onText }: { lang: 'bn' | 'en'; headers: () => Promise<Record<string, string>>; onText: (words: string) => void }) {
  const [phase, setPhase] = useState<DictationPhase>('off');
  /** What has been said so far, while it is being said. */
  const [words, setWords] = useState('');
  const [settled, setSettled] = useState('');
  const [draft, setDraft] = useState('');
  const [heard, setHeard] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [problem, setProblem] = useState<DictationProblem | null>(null);
  /** Read by the waveform and halo on each frame, so the page is not drawn again for every piece of sound. */
  const level = useRef(0);
  const run = useRef<{ mic: Mic; line: LiveLine; pieces: Uint8Array[]; heard: boolean; ending: boolean; lastVoice: number; abort: AbortController } | null>(null);
  const latest = useRef({ lang, headers, onText });
  latest.current = { lang, headers, onText };

  const cancel = useCallback(() => {
    run.current?.mic.stop();
    run.current?.line.close();
    run.current?.abort.abort();
    run.current = null;
    level.current = 0;
    setWords('');
    setSettled('');
    setDraft('');
    setHeard(false);
    setElapsedSec(0);
    setPhase('off');
  }, []);

  const finish = useCallback(async () => {
    const mine = run.current;
    if (!mine || mine.abort.signal.aborted) return;
    if (mine.ending) return;
    mine.ending = true;
    mine.mic.stop();
    level.current = 0;

    const over = (p: DictationProblem | null) => {
      if (run.current !== mine) return;
      run.current = null;
      mine.line.close();
      setProblem(p);
      setWords('');
      setSettled('');
      setDraft('');
      setHeard(false);
      setElapsedSec(0);
      setPhase('off');
    };
    if (!mine.heard) return over('nothing_heard');
    setPhase('writing');
    try {
      const live = await mine.line.finish();
      if (run.current !== mine) return;
      let finalText: string | null = live;
      if (!finalText) {
        const res = await fetch(`/api/dictate?lang=${latest.current.lang}`, {
          method: 'POST',
          headers: { ...(await latest.current.headers()), 'Content-Type': 'audio/wav' },
          body: wavOf(mine.pieces),
          signal: mine.abort.signal,
        });
        const data = (await res.json().catch(() => ({}))) as { text?: string; error?: string };
        if (run.current !== mine) return;
        if (!res.ok || typeof data.text !== 'string') {
          return over(data.error === 'daily_limit' ? 'limit' : data.error === 'rate_limited' ? 'too_fast' : data.error === 'session_expired' ? 'signed_out' : 'failed');
        }
        finalText = data.text;
      }
      const clean = finalText.trim();
      if (!clean) return over('nothing_heard');
      latest.current.onText(clean);
      over(null);
    } catch {
      over('failed');
    }
  }, []);

  const start = useCallback(async () => {
    if (run.current) return;
    setProblem(null);
    setWords('');
    setSettled('');
    setDraft('');
    setHeard(false);
    setElapsedSec(0);
    setPhase('starting');
    const line = new LiveLine((text, parts) => {
      if (run.current !== mine) return;
      setWords(text);
      setSettled(parts.settled);
      setDraft(parts.draft);
    });
    const mine = { mic: new Mic(), line, pieces: [] as Uint8Array[], heard: false, ending: false, lastVoice: Date.now(), abort: new AbortController() };
    run.current = mine;
    const openLine = async () => {
      const res = await fetch(`/api/dictate/live?lang=${latest.current.lang}`, { method: 'POST', headers: await latest.current.headers(), signal: mine.abort.signal });
      if (!res.ok) throw new Error('no live line');
      line.connect((await res.json()) as { token: string; model: string });
    };
    // Together with the microphone: waiting for one after the other would hold back the first words.
    void openLine().catch(() => line.fail());
    try {
      await mine.mic.start(
        (pcm, loud) => {
          if (run.current !== mine) return;
          level.current = loud;
          mine.pieces.push(fromBase64(pcm));
          line.add(pcm);
          if (!mine.heard && loud > ANY_SOUND) {
            mine.heard = true;
            setHeard(true);
          }
          if (loud > VOICE_LEVEL) mine.lastVoice = Date.now();
          // Pieces are 40 ms long.
          if (mine.pieces.length >= MAX_SECONDS * 25 || Date.now() - mine.lastVoice > QUIET_MS) void finish();
        },
        () => void finish(),
        savedMicrophone()
      );
      if (run.current === mine) {
        mine.lastVoice = Date.now();
        setPhase((p) => (p === 'starting' ? 'listening' : p));
      }
    } catch (err) {
      if (run.current !== mine) return;
      run.current = null;
      mine.abort.abort();
      line.close();
      setProblem(err instanceof MicError ? `mic_${err.problem}` : 'mic_failed');
      setPhase('off');
    }
  }, [finish]);

  // Elapsed timer: updates once per second while actively listening.
  useEffect(() => {
    if (phase !== 'listening') return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  // Escape cancels an active listening/starting session.
  useEffect(() => {
    if (phase !== 'starting' && phase !== 'listening') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        cancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, cancel]);

  // Leaving the page, or locking the phone, must not leave an open microphone behind.
  useEffect(() => {
    const hidden = () => {
      if (document.hidden) void finish();
    };
    document.addEventListener('visibilitychange', hidden);
    return () => {
      document.removeEventListener('visibilitychange', hidden);
      run.current?.mic.stop();
      run.current?.line.close();
      run.current?.abort.abort();
      run.current = null;
    };
  }, [finish]);

  return {
    phase,
    problem,
    words,
    settled,
    draft,
    heard,
    elapsedSec,
    level,
    start,
    finish,
    cancel,
    clearProblem: useCallback(() => setProblem(null), []),
  };
}
