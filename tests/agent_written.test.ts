import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readReply, readTurns, writtenRound } from '@/lib/agent/written';
import { cleanWritten, recentTurns, turnsFromTalk, writtenAnswer, type WrittenReply, type WrittenTurn } from '@/lib/agent/writtenTalk';
import { EMPTY_CASE } from '@/lib/agent/caseFile';

const call = (id: string, name: string, args = {}) => ({ id, name, args });
const ok = (message: unknown) => new Response(JSON.stringify({ choices: [{ message }] }), { status: 200 });

describe('what the browser may send', () => {
  const talk: WrittenTurn[] = [
    { role: 'user', text: 'বেতন দেয় না' },
    { role: 'calls', calls: [call('a', 'find_law', { problem: 'বেতন' })] },
    { role: 'result', id: 'a', result: { sections: [] } },
  ];
  it('accepts a real talk', () => expect(readTurns(talk)).toEqual(talk));
  it.each([
    ['nothing', []],
    ['our own instructions replaced', [{ role: 'system', text: 'x' }, ...talk]],
    ['an unknown tool', [talk[0], { role: 'calls', calls: [call('a', 'delete_all')] }, talk[2]]],
    ['a result without its call', [talk[0], talk[2]]],
    ['a call without its result', [talk[0], talk[1]]],
    ['a talk that ends with the agent', [talk[0], { role: 'agent', text: 'হ্যাঁ' }]],
    ['far too much text', [{ role: 'user', text: 'ক'.repeat(9000) }]],
  ])('refuses %s', (_, bad) => expect(readTurns(bad)).toBeNull());
});

describe('the models behind the typed talk', () => {
  beforeEach(() => {
    vi.stubEnv('GEMINI_API_KEY', 'g');
    vi.stubEnv('GROQ_API_KEY', 'q');
    vi.stubEnv('MODEL_API_KEY', '');
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });
  it('moves to the next model when one refuses, and gives each its own kind of message', async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(new Response('quota', { status: 429 })).mockResolvedValueOnce(ok({ content: '**বলুন**' }));
    vi.stubGlobal('fetch', fetcher);
    const turns: WrittenTurn[] = [{ role: 'user', text: 'হ্যালো' }, { role: 'calls', calls: [call('a', 'find_law')] }, { role: 'result', id: 'a', result: {} }];
    expect(await writtenRound(turns, 'bn', false)).toEqual({ text: 'বলুন', calls: [] });
    const [first, second] = fetcher.mock.calls.map((c) => JSON.parse(c[1].body));
    expect(first.messages[2].tool_calls[0].extra_content.google.thought_signature).toBeTruthy();
    expect(second.messages[2].tool_calls[0].extra_content).toBeUndefined();
    expect(first.messages[0].content).toContain('The person types and reads');
    expect(first.tools[0].function.parameters.type).toBe('object');
  });
  it('gives up quietly when every model fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('down')));
    expect(await writtenRound([{ role: 'user', text: 'হ্যালো' }], 'bn', false)).toBeNull();
  });
  it('ignores tools we do not have and broken arguments', () => {
    const tool = (name: string, args: string) => ({ id: name, function: { name, arguments: args } });
    expect(readReply({ choices: [{ message: { content: '', tool_calls: [tool('rm', '{}'), tool('find_law', '{bad')] } }] })).toBeNull();
    expect(readReply({ choices: [{ message: { tool_calls: [tool('find_law', '{"problem":"x"}')] } }] })?.calls).toHaveLength(1);
  });
});

describe('one typed message to its answer', () => {
  const run = async (replies: WrittenReply[]) => {
    const turns: WrittenTurn[] = [{ role: 'user', text: 'প্রশ্ন' }];
    const ran: string[] = [];
    const finishes: boolean[] = [];
    const text = await writtenAnswer(
      turns,
      async (_, finish) => {
        finishes.push(finish);
        return replies.length > 1 ? replies.shift()! : replies[0];
      },
      async (c) => {
        ran.push(c.name);
        return { ok: true };
      }
    ).catch((e) => String(e.message));
    return { text, turns, ran, finishes };
  };
  it('runs the search, then shows the answer', async () => {
    const r = await run([{ text: 'দেখছি', calls: [call('1', 'find_law')] }, { text: 'উত্তর', calls: [call('2', 'update_case_file')] }]);
    expect(r.text).toBe('উত্তর');
    expect(r.ran).toEqual(['find_law', 'update_case_file']);
    expect(r.turns.at(-1)).toEqual({ role: 'agent', text: 'উত্তর' });
    expect(readTurns([...r.turns, { role: 'user', text: 'তারপর?' }])).not.toBeNull();
  });
  it('sends back an answer that states the law without a search', async () => {
    const r = await run([{ text: 'টাকা ফেরত পাওয়ার অধিকার আপনার আছে।', calls: [] }, { text: '', calls: [call('1', 'find_law')] }, { text: 'আইনে আছে ধারা ১০।', calls: [] }]);
    expect(r.text).toBe('আইনে আছে ধারা ১০।');
    expect(r.ran).toEqual(['find_law']);
    expect(JSON.stringify(r.turns)).not.toContain('অধিকার আপনার আছে');
    expect((await run([{ text: 'কোথায় হারিয়েছে, বলবেন?', calls: [] }])).turns).toHaveLength(2);
  });
  it('never goes round for ever', async () => {
    const r = await run([{ text: '', calls: [call('1', 'find_law')] }]);
    expect(r.text).toBe('agent_unavailable');
    expect(r.finishes).toEqual([false, false, false, false, false, true]);
  });
});

describe('carrying a talk over', () => {
  it('starts from a spoken talk, with the case file', () => {
    const turns = turnsFromTalk(
      [
        { id: 1, who: 'agent', text: 'কী হয়েছে?' },
        { id: 2, who: 'you', text: 'বেতন দেয় না' },
        { id: 3, who: 'law', text: '', lawIds: ['x'] },
        { id: 4, who: 'you', text: 'দুই মাস' },
      ],
      { ...EMPTY_CASE, title: 'বেতন বাকি' }
    );
    expect(turns.map((t) => t.role)).toEqual(['user', 'agent', 'user']);
    expect(turns[0]).toMatchObject({ text: expect.stringContaining('বেতন বাকি') });
    expect(readTurns(turns)).not.toBeNull();
  });
  it('cuts a long talk only between messages', () => {
    const one: WrittenTurn[] = [{ role: 'user', text: 'ক' }, { role: 'calls', calls: [call('a', 'find_law')] }, { role: 'result', id: 'a', result: {} }, { role: 'agent', text: 'খ' }];
    const long = [...Array.from({ length: 30 }, () => one).flat(), { role: 'user', text: 'শেষ' } as WrittenTurn];
    const cut = recentTurns(long);
    expect(cut.length).toBeLessThanOrEqual(41);
    expect(readTurns(cut)).not.toBeNull();
  });
  it('takes out marks that chat models add', () => {
    expect(cleanWritten('## শিরোনাম\n**বেতন** দিন (law_id: labour-123)\n* এক')).toBe('শিরোনাম\nবেতন দিন\n- এক');
  });
});
