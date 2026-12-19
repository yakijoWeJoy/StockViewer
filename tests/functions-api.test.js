import { describe, it, expect, vi, afterEach } from 'vitest';
import { onRequestGet as quoteGet } from '../functions/api/quote.js';
import { onRequestGet as searchGet } from '../functions/api/search.js';
import { onRequestPost as logPost, onRequestGet as logGet } from '../functions/api/log.js';

function mockFetch(handler) {
  const fn = vi.fn(async (url) => {
    const { status = 200, body } = handler(String(url));
    return new Response(JSON.stringify(body), { status });
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

const ctx = (url, env = {}, init) => ({ request: new Request(url, init), env, waitUntil: () => {} });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('/api/quote', () => {
  it('rejects bad symbols', async () => {
    const res = await quoteGet(ctx('https://x/api/quote?symbol=<script>', { FINNHUB_KEY: 'k' }));
    expect(res.status).toBe(400);
  });

  it('returns 503 when no key is configured', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await quoteGet(ctx('https://x/api/quote?symbol=AAPL', {}));
    expect(res.status).toBe(503);
    expect((await res.json()).code).toBe('NO_API_KEY');
  });

  it('uses Finnhub when its key is set', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    const f = mockFetch(() => ({ body: { c: 190.5, d: 1.5, dp: 0.79, t: 1 } }));
    const res = await quoteGet(ctx('https://x/api/quote?symbol=aapl', { FINNHUB_KEY: 'k' }));
    const data = await res.json();
    expect(res.status).toBe(200);
    expect(data).toMatchObject({ symbol: 'AAPL', price: 190.5, change: 1.5, changePercent: 0.79, provider: 'finnhub' });
    expect(f.mock.calls[0][0]).toContain('finnhub.io');
  });

  it('falls back to Alpha Vantage when Finnhub fails', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    mockFetch(url => url.includes('finnhub')
      ? { status: 429, body: {} }
      : { body: { 'Global Quote': { '01. symbol': 'MSFT', '05. price': '400.00', '09. change': '-2', '10. change percent': '-0.5%' } } });
    const res = await quoteGet(ctx('https://x/api/quote?symbol=MSFT', { FINNHUB_KEY: 'k', VITE_ALPHA_VANTAGE_KEY: 'a' }));
    expect(await res.json()).toMatchObject({ symbol: 'MSFT', price: 400, changePercent: -0.5, provider: 'alphavantage' });
  });

  it('maps Alpha Vantage rate-limit notes to 429', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    mockFetch(() => ({ body: { Information: 'rate limit' } }));
    const res = await quoteGet(ctx('https://x/api/quote?symbol=MSFT', { ALPHA_VANTAGE_KEY: 'a' }));
    expect(res.status).toBe(429);
  });

  it('returns 404 for unknown symbols', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    mockFetch(() => ({ body: { c: 0, d: null, dp: null, t: 0 } }));
    const res = await quoteGet(ctx('https://x/api/quote?symbol=ZZZZ', { FINNHUB_KEY: 'k' }));
    expect(res.status).toBe(404);
  });
});

describe('/api/search', () => {
  it('filters Finnhub results to US common stock', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    mockFetch(() => ({ body: { result: [
      { symbol: 'AAPL', description: 'APPLE INC', type: 'Common Stock' },
      { symbol: 'AAPL.MX', description: 'APPLE INC', type: 'Common Stock' },
      { symbol: 'APLE', description: 'ETF', type: 'ETP' }
    ] } }));
    const res = await searchGet(ctx('https://x/api/search?q=apple', { FINNHUB_KEY: 'k' }));
    const data = await res.json();
    expect(data.map(d => d.symbol)).toEqual(['AAPL']);
  });
});

describe('/api/log', () => {
  const post = (body, env = {}) => logPost(ctx('https://x/api/log', env, {
    method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' }
  }));

  it('accepts valid events and drops invalid ones', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const res = await post({ anonId: 'a', sessionId: 's', events: [
      { type: 'event', name: 'stock_bought', data: { symbol: 'AAPL' } },
      { type: 'error', name: 'TypeError', data: { message: 'x' } },
      { type: 'hack', name: 'nope' },
      { name: 'missing type' }
    ] });
    expect(await res.json()).toEqual({ ok: true, stored: 2 });
  });

  it('stores batches in KV when bound', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const put = vi.fn(async () => {});
    await post({ events: [{ type: 'error', name: 'Error', data: {} }] }, { LOGS: { put } });
    expect(put).toHaveBeenCalledOnce();
    expect(put.mock.calls[0][0]).toMatch(/^err:\d{13}:/);
  });

  it('rejects invalid JSON', async () => {
    const res = await logPost(ctx('https://x/api/log', {}, { method: 'POST', body: '{nope' }));
    expect(res.status).toBe(400);
  });

  it('protects reading logs with a token', async () => {
    const env = { LOGS_ADMIN_TOKEN: 'secret', LOGS: { list: async () => ({ keys: [], list_complete: true }) } };
    expect((await logGet(ctx('https://x/api/log', env))).status).toBe(401);
    const ok = await logGet(ctx('https://x/api/log', env, { headers: { Authorization: 'Bearer secret' } }));
    expect(ok.status).toBe(200);
    expect((await logGet(ctx('https://x/api/log', {}))).status).toBe(404);
  });
});
