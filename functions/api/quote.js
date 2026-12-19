// GET /api/quote?symbol=AAPL
import { json, serverLog, normalizeSymbol } from '../_lib/http.js';
import { getQuote } from '../_lib/providers.js';
import { cached } from '../_lib/cache.js';

const QUOTE_TTL_SECONDS = 300; // 5 minutes

export async function onRequestGet(context) {
  const { request, env } = context;
  const started = Date.now();
  const symbol = normalizeSymbol(new URL(request.url).searchParams.get('symbol'));

  if (!symbol) {
    return json({ error: 'Invalid symbol', code: 'BAD_REQUEST' }, 400);
  }

  try {
    const { data, cacheHit } = await cached(request, context, QUOTE_TTL_SECONDS, () => getQuote(env, symbol));
    serverLog('info', 'quote', { symbol, cacheHit, ms: Date.now() - started });
    return json(data);
  } catch (err) {
    const status = err.status || 500;
    serverLog(status >= 500 || status === 429 ? 'error' : 'warn', 'quote_failed', {
      symbol, status, code: err.code, message: err.message, ms: Date.now() - started
    });
    return json({ error: err.message, code: err.code || 'INTERNAL' }, status);
  }
}
