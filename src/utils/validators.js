import { ERROR_MESSAGES } from './constants';
import { quoteBuy, maxAffordableQuantity } from '../services/trading/pricing';

export const isValidStockSymbol = (symbol) => {
  if (!symbol || typeof symbol !== 'string') return false;
  return /^[A-Z][A-Z.]{0,5}$/.test(symbol.toUpperCase());
};

export const isValidQuantity = (quantity) => {
  return Number.isInteger(quantity) && quantity > 0;
};

export const isValidPrice = (price) => {
  const num = parseFloat(price);
  return !isNaN(num) && num > 0;
};

export const hasSufficientFunds = (cost, availableCash) => cost <= availableCash;

export const hasSufficientShares = (quantity, availableShares) => quantity <= availableShares;

// Max shares the kid can buy, fees included
export const calculateMaxQuantity = (midPriceUsd, availableCash) =>
  maxAffordableQuantity(midPriceUsd, availableCash);

export const validateBuyTransaction = (symbol, quantity, midPriceUsd, availableCash) => {
  const errors = [];

  if (!isValidStockSymbol(symbol)) errors.push(ERROR_MESSAGES.INVALID_SYMBOL);
  if (!isValidQuantity(quantity)) errors.push(ERROR_MESSAGES.INVALID_QUANTITY);
  if (!isValidPrice(midPriceUsd)) errors.push(ERROR_MESSAGES.INVALID_PRICE);

  if (errors.length === 0 && !hasSufficientFunds(quoteBuy(midPriceUsd, quantity).totalIls, availableCash)) {
    errors.push(ERROR_MESSAGES.INSUFFICIENT_FUNDS);
  }

  return { isValid: errors.length === 0, errors };
};

export const validateSellTransaction = (quantity, availableShares, midPriceUsd) => {
  const errors = [];
  if (!isValidQuantity(quantity)) errors.push(ERROR_MESSAGES.INVALID_QUANTITY);
  if (!isValidPrice(midPriceUsd)) errors.push(ERROR_MESSAGES.INVALID_PRICE);
  if (isValidQuantity(quantity) && !hasSufficientShares(quantity, availableShares)) {
    errors.push(ERROR_MESSAGES.INSUFFICIENT_SHARES);
  }
  return { isValid: errors.length === 0, errors };
};
