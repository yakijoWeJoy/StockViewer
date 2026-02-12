export function calculatePortfolioValue(portfolio, priceCache) {
  return portfolio.reduce((total, holding) => {
    const currentPrice = priceCache[holding.symbol]?.price || holding.purchasePrice;
    return total + (holding.quantity * currentPrice);
  }, 0);
}

export function calculateTotalValue(portfolio, priceCache, currentCash) {
  const portfolioValue = calculatePortfolioValue(portfolio, priceCache);
  return portfolioValue + currentCash;
}

export function calculatePortfolioAllocation(portfolio, priceCache) {
  const totalValue = calculatePortfolioValue(portfolio, priceCache);

  return portfolio.map(holding => {
    const currentPrice = priceCache[holding.symbol]?.price || holding.purchasePrice;
    const holdingValue = holding.quantity * currentPrice;
    const allocation = (holdingValue / totalValue) * 100;

    return {
      ...holding,
      currentPrice,
      holdingValue,
      allocation
    };
  });
}

export function getTopPerformers(portfolio, priceCache, limit = 3) {
  return portfolio
    .map(holding => {
      const currentPrice = priceCache[holding.symbol]?.price || holding.purchasePrice;
      const currentValue = holding.quantity * currentPrice;
      const profitLoss = currentValue - holding.totalCost;
      const profitLossPercent = (profitLoss / holding.totalCost) * 100;

      return {
        ...holding,
        currentPrice,
        currentValue,
        profitLoss,
        profitLossPercent
      };
    })
    .sort((a, b) => b.profitLossPercent - a.profitLossPercent)
    .slice(0, limit);
}

export function getWorstPerformers(portfolio, priceCache, limit = 3) {
  return portfolio
    .map(holding => {
      const currentPrice = priceCache[holding.symbol]?.price || holding.purchasePrice;
      const currentValue = holding.quantity * currentPrice;
      const profitLoss = currentValue - holding.totalCost;
      const profitLossPercent = (profitLoss / holding.totalCost) * 100;

      return {
        ...holding,
        currentPrice,
        currentValue,
        profitLoss,
        profitLossPercent
      };
    })
    .sort((a, b) => a.profitLossPercent - b.profitLossPercent)
    .slice(0, limit);
}
