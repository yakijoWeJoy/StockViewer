import { holdingValueIls } from '../trading/pricing';

// Market price in USD for a holding: the cached quote, or the price at purchase time
export function currentMidPrice(holding, priceCache = {}) {
  return priceCache[holding.symbol]?.price || holding.purchaseMidPrice || holding.purchasePrice;
}

// Value is what you would get selling now (bid price), so right after buying
// you see a small loss: that is the cost of the trade.
export function calculateProfitLoss(holding, currentPrice) {
  const currentValue = holdingValueIls(holding.quantity, currentPrice);
  const costBasis = holding.totalCost;
  const profitLoss = currentValue - costBasis;
  const profitLossPercent = costBasis > 0 ? (profitLoss / costBasis) * 100 : 0;

  return {
    currentValue,
    profitLoss,
    profitLossPercent
  };
}

export function calculateTotalProfitLoss(portfolio, priceCache) {
  let totalCurrentValue = 0;
  let totalCostBasis = 0;

  portfolio.forEach(holding => {
    const { currentValue } = calculateProfitLoss(holding, currentMidPrice(holding, priceCache));
    totalCurrentValue += currentValue;
    totalCostBasis += holding.totalCost;
  });

  const profitLoss = totalCurrentValue - totalCostBasis;
  const profitLossPercent = totalCostBasis > 0 ? (profitLoss / totalCostBasis) * 100 : 0;

  return {
    totalCurrentValue,
    totalCostBasis,
    profitLoss,
    profitLossPercent
  };
}
