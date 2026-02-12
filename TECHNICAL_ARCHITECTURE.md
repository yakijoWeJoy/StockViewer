# Technical Architecture Document
# Stock Education App for Kids - "StockViewer"

## 1. Technology Stack

### 1.1 Frontend Framework
**Recommendation: React 18+ with Vite**

**Rationale**:
- Modern, fast development experience
- Component-based architecture perfect for reusable UI elements
- Large ecosystem and community support
- Built-in hooks for state management
- Vite provides fast hot module replacement (HMR)
- Easy to deploy as static site (no backend needed)

**Alternatives Considered**:
- Vue.js - Good option, slightly smaller ecosystem
- Vanilla JavaScript - More control, but slower development
- Next.js - Overkill for client-only app

### 1.2 Technology Choices

```
Frontend Framework:    React 18.x
Build Tool:           Vite 5.x
PWA Support:          vite-plugin-pwa (Workbox)
Language:             JavaScript (or TypeScript for better type safety)
Styling:              Tailwind CSS 3.x (utility-first, responsive)
State Management:     React Context API + useReducer
HTTP Client:          Axios / Fetch API
Stock API:            Alpha Vantage (primary), Finnhub (backup)
Data Validation:      Zod (optional, for runtime type checking)
Date Handling:        date-fns (lightweight alternative to moment.js)
Charts (Phase 2):     Recharts / Chart.js
Icons:                Lucide React / React Icons
Testing:              Vitest + React Testing Library
```

---

## 2. Project Structure

```
StockViewer/
├── public/
│   ├── favicon.ico
│   ├── manifest.json
│   ├── robots.txt
│   └── icons/
│       ├── icon-72x72.png
│       ├── icon-96x96.png
│       ├── icon-128x128.png
│       ├── icon-144x144.png
│       ├── icon-152x152.png
│       ├── icon-192x192.png
│       ├── icon-384x384.png
│       └── icon-512x512.png
├── src/
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Loading.jsx
│   │   │   └── ErrorMessage.jsx
│   │   ├── layout/
│   │   │   ├── Header.jsx
│   │   │   ├── Footer.jsx
│   │   │   └── Layout.jsx
│   │   ├── dashboard/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── PortfolioSummary.jsx
│   │   │   ├── QuickActions.jsx
│   │   │   └── MarketHighlights.jsx
│   │   ├── stock/
│   │   │   ├── StockSearch.jsx
│   │   │   ├── StockCard.jsx
│   │   │   ├── StockList.jsx
│   │   │   └── BuyStockForm.jsx
│   │   ├── portfolio/
│   │   │   ├── Portfolio.jsx
│   │   │   ├── PortfolioTable.jsx
│   │   │   ├── StockHolding.jsx
│   │   │   └── ProfitLossIndicator.jsx
│   │   ├── transactions/
│   │   │   ├── TransactionHistory.jsx
│   │   │   └── TransactionItem.jsx
│   │   └── welcome/
│   │       ├── WelcomeScreen.jsx
│   │       └── Tutorial.jsx
│   ├── contexts/
│   │   ├── PortfolioContext.jsx
│   │   └── AppContext.jsx
│   ├── hooks/
│   │   ├── useLocalStorage.js
│   │   ├── useStockPrice.js
│   │   ├── usePortfolio.js
│   │   └── useTransactions.js
│   ├── services/
│   │   ├── api/
│   │   │   ├── stockApi.js
│   │   │   ├── alphaVantage.js
│   │   │   └── apiConfig.js
│   │   ├── storage/
│   │   │   ├── localStorage.js
│   │   │   └── storageKeys.js
│   │   └── calculations/
│   │       ├── profitLoss.js
│   │       └── portfolio.js
│   ├── utils/
│   │   ├── formatters.js
│   │   ├── validators.js
│   │   ├── constants.js
│   │   └── helpers.js
│   ├── styles/
│   │   ├── index.css
│   │   └── tailwind.config.js
│   ├── App.jsx
│   ├── main.jsx
│   └── router.jsx
├── .env.example
├── .gitignore
├── package.json
├── vite.config.js
├── tailwind.config.js
├── PRD.md
├── TECHNICAL_ARCHITECTURE.md
└── README.md
```

---

## 3. Component Architecture

### 3.1 Component Hierarchy

```
App
├── Layout
│   ├── Header
│   └── Footer
└── Router
    ├── WelcomeScreen (first-time users)
    ├── Dashboard
    │   ├── PortfolioSummary
    │   ├── QuickActions
    │   └── MarketHighlights
    ├── StockSearch
    │   ├── SearchInput
    │   ├── StockList
    │   │   └── StockCard (multiple)
    │   └── BuyStockForm (modal/drawer)
    ├── Portfolio
    │   ├── PortfolioTable
    │   │   └── StockHolding (multiple)
    │   │       └── ProfitLossIndicator
    │   └── PortfolioStats
    └── TransactionHistory
        └── TransactionItem (multiple)
```

### 3.2 Key Components Description

#### 3.2.1 Dashboard Component
```jsx
// Main dashboard showing portfolio overview
- Displays total portfolio value
- Shows available cash
- Displays total P&L
- Quick action buttons (Buy Stock, View Portfolio)
- Featured/Popular stocks
```

#### 3.2.2 StockSearch Component
```jsx
// Search and buy stocks
- Search input with debouncing
- Stock results list
- Real-time price display
- Buy modal/form
```

#### 3.2.3 Portfolio Component
```jsx
// Display all holdings
- Table/List of owned stocks
- Current prices (fetched from API)
- P&L calculations
- Sort and filter capabilities
```

#### 3.2.4 BuyStockForm Component
```jsx
// Form to purchase stocks
- Quantity input
- Price display
- Total cost calculation
- Validation (sufficient funds)
- Confirmation
```

---

## 4. State Management

### 4.1 Global State (Context API)

```jsx
// src/contexts/PortfolioContext.jsx

const PortfolioContext = {
  // User Data
  user: {
    startingBalance: 10000,
    currentCash: 7500,
    createdAt: timestamp
  },

  // Portfolio Holdings
  portfolio: [
    {
      id: uuid,
      symbol: string,
      companyName: string,
      quantity: number,
      purchasePrice: number,
      purchaseDate: timestamp,
      totalCost: number
    }
  ],

  // Transactions
  transactions: [
    {
      id: uuid,
      type: 'BUY' | 'SELL',
      symbol: string,
      quantity: number,
      price: number,
      total: number,
      date: timestamp
    }
  ],

  // Price Cache
  priceCache: {
    [symbol]: {
      price: number,
      change: number,
      changePercent: number,
      lastUpdated: timestamp
    }
  },

  // Actions
  buyStock: (symbol, quantity, price) => {},
  sellStock: (holdingId, quantity) => {},
  refreshPrices: () => {},
  resetPortfolio: () => {}
}
```

### 4.2 State Management Flow

```
Component → useContext(PortfolioContext) → State/Actions
                ↓
         Context Provider
                ↓
         useReducer (state logic)
                ↓
         localStorage (persistence)
```

---

## 5. Data Flow Architecture

### 5.1 Application Data Flow

```
┌─────────────────┐
│   Components    │
└────────┬────────┘
         │
         ↓
┌─────────────────┐
│  Custom Hooks   │ (usePortfolio, useStockPrice)
└────────┬────────┘
         │
    ┌────┴────┐
    ↓         ↓
┌─────────┐ ┌─────────┐
│ Context │ │   API   │
│  State  │ │ Service │
└────┬────┘ └────┬────┘
     │           │
     ↓           ↓
┌──────────┐ ┌──────────┐
│localStorage│ │Stock API │
└──────────┘ └──────────┘
```

### 5.2 Buy Stock Flow

```
1. User fills BuyStockForm
2. Component calls buyStock() from context
3. Context reducer validates:
   - Sufficient funds
   - Valid quantity
4. If valid:
   - Deduct cash
   - Add to portfolio
   - Create transaction record
   - Save to localStorage
5. Update UI with new state
```

### 5.3 Price Update Flow

```
1. Component mounts / User clicks refresh
2. Check priceCache timestamp
3. If expired (> 5 minutes):
   - Call API service
   - Fetch latest prices
   - Update priceCache
   - Save to localStorage
4. If cached:
   - Use cached prices
5. Calculate P&L with latest prices
6. Display in UI
```

---

## 6. API Integration

### 6.1 Stock API Service Architecture

```javascript
// src/services/api/stockApi.js

class StockApiService {
  constructor() {
    this.primaryApi = new AlphaVantageApi();
    this.fallbackApi = new FinnhubApi();
    this.cache = new PriceCache();
  }

  async searchStocks(query) {}
  async getStockPrice(symbol) {}
  async getStockInfo(symbol) {}
  async getBatchPrices(symbols) {}
}
```

### 6.2 API Configuration

```javascript
// src/services/api/apiConfig.js

export const API_CONFIG = {
  ALPHA_VANTAGE: {
    BASE_URL: 'https://www.alphavantage.co/query',
    API_KEY: import.meta.env.VITE_ALPHA_VANTAGE_KEY,
    RATE_LIMIT: 25, // per day for free tier
    TIMEOUT: 5000
  },

  FINNHUB: {
    BASE_URL: 'https://finnhub.io/api/v1',
    API_KEY: import.meta.env.VITE_FINNHUB_KEY,
    RATE_LIMIT: 60, // per minute
    TIMEOUT: 5000
  },

  CACHE_DURATION: 5 * 60 * 1000 // 5 minutes
};
```

### 6.3 Alpha Vantage Integration

```javascript
// src/services/api/alphaVantage.js

export class AlphaVantageApi {
  async getQuote(symbol) {
    const url = `${BASE_URL}?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();

    return {
      symbol: symbol,
      price: parseFloat(data['Global Quote']['05. price']),
      change: parseFloat(data['Global Quote']['09. change']),
      changePercent: parseFloat(data['Global Quote']['10. change percent'])
    };
  }

  async searchSymbol(query) {
    const url = `${BASE_URL}?function=SYMBOL_SEARCH&keywords=${query}&apikey=${API_KEY}`;
    // Returns list of matching stocks
  }
}
```

### 6.4 API Error Handling Strategy

```javascript
// Fallback mechanism
async function getStockPrice(symbol) {
  try {
    // Try primary API
    return await primaryApi.getQuote(symbol);
  } catch (error) {
    if (isRateLimitError(error)) {
      // Try fallback API
      return await fallbackApi.getQuote(symbol);
    }

    if (isCacheAvailable(symbol)) {
      // Use cached data
      return getCachedPrice(symbol);
    }

    throw new Error('Unable to fetch stock price');
  }
}
```

---

## 7. LocalStorage Management

### 7.1 Storage Service

```javascript
// src/services/storage/localStorage.js

export class LocalStorageService {
  static KEYS = {
    USER: 'stockviewer_user',
    PORTFOLIO: 'stockviewer_portfolio',
    TRANSACTIONS: 'stockviewer_transactions',
    PRICE_CACHE: 'stockviewer_price_cache'
  };

  static save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error('LocalStorage save error:', error);
      return false;
    }
  }

  static load(key, defaultValue = null) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error('LocalStorage load error:', error);
      return defaultValue;
    }
  }

  static remove(key) {
    localStorage.removeItem(key);
  }

  static clear() {
    Object.values(this.KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  }
}
```

### 7.2 Data Synchronization

```javascript
// Auto-save on state changes
useEffect(() => {
  LocalStorageService.save(KEYS.PORTFOLIO, portfolio);
}, [portfolio]);

useEffect(() => {
  LocalStorageService.save(KEYS.TRANSACTIONS, transactions);
}, [transactions]);
```

---

## 8. Custom Hooks

### 8.1 useLocalStorage Hook

```javascript
// src/hooks/useLocalStorage.js

export function useLocalStorage(key, initialValue) {
  const [storedValue, setStoredValue] = useState(() => {
    return LocalStorageService.load(key, initialValue);
  });

  const setValue = (value) => {
    setStoredValue(value);
    LocalStorageService.save(key, value);
  };

  return [storedValue, setValue];
}
```

### 8.2 useStockPrice Hook

```javascript
// src/hooks/useStockPrice.js

export function useStockPrice(symbol) {
  const [price, setPrice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPrice = async () => {
    setLoading(true);
    try {
      const data = await stockApiService.getStockPrice(symbol);
      setPrice(data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (symbol) fetchPrice();
  }, [symbol]);

  return { price, loading, error, refetch: fetchPrice };
}
```

### 8.3 usePortfolio Hook

```javascript
// src/hooks/usePortfolio.js

export function usePortfolio() {
  const { portfolio, dispatch } = useContext(PortfolioContext);

  const buyStock = (symbol, quantity, price, companyName) => {
    dispatch({
      type: 'BUY_STOCK',
      payload: { symbol, quantity, price, companyName }
    });
  };

  const calculateTotalValue = async () => {
    // Fetch current prices and calculate
  };

  const calculateProfitLoss = (holding, currentPrice) => {
    const currentValue = holding.quantity * currentPrice;
    const costBasis = holding.totalCost;
    const profitLoss = currentValue - costBasis;
    const profitLossPercent = (profitLoss / costBasis) * 100;

    return { profitLoss, profitLossPercent };
  };

  return {
    portfolio,
    buyStock,
    calculateTotalValue,
    calculateProfitLoss
  };
}
```

---

## 9. Routing

### 9.1 React Router Setup

```javascript
// src/router.jsx

import { createBrowserRouter } from 'react-router-dom';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Dashboard />
      },
      {
        path: 'search',
        element: <StockSearch />
      },
      {
        path: 'portfolio',
        element: <Portfolio />
      },
      {
        path: 'transactions',
        element: <TransactionHistory />
      },
      {
        path: 'welcome',
        element: <WelcomeScreen />
      }
    ]
  }
]);
```

---

## 10. Styling Strategy

### 10.1 Tailwind CSS Configuration

```javascript
// tailwind.config.js

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f9ff',
          500: '#3b82f6',
          600: '#2563eb',
        },
        profit: '#10b981', // green
        loss: '#ef4444',   // red
        neutral: '#6b7280' // gray
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
}
```

### 10.2 Component Styling Approach

```jsx
// Use Tailwind utility classes
<div className="bg-white rounded-lg shadow-md p-6">
  <h2 className="text-2xl font-bold text-gray-800 mb-4">
    Portfolio
  </h2>
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    {/* Content */}
  </div>
</div>
```

---

## 11. Development Setup

### 11.1 Environment Variables

```bash
# .env.example

VITE_ALPHA_VANTAGE_KEY=your_api_key_here
VITE_FINNHUB_KEY=your_api_key_here
VITE_STARTING_BALANCE=10000
VITE_CACHE_DURATION=300000
```

### 11.2 Package.json Scripts

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest",
    "lint": "eslint src --ext js,jsx",
    "format": "prettier --write \"src/**/*.{js,jsx}\""
  }
}
```

### 11.3 Dependencies

```json
{
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "axios": "^1.6.0",
    "date-fns": "^3.0.0",
    "lucide-react": "^0.300.0",
    "uuid": "^9.0.1",
    "workbox-window": "^7.0.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.2.0",
    "vite": "^5.0.0",
    "vite-plugin-pwa": "^0.17.0",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32",
    "vitest": "^1.0.0",
    "eslint": "^8.55.0",
    "prettier": "^3.1.0"
  }
}
```

---

## 12. Performance Optimization

### 12.1 Strategies

1. **API Call Optimization**
   - Aggressive caching (5-minute minimum)
   - Batch requests when possible
   - Debounce search inputs (300ms)

2. **Component Optimization**
   - Use React.memo for expensive components
   - useMemo for calculations
   - useCallback for event handlers

3. **Code Splitting**
   - Lazy load routes
   - Dynamic imports for heavy components

```javascript
const Portfolio = lazy(() => import('./components/portfolio/Portfolio'));
const TransactionHistory = lazy(() => import('./components/transactions/TransactionHistory'));
```

4. **LocalStorage Optimization**
   - Limit cache size
   - Periodic cleanup of old data
   - Compress data if needed

---

## 13. Error Handling

### 13.1 Error Boundary

```jsx
// src/components/common/ErrorBoundary.jsx

class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback />;
    }
    return this.props.children;
  }
}
```

### 13.2 API Error Handling

```javascript
try {
  const price = await fetchStockPrice(symbol);
} catch (error) {
  if (error.response?.status === 429) {
    // Rate limit exceeded
    showError('API limit reached. Using cached data.');
  } else if (error.code === 'NETWORK_ERROR') {
    // No internet
    showError('No internet connection. Please try again.');
  } else {
    // Generic error
    showError('Unable to fetch stock data.');
  }
}
```

---

## 14. Security Considerations

### 14.1 Input Validation

```javascript
// Validate stock symbol
function isValidSymbol(symbol) {
  return /^[A-Z]{1,5}$/.test(symbol);
}

// Validate quantity
function isValidQuantity(quantity, maxQuantity) {
  return Number.isInteger(quantity) &&
         quantity > 0 &&
         quantity <= maxQuantity;
}

// Validate sufficient funds
function hasSufficientFunds(cost, availableCash) {
  return cost <= availableCash;
}
```

### 14.2 XSS Prevention

```jsx
// Always use React's built-in escaping
<div>{userInput}</div> // Safe

// Never use dangerouslySetInnerHTML with user input
// ❌ <div dangerouslySetInnerHTML={{__html: userInput}} />
```

### 14.3 API Key Protection

```javascript
// Store in environment variables
// Never commit .env file
// Use .env.example as template
```

---

## 15. Testing Strategy

### 15.1 Unit Tests (Vitest)

```javascript
// src/services/calculations/profitLoss.test.js

describe('calculateProfitLoss', () => {
  it('should calculate profit correctly', () => {
    const holding = {
      quantity: 10,
      purchasePrice: 100,
      totalCost: 1000
    };
    const currentPrice = 110;

    const result = calculateProfitLoss(holding, currentPrice);

    expect(result.profitLoss).toBe(100);
    expect(result.profitLossPercent).toBe(10);
  });
});
```

### 15.2 Component Tests (React Testing Library)

```javascript
// src/components/stock/BuyStockForm.test.jsx

import { render, screen, fireEvent } from '@testing-library/react';

describe('BuyStockForm', () => {
  it('should validate insufficient funds', () => {
    render(<BuyStockForm availableCash={100} stockPrice={50} />);

    const input = screen.getByLabelText('Quantity');
    fireEvent.change(input, { target: { value: '3' } });

    expect(screen.getByText('Insufficient funds')).toBeInTheDocument();
  });
});
```

---

## 16. Deployment

### 16.1 Build Process

```bash
# Build for production
npm run build

# Output in dist/ folder
dist/
├── index.html
├── assets/
│   ├── index-[hash].js
│   └── index-[hash].css
```

### 16.2 Deployment Options

1. **Vercel** (Recommended)
   - Zero configuration
   - Automatic deployments from Git
   - Free tier available
   - Custom domain support

2. **Netlify**
   - Similar to Vercel
   - Easy setup
   - Free tier

3. **GitHub Pages**
   - Free for public repos
   - Direct from repository

4. **Cloudflare Pages**
   - Fast CDN
   - Free tier

### 16.3 Deployment Configuration

```javascript
// vite.config.js

export default defineConfig({
  plugins: [react()],
  base: '/', // Change if deploying to subdirectory
  build: {
    outDir: 'dist',
    sourcemap: false, // Disable for production
    minify: 'terser'
  }
});
```

---

## 17. Progressive Web App (PWA) Configuration

### 17.1 PWA Overview

Making StockViewer a PWA provides several benefits:
- **Installable**: Users can install the app on their device home screen
- **Offline Support**: App works without internet (with cached data)
- **App-like Experience**: Runs in standalone window without browser UI
- **Fast Loading**: Service worker caches assets for instant loading
- **Push Notifications** (optional): Engage users with updates

### 17.2 Required Dependencies

```bash
npm install -D vite-plugin-pwa workbox-window
```

### 17.3 Vite PWA Plugin Configuration

```javascript
// vite.config.js

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'icons/*.png', 'robots.txt'],

      manifest: {
        name: 'StockViewer - Learn Investing for Kids',
        short_name: 'StockViewer',
        description: 'Educational app to teach children about stock market investing',
        theme_color: '#3b82f6',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'portrait',
        scope: '/',
        start_url: '/',
        icons: [
          {
            src: '/icons/icon-72x72.png',
            sizes: '72x72',
            type: 'image/png'
          },
          {
            src: '/icons/icon-96x96.png',
            sizes: '96x96',
            type: 'image/png'
          },
          {
            src: '/icons/icon-128x128.png',
            sizes: '128x128',
            type: 'image/png'
          },
          {
            src: '/icons/icon-144x144.png',
            sizes: '144x144',
            type: 'image/png'
          },
          {
            src: '/icons/icon-152x152.png',
            sizes: '152x152',
            type: 'image/png'
          },
          {
            src: '/icons/icon-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: '/icons/icon-384x384.png',
            sizes: '384x384',
            type: 'image/png'
          },
          {
            src: '/icons/icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ],
        categories: ['education', 'finance'],
        screenshots: [
          {
            src: '/screenshots/dashboard.png',
            sizes: '1280x720',
            type: 'image/png'
          }
        ]
      },

      workbox: {
        // Cache strategies
        runtimeCaching: [
          {
            // Cache Stock API responses
            urlPattern: /^https:\/\/www\.alphavantage\.co\/query.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'stock-api-cache',
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 5 // 5 minutes
              },
              cacheableResponse: {
                statuses: [0, 200]
              }
            }
          },
          {
            // Cache external resources (fonts, images)
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
              }
            }
          },
          {
            // Cache images
            urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'images-cache',
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 60 * 60 * 24 * 30 // 30 days
              }
            }
          }
        ],

        // Files to precache
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],

        // Clean up old caches
        cleanupOutdatedCaches: true
      },

      devOptions: {
        enabled: true, // Enable PWA in development
        type: 'module'
      }
    })
  ]
});
```

### 17.4 Service Worker Registration

```javascript
// src/main.jsx

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Register Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('SW registered:', registration);
      })
      .catch(error => {
        console.log('SW registration failed:', error);
      });
  });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

### 17.5 PWA Install Prompt Component

```jsx
// src/components/common/InstallPrompt.jsx

import { useState, useEffect } from 'react';
import { Download, X } from 'lucide-react';

export function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      // Prevent default install prompt
      e.preventDefault();
      // Store the event for later use
      setDeferredPrompt(e);
      // Show custom install button
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    // Show the install prompt
    deferredPrompt.prompt();

    // Wait for the user's response
    const { outcome } = await deferredPrompt.userChoice;

    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    }

    // Clear the prompt
    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    // Save dismissal to localStorage
    localStorage.setItem('pwa-install-dismissed', Date.now().toString());
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-white rounded-lg shadow-lg border border-gray-200 p-4 z-50 animate-slide-up">
      <button
        onClick={handleDismiss}
        className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
        aria-label="Close"
      >
        <X size={20} />
      </button>

      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
          <Download className="text-white" size={24} />
        </div>

        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 mb-1">
            Install StockViewer
          </h3>
          <p className="text-sm text-gray-600 mb-3">
            Install our app for a better experience and offline access!
          </p>

          <button
            onClick={handleInstall}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white font-medium py-2 px-4 rounded-lg transition-colors"
          >
            Install App
          </button>
        </div>
      </div>
    </div>
  );
}
```

### 17.6 Offline Indicator Component

```jsx
// src/components/common/OfflineIndicator.jsx

import { useState, useEffect } from 'react';
import { WifiOff, Wifi } from 'lucide-react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowNotification(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!showNotification) return null;

  return (
    <div className={`fixed top-4 right-4 flex items-center gap-2 px-4 py-2 rounded-lg shadow-lg ${
      isOnline ? 'bg-green-500' : 'bg-orange-500'
    } text-white z-50 animate-slide-down`}>
      {isOnline ? <Wifi size={20} /> : <WifiOff size={20} />}
      <span className="font-medium">
        {isOnline ? 'Back online!' : 'You are offline'}
      </span>
    </div>
  );
}
```

### 17.7 Update Available Prompt

```jsx
// src/components/common/UpdatePrompt.jsx

import { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';

export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log('SW Registered:', r);
    },
    onRegisterError(error) {
      console.log('SW registration error', error);
    },
  });

  const handleUpdate = () => {
    updateServiceWorker(true);
  };

  if (!needRefresh) return null;

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-blue-500 rounded-lg shadow-lg p-4 z-50 text-white">
      <div className="flex items-start gap-3">
        <RefreshCw className="flex-shrink-0 mt-0.5" size={24} />

        <div className="flex-1">
          <h3 className="font-semibold mb-1">Update Available</h3>
          <p className="text-sm text-blue-100 mb-3">
            A new version of StockViewer is available. Refresh to update.
          </p>

          <div className="flex gap-2">
            <button
              onClick={handleUpdate}
              className="flex-1 bg-white text-blue-500 font-medium py-2 px-4 rounded-lg hover:bg-blue-50 transition-colors"
            >
              Update Now
            </button>
            <button
              onClick={() => setNeedRefresh(false)}
              className="px-4 py-2 text-white hover:bg-blue-600 rounded-lg transition-colors"
            >
              Later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
```

### 17.8 Integrate PWA Components in App

```jsx
// src/App.jsx

import { InstallPrompt } from './components/common/InstallPrompt';
import { OfflineIndicator } from './components/common/OfflineIndicator';
import { UpdatePrompt } from './components/common/UpdatePrompt';

function App() {
  return (
    <>
      {/* Your app content */}
      <Router />

      {/* PWA Components */}
      <InstallPrompt />
      <OfflineIndicator />
      <UpdatePrompt />
    </>
  );
}
```

### 17.9 Offline Strategy for localStorage

Since we're using localStorage, the app naturally works offline with cached data:

```javascript
// src/hooks/useStockPrice.js

export function useStockPrice(symbol) {
  const [price, setPrice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  const fetchPrice = async () => {
    // Check if offline
    if (!navigator.onLine) {
      // Use cached price from localStorage
      const cached = getCachedPrice(symbol);
      if (cached) {
        setPrice(cached);
        return;
      }
      throw new Error('No cached data available offline');
    }

    // Online: fetch from API
    setLoading(true);
    try {
      const data = await stockApiService.getStockPrice(symbol);
      setPrice(data);
      // Cache the result
      cachePrice(symbol, data);
    } catch (error) {
      // On error, try to use cached data
      const cached = getCachedPrice(symbol);
      if (cached) {
        setPrice(cached);
      } else {
        throw error;
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handleOnlineStatus = () => {
      setIsOffline(!navigator.onLine);
    };

    window.addEventListener('online', handleOnlineStatus);
    window.addEventListener('offline', handleOnlineStatus);

    return () => {
      window.removeEventListener('online', handleOnlineStatus);
      window.removeEventListener('offline', handleOnlineStatus);
    };
  }, []);

  return { price, loading, isOffline, refetch: fetchPrice };
}
```

### 17.10 Manifest.json (Alternative to Vite Plugin)

If you prefer manual manifest configuration:

```json
// public/manifest.json

{
  "name": "StockViewer - Learn Investing for Kids",
  "short_name": "StockViewer",
  "description": "Educational app to teach children about stock market investing through virtual portfolio management",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "orientation": "portrait",
  "theme_color": "#3b82f6",
  "background_color": "#ffffff",
  "icons": [
    {
      "src": "/icons/icon-72x72.png",
      "sizes": "72x72",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-96x96.png",
      "sizes": "96x96",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-128x128.png",
      "sizes": "128x128",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-144x144.png",
      "sizes": "144x144",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-152x152.png",
      "sizes": "152x152",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-192x192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-384x384.png",
      "sizes": "384x384",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-512x512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ],
  "categories": ["education", "finance", "kids"],
  "lang": "en-US",
  "dir": "ltr"
}
```

### 17.11 HTML Meta Tags for PWA

```html
<!-- public/index.html -->

<head>
  <!-- Basic PWA tags -->
  <meta name="theme-color" content="#3b82f6">
  <meta name="description" content="Learn about stock market investing through fun, educational simulation">

  <!-- Apple specific -->
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="default">
  <meta name="apple-mobile-web-app-title" content="StockViewer">
  <link rel="apple-touch-icon" href="/icons/icon-192x192.png">

  <!-- Manifest -->
  <link rel="manifest" href="/manifest.json">

  <!-- Favicon -->
  <link rel="icon" type="image/x-icon" href="/favicon.ico">
</head>
```

### 17.12 Icon Generation

Use tools to generate all required icon sizes:
- **PWA Asset Generator**: https://www.pwabuilder.com/imageGenerator
- **RealFaviconGenerator**: https://realfavicongenerator.net/
- **Figma/Photoshop**: Export manually at each size

Required sizes:
- 72x72, 96x96, 128x128, 144x144, 152x152, 192x192, 384x384, 512x512

### 17.13 Testing PWA

1. **Development Testing**
   ```bash
   npm run build
   npm run preview
   ```

2. **Chrome DevTools**
   - Open DevTools → Application tab
   - Check Manifest
   - Check Service Workers
   - Test offline mode (Network tab → Offline)

3. **Lighthouse Audit**
   - Run Lighthouse audit for PWA score
   - Aim for 90+ score
   - Fix any issues reported

4. **Real Device Testing**
   - Test installation on Android/iOS
   - Test offline functionality
   - Test update mechanism

### 17.14 PWA Benefits for StockViewer

✅ **Offline Access**: View portfolio and cached stock prices without internet
✅ **Home Screen Installation**: One-tap access like a native app
✅ **Fast Loading**: Instant loading with cached assets
✅ **App-like Experience**: Fullscreen without browser chrome
✅ **Reduced API Calls**: Service worker caching reduces API usage
✅ **Better Engagement**: Push notifications (future feature)

### 17.15 PWA Checklist

- [ ] Install vite-plugin-pwa
- [ ] Configure vite.config.js with PWA settings
- [ ] Create app icons (all required sizes)
- [ ] Set up manifest.json
- [ ] Add InstallPrompt component
- [ ] Add OfflineIndicator component
- [ ] Add UpdatePrompt component
- [ ] Test in Chrome DevTools
- [ ] Run Lighthouse audit
- [ ] Test installation on mobile devices
- [ ] Test offline functionality
- [ ] Configure cache strategies
- [ ] Add meta tags to HTML

---

## 18. Monitoring & Analytics (Optional)

### 17.1 Error Tracking
- Sentry (free tier)
- LogRocket

### 17.2 Usage Analytics
- Google Analytics 4
- Plausible (privacy-friendly)
- Simple custom tracking to localStorage

---

## 19. Future Technical Enhancements

### Phase 2
- TypeScript migration for type safety
- WebSocket for real-time prices
- Sell stocks functionality
- Advanced charts and analytics

### Phase 3
- Multi-language support (i18n / Hebrew support)
- Dark mode
- Advanced charting with D3.js
- Export to PDF/Excel
- Social sharing features
- Leaderboard / Achievements
- Push notifications for price alerts

---

## 20. Development Timeline Estimation

### Week 1: Setup & Core Infrastructure
- PWA configuration
- Project setup (Vite + React + Tailwind)
- Folder structure
- Context providers
- LocalStorage service
- API service skeleton

### Week 2: Core Features
- Dashboard UI
- Portfolio display
- Buy stock functionality
- Basic transaction history

### Week 3: Polish & Testing
- API integration
- Error handling
- Responsive design
- Testing
- Bug fixes

### Week 4: Deployment
- Final testing
- Performance optimization
- Documentation
- Deployment

---

## 21. Key Technical Decisions Summary

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Framework | React 18 | Modern, popular, component-based |
| Build Tool | Vite | Fast, modern, excellent DX |
| PWA Support | vite-plugin-pwa | Offline support, installable app |
| Styling | Tailwind CSS | Utility-first, responsive, fast |
| State Mgmt | Context + useReducer | No external library needed |
| Storage | localStorage | No backend, simple, sufficient |
| Stock API | Alpha Vantage | Free tier, reliable, good docs |
| HTTP Client | Axios | Better error handling than fetch |
| Routing | React Router | Industry standard |
| Testing | Vitest + RTL | Fast, modern, Vite integration |
| Deployment | Vercel/Netlify | Easy, free, automatic |

---

## 22. Risk Mitigation

### Technical Risks

1. **API Rate Limits**
   - Mitigation: Aggressive caching, fallback APIs, manual refresh only

2. **localStorage Limits**
   - Mitigation: Data size monitoring, periodic cleanup, warning messages

3. **Browser Compatibility**
   - Mitigation: Polyfills, feature detection, graceful degradation

4. **Data Loss**
   - Mitigation: Export/import functionality, warning before clearing data

---

## Appendix A: Quick Start Commands

```bash
# Create project
npm create vite@latest stock-viewer -- --template react
cd stock-viewer

# Install dependencies
npm install
npm install react-router-dom axios date-fns uuid lucide-react
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

---

## Appendix B: Useful Resources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Alpha Vantage API Docs](https://www.alphavantage.co/documentation/)
- [Finnhub API Docs](https://finnhub.io/docs/api)
- [React Router Documentation](https://reactrouter.com)
