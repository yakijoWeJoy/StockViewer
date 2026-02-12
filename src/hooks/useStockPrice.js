import { useState, useEffect, useCallback } from 'react';
import { stockApiService } from '../services/api/stockApi';

export function useStockPrice(symbol, autoFetch = false) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPrice = useCallback(async () => {
    if (!symbol) {
      setError('Stock symbol is required');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const quote = await stockApiService.getStockQuote(symbol);
      setData(quote);
      return quote;
    } catch (err) {
      const errorMessage = err.message || 'Failed to fetch stock price';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [symbol]);

  // Auto-fetch on mount if enabled
  useEffect(() => {
    if (autoFetch && symbol) {
      fetchPrice();
    }
  }, [autoFetch, symbol, fetchPrice]);

  const refetch = useCallback(() => {
    return fetchPrice();
  }, [fetchPrice]);

  return {
    data,
    loading,
    error,
    fetchPrice,
    refetch
  };
}
