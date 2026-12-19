// Stock data providers. API keys live only on the server (Cloudflare env vars),
// never in the browser bundle.
//
// Provider order: Finnhub (free tier, 60 calls/min) if FINNHUB_KEY is set,
// otherwise Alpha Vantage (free tier, 25 calls/day).
//
// For backward compatibility we also read the old VITE_* names, so an existing
// Cloudflare Pages setup keeps working without changes.

const TIMEOUT_MS = 6000;

export class ProviderError extends Error {
  constructor(message, status = 502, code = 'PROVIDER_ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function getKeys(env) {
  return {
    finnhub: env.FINNHUB_KEY || env.VITE_FINNHUB_KEY || null,
    alphaVantage: env.ALPHA_VANTAGE_KEY || env.VITE_ALPHA_VANTAGE_KEY || null
  };
}

function isUsableKey(key) {
  return Boolean(key) && key !== 'your_api_key_here';
}

async function fetchJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (res.status === 429) throw new ProviderError('Rate limit reached', 429, 'RATE_LIMIT');
    if (!res.ok) throw new ProviderError(`Upstream HTTP ${res.status}`, 502, 'UPSTREAM_HTTP');
    return await res.json();
  } catch (err) {
    if (err instanceof ProviderError) throw err;
    if (err.name === 'AbortError') throw new ProviderError('Upstream timeout', 504, 'UPSTREAM_TIMEOUT');
    throw new ProviderError(err.message || 'Upstream fetch failed', 502, 'UPSTREAM_FETCH');
  } finally {
    clearTimeout(timer);
  }
}

// ---------- Finnhub ----------

async function finnhubQuote(symbol, key) {
  const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${encodeURIComponent(key)}`;
  const q = await fetchJson(url);
  // Finnhub returns c=0 and t=0 for unknown symbols
  if (!q || typeof q.c !== 'number' || (q.c === 0 && !q.t)) {
    throw new ProviderError('Stock not found', 404, 'NOT_FOUND');
  }
  return {
    symbol,
    price: q.c,
    change: q.d ?? 0,
    changePercent: q.dp ?? 0,
    lastUpdated: Date.now(),
    provider: 'finnhub'
  };
}

async function finnhubSearch(query, key) {
  const url = `https://finnhub.io/api/v1/search?q=${encodeURIComponent(query)}&exchange=US&token=${encodeURIComponent(key)}`;
  const data = await fetchJson(url);
  return (data.result || [])
    .filter(r => r.type === 'Common Stock' && !r.symbol.includes('.'))
    .map(r => ({
      symbol: r.symbol,
      name: r.description,
      type: 'Equity',
      region: 'United States',
      currency: 'USD'
    }));
}

// ---------- Alpha Vantage ----------

function alphaVantageCheck(data) {
  // Alpha Vantage reports rate limits as HTTP 200 with a "Note"/"Information" field
  if (data && (data.Note || data.Information)) {
    throw new ProviderError('Rate limit reached', 429, 'RATE_LIMIT');
  }
  if (data && data['Error Message']) {
    throw new ProviderError('Invalid request', 400, 'BAD_REQUEST');
  }
}

async function alphaVantageQuote(symbol, key) {
  const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${encodeURIComponent(symbol)}&apikey=${encodeURIComponent(key)}`;
  const data = await fetchJson(url);
  alphaVantageCheck(data);
  const quote = data['Global Quote'];
  if (!quote || Object.keys(quote).length === 0) {
    throw new ProviderError('Stock not found', 404, 'NOT_FOUND');
  }
  return {
    symbol: quote['01. symbol'],
    price: parseFloat(quote['05. price']),
    change: parseFloat(quote['09. change']),
    changePercent: parseFloat(String(quote['10. change percent'] || '0').replace('%', '')),
    lastUpdated: Date.now(),
    provider: 'alphavantage'
  };
}

async function alphaVantageSearch(query, key) {
  const url = `https://www.alphavantage.co/query?function=SYMBOL_SEARCH&keywords=${encodeURIComponent(query)}&apikey=${encodeURIComponent(key)}`;
  const data = await fetchJson(url);
  alphaVantageCheck(data);
  return (data.bestMatches || [])
    .map(m => ({
      symbol: m['1. symbol'],
      name: m['2. name'],
      type: m['3. type'],
      region: m['4. region'],
      currency: m['8. currency']
    }))
    .filter(s => s.type === 'Equity' && s.region === 'United States');
}

// ---------- Public API ----------

function providerChain(env) {
  const keys = getKeys(env);
  const chain = [];
  if (isUsableKey(keys.finnhub)) {
    chain.push({ name: 'finnhub', quote: s => finnhubQuote(s, keys.finnhub), search: q => finnhubSearch(q, keys.finnhub) });
  }
  if (isUsableKey(keys.alphaVantage)) {
    chain.push({ name: 'alphavantage', quote: s => alphaVantageQuote(s, keys.alphaVantage), search: q => alphaVantageSearch(q, keys.alphaVantage) });
  }
  if (chain.length === 0) {
    throw new ProviderError('No stock API key configured on the server', 503, 'NO_API_KEY');
  }
  return chain;
}

// Try each configured provider in order. "Not found" is final; other errors fall through.
async function withFallback(env, op, arg) {
  let lastError;
  for (const provider of providerChain(env)) {
    try {
      return await provider[op](arg);
    } catch (err) {
      lastError = err;
      if (err.code === 'NOT_FOUND') throw err;
    }
  }
  throw lastError;
}

export const getQuote = (env, symbol) => withFallback(env, 'quote', symbol);
export const searchSymbols = (env, query) => withFallback(env, 'search', query);
