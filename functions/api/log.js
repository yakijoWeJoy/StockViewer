// POST /api/log  — receives batches of client events (user actions + errors)
// GET  /api/log  — reads recent stored events (needs LOGS_ADMIN_TOKEN)
//
// Every event is written as a structured JSON line to the Functions log
// (Cloudflare dashboard > Workers & Pages > project > Logs).
// If a KV namespace is bound as LOGS, batches are also stored for 30 days so
// they can be queried later (e.g. by a script or a scheduled AI fix-it job).
//
// Privacy: the app is for kids. We store an anonymous random id only.
// No IP address, no name, no email.

import { json, serverLog } from '../_lib/http.js';

const MAX_BODY_BYTES = 64 * 1024;
const MAX_EVENTS = 50;
const KV_TTL_SECONDS = 30 * 24 * 60 * 60;
const ALLOWED_TYPES = new Set(['event', 'error', 'page_view', 'perf']);

function clean(value, depth = 0) {
  if (value == null) return value;
  if (typeof value === 'string') return value.slice(0, 2000);
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  if (depth > 3) return '[depth]';
  if (Array.isArray(value)) return value.slice(0, 20).map(v => clean(v, depth + 1));
  if (typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value).slice(0, 30)) out[String(k).slice(0, 50)] = clean(v, depth + 1);
    return out;
  }
  return String(value).slice(0, 200);
}

function sanitizeEvent(e) {
  if (!e || typeof e !== 'object') return null;
  const type = ALLOWED_TYPES.has(e.type) ? e.type : null;
  const name = typeof e.name === 'string' ? e.name.slice(0, 80) : null;
  if (!type || !name) return null;
  return {
    type,
    name,
    ts: typeof e.ts === 'number' ? e.ts : Date.now(),
    path: typeof e.path === 'string' ? e.path.slice(0, 200) : undefined,
    data: clean(e.data)
  };
}

export async function onRequestPost(context) {
  const { request, env } = context;

  const length = Number(request.headers.get('Content-Length') || 0);
  if (length > MAX_BODY_BYTES) return json({ error: 'Payload too large' }, 413);

  let body;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return json({ error: 'Payload too large' }, 413);
    body = JSON.parse(text);
  } catch {
    return json({ error: 'Invalid JSON' }, 400);
  }

  const events = (Array.isArray(body.events) ? body.events : [])
    .slice(0, MAX_EVENTS)
    .map(sanitizeEvent)
    .filter(Boolean);

  if (events.length === 0) return json({ ok: true, stored: 0 });

  const meta = {
    anonId: typeof body.anonId === 'string' ? body.anonId.slice(0, 40) : 'unknown',
    sessionId: typeof body.sessionId === 'string' ? body.sessionId.slice(0, 40) : 'unknown',
    appVersion: typeof body.appVersion === 'string' ? body.appVersion.slice(0, 40) : undefined,
    userAgent: (request.headers.get('User-Agent') || '').slice(0, 200),
    country: request.cf?.country,
    receivedAt: Date.now()
  };

  for (const e of events) {
    serverLog(e.type === 'error' ? 'error' : 'info', `client:${e.name}`, {
      clientType: e.type,
      anonId: meta.anonId,
      sessionId: meta.sessionId,
      path: e.path,
      data: e.data
    });
  }

  if (env.LOGS) {
    const reverseTs = String(9999999999999 - meta.receivedAt).padStart(13, '0');
    const hasError = events.some(e => e.type === 'error');
    const key = `${hasError ? 'err' : 'evt'}:${reverseTs}:${crypto.randomUUID().slice(0, 8)}`;
    const write = env.LOGS.put(key, JSON.stringify({ ...meta, events }), {
      expirationTtl: KV_TTL_SECONDS,
      metadata: { count: events.length, hasError }
    });
    if (context.waitUntil) context.waitUntil(write);
    else await write;
  }

  return json({ ok: true, stored: events.length });
}

// GET /api/log?kind=err&limit=20   (Authorization: Bearer <LOGS_ADMIN_TOKEN>)
export async function onRequestGet(context) {
  const { request, env } = context;

  if (!env.LOGS_ADMIN_TOKEN) return json({ error: 'Log reading is not enabled' }, 404);
  const auth = request.headers.get('Authorization') || '';
  if (auth !== `Bearer ${env.LOGS_ADMIN_TOKEN}`) return json({ error: 'Unauthorized' }, 401);
  if (!env.LOGS) return json({ error: 'LOGS KV namespace is not bound' }, 503);

  const url = new URL(request.url);
  const kind = url.searchParams.get('kind') === 'evt' ? 'evt' : url.searchParams.get('kind') === 'all' ? '' : 'err';
  const limit = Math.min(Number(url.searchParams.get('limit')) || 20, 100);

  const list = await env.LOGS.list({ prefix: kind ? `${kind}:` : undefined, limit });
  const entries = await Promise.all(
    list.keys.map(async k => ({ key: k.name, ...(await env.LOGS.get(k.name, 'json')) }))
  );
  return json({ entries, cursor: list.list_complete ? null : list.cursor });
}
