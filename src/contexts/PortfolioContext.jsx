import { createContext, useContext, useReducer, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { LocalStorageService } from '../services/storage/localStorage';
import { logger } from '../services/logging/logger';
import { calculateProfitLoss, calculateTotalProfitLoss } from '../services/calculations/profitLoss';
import { calculatePortfolioValue, calculateTotalValue } from '../services/calculations/portfolio';

const PortfolioContext = createContext();

const STORAGE_KEYS = {
  USER: 'stockviewer_user',
  PORTFOLIO: 'stockviewer_portfolio',
  TRANSACTIONS: 'stockviewer_transactions',
  PRICE_CACHE: 'stockviewer_price_cache'
};

const initialState = {
  user: {
    startingBalance: 10000,
    currentCash: 10000,
    createdAt: Date.now()
  },
  portfolio: [],
  transactions: [],
  priceCache: {}
};

function portfolioReducer(state, action) {
  switch (action.type) {
    case 'LOAD_DATA':
      return { ...state, ...action.payload };

    case 'BUY_STOCK': {
      const { symbol, companyName, quantity, price } = action.payload;
      const totalCost = quantity * price;

      if (totalCost > state.user.currentCash) {
        throw new Error('Insufficient funds');
      }

      const newHolding = {
        id: uuidv4(),
        symbol,
        companyName,
        quantity,
        purchasePrice: price,
        purchaseDate: Date.now(),
        totalCost
      };

      const newTransaction = {
        id: uuidv4(),
        type: 'BUY',
        symbol,
        companyName,
        quantity,
        price,
        total: totalCost,
        date: Date.now()
      };

      return {
        ...state,
        user: {
          ...state.user,
          currentCash: state.user.currentCash - totalCost
        },
        portfolio: [...state.portfolio, newHolding],
        transactions: [newTransaction, ...state.transactions]
      };
    }

    case 'SELL_STOCK': {
      const { holdingId, quantity, price } = action.payload;
      const holding = state.portfolio.find(h => h.id === holdingId);

      if (!holding) {
        throw new Error('Holding not found');
      }

      if (quantity > holding.quantity) {
        throw new Error('Insufficient shares');
      }

      const totalRevenue = quantity * price;

      const newTransaction = {
        id: uuidv4(),
        type: 'SELL',
        symbol: holding.symbol,
        companyName: holding.companyName,
        quantity,
        price,
        total: totalRevenue,
        date: Date.now()
      };

      let updatedPortfolio;
      if (quantity === holding.quantity) {
        updatedPortfolio = state.portfolio.filter(h => h.id !== holdingId);
      } else {
        updatedPortfolio = state.portfolio.map(h =>
          h.id === holdingId
            ? {
                ...h,
                quantity: h.quantity - quantity,
                totalCost: h.totalCost * ((h.quantity - quantity) / h.quantity)
              }
            : h
        );
      }

      return {
        ...state,
        user: {
          ...state.user,
          currentCash: state.user.currentCash + totalRevenue
        },
        portfolio: updatedPortfolio,
        transactions: [newTransaction, ...state.transactions]
      };
    }

    case 'UPDATE_PRICE_CACHE':
      return {
        ...state,
        priceCache: {
          ...state.priceCache,
          ...action.payload
        }
      };

    case 'RESET_PORTFOLIO':
      return initialState;

    default:
      return state;
  }
}

export function PortfolioProvider({ children }) {
  const [state, dispatch] = useReducer(portfolioReducer, initialState);

  // Load data from localStorage on mount
  useEffect(() => {
    const user = LocalStorageService.load(STORAGE_KEYS.USER);
    const portfolio = LocalStorageService.load(STORAGE_KEYS.PORTFOLIO);
    const transactions = LocalStorageService.load(STORAGE_KEYS.TRANSACTIONS);
    const priceCache = LocalStorageService.load(STORAGE_KEYS.PRICE_CACHE);

    if (user || portfolio || transactions || priceCache) {
      dispatch({
        type: 'LOAD_DATA',
        payload: {
          user: user || initialState.user,
          portfolio: portfolio || initialState.portfolio,
          transactions: transactions || initialState.transactions,
          priceCache: priceCache || initialState.priceCache
        }
      });
    }
  }, []);

  // Save data to localStorage whenever state changes
  useEffect(() => {
    LocalStorageService.save(STORAGE_KEYS.USER, state.user);
    LocalStorageService.save(STORAGE_KEYS.PORTFOLIO, state.portfolio);
    LocalStorageService.save(STORAGE_KEYS.TRANSACTIONS, state.transactions);
    LocalStorageService.save(STORAGE_KEYS.PRICE_CACHE, state.priceCache);
  }, [state]);

  const buyStock = (symbol, companyName, quantity, price) => {
    try {
      dispatch({
        type: 'BUY_STOCK',
        payload: { symbol, companyName, quantity, price }
      });
      logger.track('stock_bought', { symbol, quantity, price, total: quantity * price, cashBefore: state.user.currentCash });
      return { success: true };
    } catch (error) {
      logger.track('stock_buy_failed', { symbol, quantity, price, reason: error.message });
      return { success: false, error: error.message };
    }
  };

  const sellStock = (holdingId, quantity, price) => {
    try {
      dispatch({
        type: 'SELL_STOCK',
        payload: { holdingId, quantity, price }
      });
      const holding = state.portfolio.find(h => h.id === holdingId);
      logger.track('stock_sold', {
        symbol: holding?.symbol,
        quantity,
        price,
        total: quantity * price,
        profit: holding ? (price - holding.purchasePrice) * quantity : undefined
      });
      return { success: true };
    } catch (error) {
      logger.track('stock_sell_failed', { holdingId, quantity, price, reason: error.message });
      return { success: false, error: error.message };
    }
  };

  const updatePriceCache = (prices) => {
    dispatch({
      type: 'UPDATE_PRICE_CACHE',
      payload: prices
    });
  };

  const resetPortfolio = () => {
    if (window.confirm('Are you sure you want to reset your portfolio? This cannot be undone.')) {
      logger.track('portfolio_reset', { holdings: state.portfolio.length, cash: state.user.currentCash });
      dispatch({ type: 'RESET_PORTFOLIO' });
      LocalStorageService.clear();
    }
  };

  // Calculate portfolio metrics
  const portfolioValue = calculatePortfolioValue(state.portfolio, state.priceCache);
  const totalValue = calculateTotalValue(state.portfolio, state.priceCache, state.user.currentCash);
  const totalStats = calculateTotalProfitLoss(state.portfolio, state.priceCache);

  // Get holding with current price data
  const getHoldingWithCurrentData = (holding) => {
    const currentPrice = state.priceCache[holding.symbol]?.price || holding.purchasePrice;
    const { currentValue, profitLoss, profitLossPercent } = calculateProfitLoss(holding, currentPrice);

    return {
      ...holding,
      currentPrice,
      currentValue,
      profitLoss,
      profitLossPercent,
      isStale: state.priceCache[holding.symbol]?.isStale || false
    };
  };

  // Get all holdings with current data
  const holdingsWithData = state.portfolio.map(getHoldingWithCurrentData);

  const value = {
    ...state,
    buyStock,
    sellStock,
    updatePriceCache,
    resetPortfolio,
    portfolioValue,
    totalValue,
    totalStats,
    holdingsWithData,
    getHoldingWithCurrentData
  };

  return (
    <PortfolioContext.Provider value={value}>
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
}
