// Shared helpers for Cloudflare Pages Functions.

export function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders
    }
  });
}

// Structured server log line. Visible in Cloudflare dashboard
// (Workers & Pages > project > Logs) and in `wrangler pages deployment tail`.
export function serverLog(level, event, data = {}) {
  const line = JSON.stringify({ ts: new Date().toISOString(), source: 'server', level, event, ...data });
  if (level === 'error') console.error(line);
  else if (level === 'warn') console.warn(line);
  else console.log(line);
}

export const SYMBOL_RE = /^[A-Z0-9.\-^]{1,12}$/;

export function normalizeSymbol(raw) {
  const symbol = String(raw || '').trim().toUpperCase();
  return SYMBOL_RE.test(symbol) ? symbol : null;
}
