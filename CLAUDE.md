# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

StockViewer is a client-only React PWA that teaches kids investing with a virtual $10,000 portfolio. There is no backend: quotes come straight from the Alpha Vantage API in the browser, and all user state lives in `localStorage`. It deploys as a static site to Cloudflare Pages (see `DEPLOYMENT_GUIDE.md`).

Longer design docs live at the repo root: `PRD.md` (product requirements), `TECHNICAL_ARCHITECTURE.md`, `STOCK_API_INTEGRATION.md`, `PWA_SETUP.md`, `PWA_ICONS_SETUP.md`. They describe some features that are not built yet, so check the code before trusting them.

## Commands

```bash
npm install
cp .env.example .env      # then set VITE_ALPHA_VANTAGE_KEY
npm run dev               # Vite dev server on http://localhost:5173
npm run build             # production build to dist/ (also generates dist/sw.js)
npm run preview           # serve the built dist/
npm run format            # prettier on src/**/*.{js,jsx}
npm run create-icons      # render PWA PNG icons into public/icons from SVG (resvg + sharp)
```

Known gaps in the tooling:
- `npm run lint` fails as-is: `.eslintrc.cjs` references `eslint-plugin-react`, `eslint-plugin-react-hooks` and `eslint-plugin-react-refresh`, none of which are in `devDependencies`.
- `npm test` runs Vitest, but there are no test files yet (`vitest run` exits 1 with "No test files found"). Vitest and React Testing Library are installed; there is no Vitest config or jsdom environment set up yet. Pure functions in `src/services/calculations/` and `src/utils/` are the easiest place to start.

## Architecture

Entry: `src/main.jsx` → `App.jsx` wraps everything in `PortfolioProvider`, then `RouterProvider` with routes from `src/router.jsx`. All pages render inside `components/layout/Layout.jsx` (Header, `<Outlet>`, Footer):

| Path | Component |
| --- | --- |
| `/` | `dashboard/Dashboard.jsx` |
| `/search` | `stock/StockSearch.jsx` (opens `BuyStockModal`) |
| `/portfolio` | `portfolio/Portfolio.jsx` |
| `/transactions` | `transactions/TransactionHistory.jsx` |
| `/welcome` | `welcome/WelcomeScreen.jsx` |

### State: `src/contexts/PortfolioContext.jsx`

The single source of truth, a `useReducer` exposed through `usePortfolio()`. State shape is `{ user: { startingBalance, currentCash, createdAt }, portfolio: Holding[], transactions: Transaction[], priceCache: { [symbol]: quote } }`.

- Actions: `LOAD_DATA`, `BUY_STOCK`, `SELL_STOCK`, `UPDATE_PRICE_CACHE`, `RESET_PORTFOLIO`.
- Each buy creates a **new holding** (its own `id`); buys of the same symbol are not merged. `SELL_STOCK` works per `holdingId` and scales `totalCost` down proportionally on a partial sell.
- Transactions are prepended (newest first).
- The provider loads all four keys from `localStorage` on mount and writes all four back on every state change.
- Derived values (`portfolioValue`, `totalValue`, `totalStats`, `holdingsWithData`) are computed every render with helpers from `services/calculations/`. A holding with no cached price falls back to its `purchasePrice`.
- `buyStock`/`sellStock` wrap `dispatch` in try/catch and return `{ success, error }`, but the reducer's `throw` for insufficient funds/shares is not reliably caught that way (React runs reducers during render). Callers validate first: `BuyStockModal` checks with `utils/validators.js` before calling `buyStock`. Keep validating in the UI; don't rely on the reducer throwing.
- There is no sell UI yet; `sellStock` exists only in the context.

### Stock data: `src/services/api/`

- `apiConfig.js`: base URLs, keys from `import.meta.env`, timeouts, `CACHE_DURATION` (default 5 min).
- `alphaVantage.js`: Axios client that maps Alpha Vantage's numbered-key JSON (`'05. price'`, etc.) to `{ symbol, price, change, changePercent, lastUpdated }` and search results to `{ symbol, name, type, region, currency }`.
- `stockApi.js`: exports the singleton `stockApiService`. It filters search results to US equities (max 10), caches quotes in memory **and** in `localStorage` under `stockviewer_price_cache`, returns stale cache entries with `isStale: true` when the API fails, and `getBatchPrices` fetches sequentially with a **12 second delay** between symbols to respect Alpha Vantage's free-tier limit (5/min, 25/day).
- Finnhub is configured in `apiConfig.js`, `.env.example` and the Workbox cache rules, but no Finnhub client exists yet.

Hooks in `src/hooks/` wrap the service for components: `useStockSearch` (500 ms debounce, min 2 chars) and `useStockPrice(symbol, autoFetch)`.

### Persistence

`services/storage/localStorage.js` (`LocalStorageService`) is a JSON wrapper around `localStorage`; `clear()` removes only the StockViewer keys. All keys are prefixed `stockviewer_`. The key names are currently duplicated in `PortfolioContext.jsx`, `LocalStorageService.KEYS`, `services/storage/storageKeys.js`, and as a string literal in `stockApi.js`; change them everywhere together.

Note that both `stockApi.js` and `PortfolioContext` write `stockviewer_price_cache`, and the context overwrites it from its own state on every change.

### Other modules

- `services/calculations/`: pure functions for portfolio value, allocation, top performers and profit/loss.
- `utils/formatters.js` (currency, percent, dates via `toLocaleDateString`), `utils/validators.js` (purchase/quantity checks), `utils/constants.js` (`APP_CONFIG`, error messages, transaction types).
- `components/common/`: `Button`, `Card`, `Loading`, `ErrorMessage`.

## Conventions

- Plain JavaScript + JSX (no TypeScript), function components and hooks, ES modules.
- Styling is Tailwind utility classes only (`tailwind.config.js`, `src/styles/index.css`); icons come from `lucide-react`.
- Environment variables must start with `VITE_` to reach the client. Never commit `.env`. Because the app is client-only, any API key is visible in the shipped bundle.
- Audience is children: keep UI text simple and friendly.

## PWA notes

`vite-plugin-pwa` (`vite.config.js`) generates the manifest and `sw.js` with Workbox runtime caching (Alpha Vantage/Finnhub responses `CacheFirst` for 5 minutes, images, Google Fonts). Dev mode also serves the service worker (`devOptions.enabled`), so stale caches can hide changes during development; clear site data or unregister the worker if behavior looks wrong. `main.jsx` also registers `/sw.js` by hand alongside the plugin's `autoUpdate` registration. `index.html` also links the static `public/manifest.json`, in addition to the manifest the plugin generates, so keep the two in sync.
