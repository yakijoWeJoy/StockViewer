export function calculateProfitLoss(holding, currentPrice) {
  const currentValue = holding.quantity * currentPrice;
  const costBasis = holding.totalCost;
  const profitLoss = currentValue - costBasis;
  const profitLossPercent = (profitLoss / costBasis) * 100;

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
    const currentPrice = priceCache[holding.symbol]?.price || holding.purchasePrice;
    const currentValue = holding.quantity * currentPrice;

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
