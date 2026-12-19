# Logging and server-side stock API

## Stock data (server side)

The browser never talks to a stock data provider directly and never sees an API key.

| Endpoint | What it does |
|----------|--------------|
| `GET /api/quote?symbol=AAPL` | Current price, change and % change |
| `GET /api/search?q=apple` | Up to 10 US stocks matching the text |

Code: `functions/api/quote.js`, `functions/api/search.js`, providers in `functions/_lib/providers.js`.

- Uses **Finnhub** when `FINNHUB_KEY` is set, falls back to **Alpha Vantage** (`ALPHA_VANTAGE_KEY`).
- Responses are cached at Cloudflare's edge (quotes 5 min, search 24 h) and shared by all users,
  so many kids looking at the same stock cost one upstream call.
- Errors return a `code`: `BAD_REQUEST`, `NOT_FOUND`, `RATE_LIMIT`, `NO_API_KEY`, `UPSTREAM_*`.

## Logging

### What is recorded

Client (`src/services/logging/logger.js`), sent in batches to `POST /api/log`:

| Event | When |
|-------|------|
| `app_open` | App loaded (language, screen size, installed as app or not) |
| `page_view` | Route changed |
| `stock_search` | Search finished (query, number of results) |
| `stock_bought` / `stock_sold` | Trade done (symbol, quantity, price, profit on sell) |
| `stock_buy_failed` / `stock_sell_failed` | Trade rejected |
| `portfolio_reset` | Portfolio reset |
| errors | Uncaught JS errors, unhandled promise rejections, React render crashes, failed quote/search calls |

To add an event anywhere: `logger.track('lesson_completed', { lesson: 'compound_interest' })`.
To record a caught error: `logger.logError(err, { source: 'where_it_happened' })`.

Server functions also log each quote/search with timing and cache hit/miss.

### Privacy (kids!)

Only an anonymous random id (stored in localStorage) and a per-visit session id are used.
No IP address, name or email is stored. Do not pass personal details to `track()`.

### Where to see logs

1. **Live / recent:** Cloudflare dashboard > Workers & Pages > your project > Logs (turn on
   Workers Logs / real-time logs), or `npx wrangler pages deployment tail`.
   Each line is JSON, so you can filter by `"level":"error"` or `"event":"client:..."`.
2. **Stored for 30 days (optional):** bind a KV namespace named `LOGS`, then set `LOGS_ADMIN_TOKEN`
   and read the latest errors:

   ```bash
   curl -H "Authorization: Bearer $LOGS_ADMIN_TOKEN" "https://<your-site>/api/log?kind=err&limit=20"
   # kind=err (default) | evt | all
   ```

   This is the hook for automatic fixing: a scheduled job (e.g. a Claude Code scheduled task) can
   read recent errors from this endpoint, find the cause in the code, and open a pull request.

Free-tier note: Workers KV allows 1,000 writes/day for free. Each batch (up to 20 events or 10 s)
is one write, which is plenty for a small group of users.

## Local development

```bash
cp .env.example .dev.vars   # fill in FINNHUB_KEY
npm run dev:full            # builds and runs the site + /api functions on http://localhost:8788
```

`npm run dev` (Vite only) still works for UI work, but `/api/*` calls will fail there.

Tests for the functions: `npx vitest run tests`.
