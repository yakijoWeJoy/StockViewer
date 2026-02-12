export const APP_CONFIG = {
  STARTING_BALANCE: parseInt(import.meta.env.VITE_STARTING_BALANCE) || 10000,
  CACHE_DURATION: parseInt(import.meta.env.VITE_CACHE_DURATION) || 300000, // 5 minutes
  APP_NAME: 'StockViewer',
  APP_VERSION: '1.0.0'
};

export const STOCK_EXCHANGES = {
  NASDAQ: 'NASDAQ',
  NYSE: 'NYSE',
  AMEX: 'AMEX'
};

export const TRANSACTION_TYPES = {
  BUY: 'BUY',
  SELL: 'SELL'
};

export const ERROR_MESSAGES = {
  INSUFFICIENT_FUNDS: 'You do not have enough cash for this purchase',
  INSUFFICIENT_SHARES: 'You do not have enough shares to sell',
  INVALID_QUANTITY: 'Please enter a valid quantity',
  INVALID_SYMBOL: 'Please enter a valid stock symbol',
  API_ERROR: 'Unable to fetch stock data. Please try again.',
  NETWORK_ERROR: 'Network error. Please check your connection.',
  RATE_LIMIT: 'API rate limit reached. Please try again later.'
};
