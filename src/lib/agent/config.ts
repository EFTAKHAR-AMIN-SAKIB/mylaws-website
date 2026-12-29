/** Agent Mode settings (server only). Every value has a safe default; see .env.example. */
const int = (raw: string | undefined, fallback: number, min: number, max: number) => {
  const n = parseInt(raw || '', 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

export function agentApiKey(): string {
  // A separate key lets voice be billed apart from the chat's Gemini backup; one key for both is fine too.
  return (process.env.GEMINI_LIVE_API_KEY || process.env.GEMINI_API_KEY || '').trim();
}

const modelName = (raw: string) => raw.trim().replace(/^models\//, '');

export function agentSettings() {
  const model = modelName(process.env.GEMINI_LIVE_MODEL || 'gemini-live-1');
  const backup = modelName(process.env.GEMINI_LIVE_BACKUP_MODEL ?? 'gemini-4-live');
  return {
    model,
    /** Takes over when Google says the first model's limit is reached: each model has its own. Empty: none. */
    backupModel: backup && backup !== model ? backup : null,
    voice: (process.env.GEMINI_LIVE_VOICE || 'Kore').trim(),
    /** How long one call may last. The token stops working after this, whatever the browser does. */
    minutes: int(process.env.AGENT_SESSION_MINUTES, 15, 2, 30),
    dailyPerUser: int(process.env.AGENT_DAILY_SESSIONS, 8, 1, 1000),
    dailyPerGuest: int(process.env.AGENT_GUEST_DAILY_SESSIONS, 2, 1, 1000),
    dailyPerAddress: int(process.env.AGENT_DAILY_ADDRESS_SESSIONS, 60, 1, 100_000),
    /** Across everybody: the most calls the site will pay for in one day. */
    dailyTotal: int(process.env.AGENT_DAILY_TOTAL_SESSIONS, 100, 1, 1_000_000),
    /** Typed talk, in model rounds (one message takes one to four). It uses the chat's models, not a voice line. */
    dailyRoundsPerUser: int(process.env.AGENT_DAILY_WRITTEN_ROUNDS, 400, 1, 100_000),
    dailyRoundsPerGuest: int(process.env.AGENT_GUEST_DAILY_WRITTEN_ROUNDS, 120, 1, 100_000),
    dailyRoundsPerAddress: 3_000,
    /** Photos of a notice or letter to read. */
    dailyPhotosPerUser: int(process.env.AGENT_DAILY_PHOTOS, 20, 1, 10_000),
    dailyPhotosPerGuest: int(process.env.AGENT_GUEST_DAILY_PHOTOS, 5, 1, 10_000),
    dailyPhotosPerAddress: 150,
  };
}
