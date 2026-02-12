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

  CACHE_DURATION: parseInt(import.meta.env.VITE_CACHE_DURATION) || 300000 // 5 minutes
};

export const API_ENDPOINTS = {
  ALPHA_VANTAGE: {
    QUOTE: 'GLOBAL_QUOTE',
    SEARCH: 'SYMBOL_SEARCH',
    TIME_SERIES: 'TIME_SERIES_DAILY'
  },

  FINNHUB: {
    QUOTE: 'quote',
    SEARCH: 'search',
    PROFILE: 'stock/profile2'
  }
};
