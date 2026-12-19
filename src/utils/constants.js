export const APP_CONFIG = {
  // The kid starts with 100,000 virtual shekels
  STARTING_BALANCE: parseInt(import.meta.env.VITE_STARTING_BALANCE) || 100000,
  CACHE_DURATION: parseInt(import.meta.env.VITE_CACHE_DURATION) || 300000, // 5 minutes
  APP_NAME: 'שוברים את השוק',
  APP_VERSION: '2.0.0',
  // Bumped when the saved data shape changes, so old saves start fresh
  DATA_VERSION: 2
};

// US stocks are priced in dollars, the portfolio is in shekels.
// This is an approximate rate; it can be changed with VITE_USD_ILS_RATE.
export const USD_ILS_RATE = parseFloat(import.meta.env.VITE_USD_ILS_RATE) || 3.6;

// What a trade costs. These are a bit higher than a big online broker on purpose,
// so a kid actually notices that every trade costs money.
export const TRADING_COSTS = {
  // Gap between the buy price (ask) and the sell price (bid), as a fraction of the mid price
  SPREAD: 0.005,
  // Broker commission, as a fraction of the trade amount
  COMMISSION_RATE: 0.001,
  // Minimum commission per trade, in shekels
  MIN_COMMISSION_ILS: 5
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
  INSUFFICIENT_FUNDS: 'אין מספיק כסף בקופה בשביל הקנייה הזאת',
  INSUFFICIENT_SHARES: 'אין לך מספיק מניות למכור',
  INVALID_QUANTITY: 'צריך לבחור כמות של לפחות מניה אחת',
  INVALID_SYMBOL: 'הסימול של המניה לא נראה תקין',
  INVALID_PRICE: 'עוד אין לנו מחיר למניה הזאת',
  API_ERROR: 'לא הצלחנו להביא את המחיר עכשיו. נסו שוב בעוד רגע.',
  NETWORK_ERROR: 'נראה שאין חיבור לאינטרנט.',
  RATE_LIMIT: 'ביקשנו יותר מדי מחירים בבת אחת. מחכים דקה ומנסים שוב.'
};
