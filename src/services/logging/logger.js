// Client-side logger: records user actions and errors and sends them in
// batches to /api/log (a Cloudflare Pages Function).
//
// Privacy: only an anonymous random id is used. Never pass names, emails or
// other personal details into track()/logError().

const ENDPOINT = '/api/log';
const ANON_ID_KEY = 'stockviewer_anon_id';
const FLUSH_INTERVAL_MS = 10000;
const MAX_QUEUE = 50;
const APP_VERSION = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev';

function randomId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function getAnonId() {
  try {
    let id = localStorage.getItem(ANON_ID_KEY);
    if (!id) {
      id = randomId();
      localStorage.setItem(ANON_ID_KEY, id);
    }
    return id;
  } catch {
    return 'no-storage';
  }
}

class Logger {
  constructor() {
    this.queue = [];
    this.sessionId = randomId();
    this.anonId = null;
    this.started = false;
    this.lastErrorKey = null;
  }

  init() {
    if (this.started || typeof window === 'undefined') return;
    this.started = true;
    this.anonId = getAnonId();

    window.addEventListener('error', (e) => {
      this.logError(e.error || e.message, { source: 'window.onerror', file: e.filename, line: e.lineno, col: e.colno });
    });
    window.addEventListener('unhandledrejection', (e) => {
      this.logError(e.reason, { source: 'unhandledrejection' });
    });

    // Send whatever is queued when the tab is hidden or closed
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this.flush(true);
    });
    window.addEventListener('pagehide', () => this.flush(true));

    this.timer = setInterval(() => this.flush(), FLUSH_INTERVAL_MS);

    this.track('app_open', {
      lang: navigator.language,
      screen: `${window.screen?.width}x${window.screen?.height}`,
      standalone: window.matchMedia?.('(display-mode: standalone)').matches || false
    });
  }

  push(type, name, data) {
    const event = {
      type,
      name,
      ts: Date.now(),
      path: typeof window !== 'undefined' ? window.location.pathname : undefined,
      data
    };
    if (import.meta.env?.DEV) console.debug('[log]', type, name, data ?? '');
    this.queue.push(event);
    if (this.queue.length > MAX_QUEUE) this.queue.shift();
    if (type === 'error' || this.queue.length >= 20) this.flush();
  }

  /** Record a user action, e.g. track('stock_bought', { symbol: 'AAPL', quantity: 2 }) */
  track(name, data) {
    this.push('event', name, data);
  }

  pageView(path) {
    this.push('page_view', 'page_view', { path });
  }

  /** Record an error. `error` can be an Error, a string, or anything thrown. */
  logError(error, context = {}) {
    const err = error instanceof Error ? error : new Error(typeof error === 'string' ? error : JSON.stringify(error));
    const key = `${err.message}|${context.source || ''}`;
    // Avoid flooding with the same error repeated in a loop
    if (key === this.lastErrorKey) return;
    this.lastErrorKey = key;
    this.push('error', err.name || 'Error', {
      message: err.message,
      stack: (err.stack || '').split('\n').slice(0, 8).join('\n'),
      ...context
    });
  }

  flush(useBeacon = false) {
    if (this.queue.length === 0 || typeof window === 'undefined') return;
    const events = this.queue.splice(0, this.queue.length);
    const body = JSON.stringify({
      anonId: this.anonId,
      sessionId: this.sessionId,
      appVersion: APP_VERSION,
      events
    });

    try {
      if (useBeacon && navigator.sendBeacon) {
        navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'application/json' }));
        return;
      }
      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true
      }).catch(() => {
        // Logging must never break the app. Drop silently.
      });
    } catch {
      // ignore
    }
  }
}

export const logger = new Logger();
