import { createContext, useContext, useReducer, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { LocalStorageService } from '../services/storage/localStorage';
import { calculateProfitLoss, calculateTotalProfitLoss, currentMidPrice } from '../services/calculations/profitLoss';
import { calculatePortfolioValue, calculateTotalValue } from '../services/calculations/portfolio';
import { quoteBuy, quoteSell } from '../services/trading/pricing';
import { validateBuyTransaction, validateSellTransaction } from '../utils/validators';
import { APP_CONFIG } from '../utils/constants';

const PortfolioContext = createContext();

const STORAGE_KEYS = {
  USER: 'stockviewer_user',
  PORTFOLIO: 'stockviewer_portfolio',
  TRANSACTIONS: 'stockviewer_transactions',
  PRICE_CACHE: 'stockviewer_price_cache'
};

function createInitialState() {
  return {
    user: {
      startingBalance: APP_CONFIG.STARTING_BALANCE,
      currentCash: APP_CONFIG.STARTING_BALANCE,
      currency: 'ILS',
      dataVersion: APP_CONFIG.DATA_VERSION,
      createdAt: Date.now()
    },
    portfolio: [],
    transactions: [],
    priceCache: {}
  };
}

// Read the saved game synchronously, so the first save never overwrites it.
// Saves from the old dollar version start fresh.
function loadSavedState() {
  const fresh = createInitialState();
  const user = LocalStorageService.load(STORAGE_KEYS.USER);
  const priceCache = LocalStorageService.load(STORAGE_KEYS.PRICE_CACHE) || {};

  if (user && user.dataVersion === APP_CONFIG.DATA_VERSION) {
    return {
      user,
      portfolio: LocalStorageService.load(STORAGE_KEYS.PORTFOLIO) || [],
      transactions: LocalStorageService.load(STORAGE_KEYS.TRANSACTIONS) || [],
      priceCache
    };
  }
  return { ...fresh, priceCache };
}

function portfolioReducer(state, action) {
  switch (action.type) {
    case 'LOAD_DATA':
      return { ...state, ...action.payload };

    // Payload is already validated and priced by buyStock()
    case 'BUY_STOCK': {
      const { holding, transaction } = action.payload;
      return {
        ...state,
        user: { ...state.user, currentCash: state.user.currentCash - transaction.total },
        portfolio: [...state.portfolio, holding],
        transactions: [transaction, ...state.transactions]
      };
    }

    case 'SELL_STOCK': {
      const { holdingId, quantity, transaction } = action.payload;
      const holding = state.portfolio.find(h => h.id === holdingId);
      if (!holding) return state;

      const updatedPortfolio =
        quantity >= holding.quantity
          ? state.portfolio.filter(h => h.id !== holdingId)
          : state.portfolio.map(h =>
              h.id === holdingId
                ? {
                    ...h,
                    quantity: h.quantity - quantity,
                    totalCost: h.totalCost * ((h.quantity - quantity) / h.quantity)
                  }
                : h
            );

      return {
        ...state,
        user: { ...state.user, currentCash: state.user.currentCash + transaction.total },
        portfolio: updatedPortfolio,
        transactions: [transaction, ...state.transactions]
      };
    }

    case 'UPDATE_PRICE_CACHE':
      return { ...state, priceCache: { ...state.priceCache, ...action.payload } };

    case 'RESET_PORTFOLIO':
      return createInitialState();

    default:
      return state;
  }
}

export function PortfolioProvider({ children }) {
  const [state, dispatch] = useReducer(portfolioReducer, undefined, loadSavedState);

  useEffect(() => {
    LocalStorageService.save(STORAGE_KEYS.USER, state.user);
    LocalStorageService.save(STORAGE_KEYS.PORTFOLIO, state.portfolio);
    LocalStorageService.save(STORAGE_KEYS.TRANSACTIONS, state.transactions);
    LocalStorageService.save(STORAGE_KEYS.PRICE_CACHE, state.priceCache);
  }, [state]);

  /** Buy at the ask price, plus commission. midPriceUsd is the market price. */
  const buyStock = (symbol, companyName, quantity, midPriceUsd) => {
    const validation = validateBuyTransaction(symbol, quantity, midPriceUsd, state.user.currentCash);
    if (!validation.isValid) return { success: false, error: validation.errors[0] };

    const q = quoteBuy(midPriceUsd, quantity);
    const now = Date.now();
    const holding = {
      id: uuidv4(),
      symbol,
      companyName,
      quantity,
      purchasePrice: q.pricePerShareUsd,
      purchaseMidPrice: midPriceUsd,
      purchaseRate: q.rate,
      purchaseDate: now,
      totalCost: q.totalIls
    };
    const transaction = {
      id: uuidv4(),
      type: 'BUY',
      symbol,
      companyName,
      quantity,
      price: q.pricePerShareUsd,
      midPrice: midPriceUsd,
      rate: q.rate,
      subtotal: q.subtotalIls,
      commission: q.commissionIls,
      spreadCost: q.spreadCostIls,
      total: q.totalIls,
      date: now
    };

    dispatch({ type: 'BUY_STOCK', payload: { holding, transaction } });
    return { success: true, transaction };
  };

  /** Sell at the bid price, minus commission. */
  const sellStock = (holdingId, quantity, midPriceUsd) => {
    const holding = state.portfolio.find(h => h.id === holdingId);
    if (!holding) return { success: false, error: 'המניה לא נמצאה בתיק' };

    const validation = validateSellTransaction(quantity, holding.quantity, midPriceUsd);
    if (!validation.isValid) return { success: false, error: validation.errors[0] };

    const q = quoteSell(midPriceUsd, quantity);
    const costOfSold = holding.totalCost * (quantity / holding.quantity);
    const transaction = {
      id: uuidv4(),
      type: 'SELL',
      symbol: holding.symbol,
      companyName: holding.companyName,
      quantity,
      price: q.pricePerShareUsd,
      midPrice: midPriceUsd,
      rate: q.rate,
      subtotal: q.subtotalIls,
      commission: q.commissionIls,
      spreadCost: q.spreadCostIls,
      total: q.totalIls,
      profitLoss: q.totalIls - costOfSold,
      date: Date.now()
    };

    dispatch({ type: 'SELL_STOCK', payload: { holdingId, quantity, transaction } });
    return { success: true, transaction };
  };

  const updatePriceCache = (prices) => {
    dispatch({ type: 'UPDATE_PRICE_CACHE', payload: prices });
  };

  const resetPortfolio = () => {
    if (window.confirm('להתחיל משחק חדש? כל המניות וההיסטוריה יימחקו ותקבלו שוב 100,000 ₪.')) {
      dispatch({ type: 'RESET_PORTFOLIO' });
      LocalStorageService.clear();
    }
  };

  const portfolioValue = calculatePortfolioValue(state.portfolio, state.priceCache);
  const totalValue = calculateTotalValue(state.portfolio, state.priceCache, state.user.currentCash);
  const totalStats = calculateTotalProfitLoss(state.portfolio, state.priceCache);

  const getHoldingWithCurrentData = (holding) => {
    const currentPrice = currentMidPrice(holding, state.priceCache);
    return {
      ...holding,
      currentPrice,
      ...calculateProfitLoss(holding, currentPrice),
      changePercent: state.priceCache[holding.symbol]?.changePercent,
      isStale: state.priceCache[holding.symbol]?.isStale || false
    };
  };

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

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio() {
  const context = useContext(PortfolioContext);
  if (!context) {
    throw new Error('usePortfolio must be used within a PortfolioProvider');
  }
  return context;
}
