/** The talk and its case file, kept for this browser tab only, so opening the application page does not lose them. */
import { EMPTY_CASE, type CaseFile } from './caseFile';
import type { TalkEntry } from './transcript';

const TALK_KEY = 'mylaws_agent_talk';
const MODE_KEY = 'mylaws_ask_mode';

export interface SavedTalk {
  entries: TalkEntry[];
  file: CaseFile;
  handle: string | null;
  handleAt: number;
  /** The model the handle belongs to; another one cannot pick that talk up. */
  handleModel?: string | null;
}

export function loadTalk(): SavedTalk | null {
  try {
    const raw = JSON.parse(sessionStorage.getItem(TALK_KEY) || 'null');
    if (!raw || !Array.isArray(raw.entries) || !raw.file || typeof raw.file !== 'object') return null;
    return {
      entries: raw.entries,
      file: { ...EMPTY_CASE, ...raw.file },
      handle: typeof raw.handle === 'string' ? raw.handle : null,
      handleAt: Number(raw.handleAt) || 0,
      handleModel: typeof raw.handleModel === 'string' ? raw.handleModel : null,
    };
  } catch {
    return null;
  }
}
export function saveTalk(talk: SavedTalk): void {
  try {
    sessionStorage.setItem(TALK_KEY, JSON.stringify(talk));
  } catch {}
}
export function clearTalk(): void {
  try {
    sessionStorage.removeItem(TALK_KEY);
  } catch {}
}

export type AskMode = 'chat' | 'agent';
export function loadAskMode(): AskMode {
  try {
    return sessionStorage.getItem(MODE_KEY) === 'agent' ? 'agent' : 'chat';
  } catch {
    return 'chat';
  }
}
export function saveAskMode(mode: AskMode): void {
  try {
    sessionStorage.setItem(MODE_KEY, mode);
  } catch {}
}
