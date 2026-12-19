// GET /api/search?q=apple
import { json, serverLog } from '../_lib/http.js';
import { searchSymbols } from '../_lib/providers.js';
import { cached } from '../_lib/cache.js';

const SEARCH_TTL_SECONDS = 24 * 60 * 60; // symbol lists rarely change

export async function onRequestGet(context) {
  const { request, env } = context;
  const started = Date.now();
  const query = (new URL(request.url).searchParams.get('q') || '').trim().slice(0, 40);

  if (query.length < 1) {
    return json([]);
  }

  try {
    const { data, cacheHit } = await cached(request, context, SEARCH_TTL_SECONDS, async () =>
      (await searchSymbols(env, query)).slice(0, 10)
    );
    serverLog('info', 'search', { query, results: data.length, cacheHit, ms: Date.now() - started });
    return json(data);
  } catch (err) {
    const status = err.status || 500;
    serverLog('error', 'search_failed', { query, status, code: err.code, message: err.message, ms: Date.now() - started });
    return json({ error: err.message, code: err.code || 'INTERNAL' }, status);
  }
}
