import { ServerStockApi, apiErrorCode } from './serverApi';
import { API_CONFIG } from './apiConfig';
import { LocalStorageService } from '../storage/localStorage';
import { logger } from '../logging/logger';

class StockApiService {
  constructor() {
    this.api = new ServerStockApi();
    this.cache = {};
  }

  /**
   * Search for stocks by symbol or company name
   * @param {string} query - Search query
   * @returns {Promise<Array>} - Array of stock matches
   */
  async searchStocks(query) {
    if (!query || query.trim().length < 1) {
      return [];
    }

    try {
      // The server already filters to US equities and limits to 10 results
      const results = await this.api.searchSymbol(query);
      logger.track('stock_search', { query: query.slice(0, 40), results: results.length });
      return results;
    } catch (error) {
      console.error('Stock search error:', error);
      logger.logError(error, { source: 'stock_search', query: query.slice(0, 40), code: apiErrorCode(error) });
      throw new Error('Failed to search stocks. Please try again.');
    }
  }

  /**
   * Get real-time quote for a stock symbol
   * @param {string} symbol - Stock symbol (e.g., 'AAPL')
   * @returns {Promise<Object>} - Stock quote data
   */
  async getStockQuote(symbol) {
    if (!symbol) {
      throw new Error('Stock symbol is required');
    }

    const upperSymbol = symbol.toUpperCase();

    // Check cache first
    const cached = this.getCachedPrice(upperSymbol);
    if (cached && this.isCacheValid(cached.lastUpdated)) {
      console.log(`Using cached price for ${upperSymbol}`);
      return cached;
    }

    try {
      const quote = await this.api.getQuote(upperSymbol);

      // Cache the result
      this.setCachedPrice(upperSymbol, quote);

      return quote;
    } catch (error) {
      console.error(`Stock quote error for ${upperSymbol}:`, error);
      logger.logError(error, {
        source: 'stock_quote',
        symbol: upperSymbol,
        code: apiErrorCode(error),
        usedStaleCache: Boolean(cached)
      });

      // If API fails and we have old cached data, return it with a warning
      if (cached) {
        console.warn(`Using stale cached data for ${upperSymbol}`);
        return { ...cached, isStale: true };
      }

      throw new Error(`Failed to get quote for ${upperSymbol}`);
    }
  }

  /**
   * Get quotes for multiple stocks at once
   * @param {Array<string>} symbols - Array of stock symbols
   * @returns {Promise<Object>} - Map of symbol to quote data
   */
  async getBatchPrices(symbols) {
    if (!symbols || symbols.length === 0) {
      return {};
    }

    const quotes = {};
    const errors = [];

    // The server caches quotes at the edge and handles provider rate limits,
    // so we only need a short pause between calls.
    for (const [index, symbol] of symbols.entries()) {
      try {
        const quote = await this.getStockQuote(symbol);
        quotes[symbol] = quote;

        if (index < symbols.length - 1) {
          await this.delay(300);
        }
      } catch (error) {
        console.error(`Failed to get quote for ${symbol}:`, error);
        errors.push(symbol);

        // Try to use cached data
        const cached = this.getCachedPrice(symbol);
        if (cached) {
          quotes[symbol] = { ...cached, isStale: true };
        }
      }
    }

    if (errors.length > 0) {
      console.warn(`Failed to fetch prices for: ${errors.join(', ')}`);
    }

    return quotes;
  }

  /**
   * Get cached price for a symbol
   * @param {string} symbol - Stock symbol
   * @returns {Object|null} - Cached price data or null
   */
  getCachedPrice(symbol) {
    // Check memory cache first
    if (this.cache[symbol]) {
      return this.cache[symbol];
    }

    // Check localStorage cache
    const priceCache = LocalStorageService.load('stockviewer_price_cache') || {};
    return priceCache[symbol] || null;
  }

  /**
   * Set cached price for a symbol
   * @param {string} symbol - Stock symbol
   * @param {Object} data - Price data
   */
  setCachedPrice(symbol, data) {
    // Set in memory cache
    this.cache[symbol] = data;

    // Set in localStorage cache
    const priceCache = LocalStorageService.load('stockviewer_price_cache') || {};
    priceCache[symbol] = data;
    LocalStorageService.save('stockviewer_price_cache', priceCache);
  }

  /**
   * Check if cached data is still valid
   * @param {number} timestamp - Cache timestamp
   * @returns {boolean} - True if cache is still valid
   */
  isCacheValid(timestamp) {
    if (!timestamp) return false;
    return Date.now() - timestamp < API_CONFIG.CACHE_DURATION;
  }

  /**
   * Clear all cached prices
   */
  clearCache() {
    this.cache = {};
    LocalStorageService.save('stockviewer_price_cache', {});
  }

  /**
   * Utility function to add delay
   * @param {number} ms - Milliseconds to delay
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const stockApiService = new StockApiService();
