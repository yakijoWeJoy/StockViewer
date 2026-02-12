export const isValidStockSymbol = (symbol) => {
  if (!symbol || typeof symbol !== 'string') return false;
  return /^[A-Z]{1,5}$/.test(symbol.toUpperCase());
};

export const isValidQuantity = (quantity) => {
  const num = parseInt(quantity);
  return Number.isInteger(num) && num > 0;
};

export const isValidPrice = (price) => {
  const num = parseFloat(price);
  return !isNaN(num) && num > 0;
};

export const hasSufficientFunds = (cost, availableCash) => {
  return cost <= availableCash;
};

export const hasSufficientShares = (quantity, availableShares) => {
  return quantity <= availableShares;
};

export const calculateMaxQuantity = (price, availableCash) => {
  return Math.floor(availableCash / price);
};

export const validateBuyTransaction = (symbol, quantity, price, availableCash) => {
  const errors = [];

  if (!isValidStockSymbol(symbol)) {
    errors.push('Invalid stock symbol');
  }

  if (!isValidQuantity(quantity)) {
    errors.push('Quantity must be a positive integer');
  }

  if (!isValidPrice(price)) {
    errors.push('Invalid price');
  }

  const totalCost = quantity * price;
  if (!hasSufficientFunds(totalCost, availableCash)) {
    errors.push('Insufficient funds');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};
