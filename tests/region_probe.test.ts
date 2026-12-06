import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/lib/regionProbe', () => ({ runRegionProbe: vi.fn(async () => ({ region: 'test1', d1: { ok: true }, providers: [] })) }));
import { runRegionProbe } from '../src/lib/regionProbe';
import { GET } from '../src/app/api/status/route';

describe('/api/status?probe=1', () => {
  it('runs only for a caller with the status secret', async () => {
    process.env.STATUS_SECRET = 'probe-secret';
    const anon = await (await GET(new Request('http://x/api/status?probe=1'))).json();
    expect(anon.probe).toBeUndefined();
    expect(runRegionProbe).not.toHaveBeenCalled();

    const authed = await (await GET(new Request('http://x/api/status?probe=1', { headers: { authorization: 'Bearer probe-secret' } }))).json();
    expect(authed.probe).toMatchObject({ region: 'test1' });

    const noProbe = await (await GET(new Request('http://x/api/status', { headers: { authorization: 'Bearer probe-secret' } }))).json();
    expect(noProbe.probe).toBeUndefined();
    delete process.env.STATUS_SECRET;
  });
});
