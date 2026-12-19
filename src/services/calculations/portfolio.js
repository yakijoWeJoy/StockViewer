import { calculateProfitLoss, currentMidPrice } from './profitLoss';

function withValues(holding, priceCache) {
  const currentPrice = currentMidPrice(holding, priceCache);
  return { ...holding, currentPrice, ...calculateProfitLoss(holding, currentPrice) };
}

// Total value of all holdings in ILS
export function calculatePortfolioValue(portfolio, priceCache) {
  return portfolio.reduce((total, holding) => total + withValues(holding, priceCache).currentValue, 0);
}

export function calculateTotalValue(portfolio, priceCache, currentCash) {
  return calculatePortfolioValue(portfolio, priceCache) + currentCash;
}

export function calculatePortfolioAllocation(portfolio, priceCache) {
  const totalValue = calculatePortfolioValue(portfolio, priceCache);

  return portfolio.map(holding => {
    const h = withValues(holding, priceCache);
    return {
      ...h,
      holdingValue: h.currentValue,
      allocation: totalValue > 0 ? (h.currentValue / totalValue) * 100 : 0
    };
  });
}

export function getTopPerformers(portfolio, priceCache, limit = 3) {
  return portfolio
    .map(h => withValues(h, priceCache))
    .sort((a, b) => b.profitLossPercent - a.profitLossPercent)
    .slice(0, limit);
}

export function getWorstPerformers(portfolio, priceCache, limit = 3) {
  return portfolio
    .map(h => withValues(h, priceCache))
    .sort((a, b) => a.profitLossPercent - b.profitLossPercent)
    .slice(0, limit);
}
