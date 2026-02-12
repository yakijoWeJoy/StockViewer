import { useState } from 'react';
import { usePortfolio } from '../../contexts/PortfolioContext';
import { Wallet, RefreshCw } from 'lucide-react';
import { stockApiService } from '../../services/api/stockApi';
import { Link } from 'react-router-dom';

function Portfolio() {
  const { portfolio, priceCache, updatePriceCache, holdingsWithData } = usePortfolio();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefreshPrices = async () => {
    if (portfolio.length === 0) return;

    setRefreshing(true);

    try {
      const symbols = portfolio.map(h => h.symbol);
      const prices = await stockApiService.getBatchPrices(symbols);

      // Update price cache
      updatePriceCache(prices);

      alert('Prices refreshed successfully!');
    } catch (error) {
      console.error('Failed to refresh prices:', error);
      alert('Failed to refresh prices. Using cached data.');
    } finally {
      setRefreshing(false);
    }
  };

  if (portfolio.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Portfolio</h1>
          <p className="text-gray-600 mt-1">Manage your stock holdings.</p>
        </div>

        <div className="card text-center py-12">
          <Wallet className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Your portfolio is empty</h3>
          <p className="text-gray-600 mb-6">Start building your portfolio by buying some stocks!</p>
          <Link to="/search" className="btn-primary inline-block">
            Search Stocks
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Portfolio</h1>
          <p className="text-gray-600 mt-1">
            {portfolio.length} holding{portfolio.length !== 1 ? 's' : ''}
          </p>
        </div>

        <button
          onClick={handleRefreshPrices}
          disabled={refreshing}
          className="btn-primary flex items-center gap-2"
        >
          <RefreshCw className={refreshing ? 'animate-spin' : ''} size={20} />
          {refreshing ? 'Refreshing...' : 'Refresh Prices'}
        </button>
      </div>

      {/* Warning for stale data */}
      {holdingsWithData.some(h => h.isStale) && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <p className="text-orange-800 text-sm">
            ⚠️ Some prices are using cached data. Click "Refresh Prices" to get the latest prices.
            Note: Refreshing all prices may take some time due to API rate limits.
          </p>
        </div>
      )}

      {/* Portfolio Table */}
      <div className="card overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Symbol</th>
              <th className="text-left py-3 px-4 font-semibold text-gray-900">Company</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-900">Shares</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-900">Avg Cost</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-900">Current Price</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-900">Total Value</th>
              <th className="text-right py-3 px-4 font-semibold text-gray-900">P&L</th>
            </tr>
          </thead>
          <tbody>
            {holdingsWithData.map((holding) => (
              <tr key={holding.id} className="border-b hover:bg-gray-50">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900">{holding.symbol}</span>
                    {holding.isStale && (
                      <span className="text-xs text-orange-600" title="Using cached price">
                        ⏱️
                      </span>
                    )}
                  </div>
                </td>
                <td className="py-3 px-4 text-gray-600">{holding.companyName}</td>
                <td className="py-3 px-4 text-right text-gray-900">{holding.quantity}</td>
                <td className="py-3 px-4 text-right text-gray-900">
                  ${holding.purchasePrice.toFixed(2)}
                </td>
                <td className="py-3 px-4 text-right">
                  <div>
                    <div className="font-semibold text-gray-900">
                      ${holding.currentPrice.toFixed(2)}
                    </div>
                    {priceCache[holding.symbol]?.changePercent !== undefined && (
                      <div className={`text-xs ${
                        priceCache[holding.symbol].changePercent >= 0 ? 'text-profit' : 'text-loss'
                      }`}>
                        {priceCache[holding.symbol].changePercent >= 0 ? '+' : ''}
                        {priceCache[holding.symbol].changePercent.toFixed(2)}%
                      </div>
                    )}
                  </div>
                </td>
                <td className="py-3 px-4 text-right text-gray-900">
                  ${holding.currentValue.toFixed(2)}
                </td>
                <td className={`py-3 px-4 text-right font-semibold ${
                  holding.profitLoss >= 0 ? 'text-profit' : 'text-loss'
                }`}>
                  {holding.profitLoss >= 0 ? '+' : ''}${Math.abs(holding.profitLoss).toFixed(2)}
                  <br />
                  <span className="text-sm">
                    ({holding.profitLoss >= 0 ? '+' : ''}{holding.profitLossPercent.toFixed(2)}%)
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Info */}
      <div className="text-sm text-gray-500 space-y-1">
        <p>💡 Prices are cached for 5 minutes to minimize API calls.</p>
        <p>⏱️ Icons indicate using cached price data.</p>
        <p>
          Note: Due to Alpha Vantage API free tier limits (5 calls/minute),
          refreshing multiple holdings may take several minutes.
        </p>
      </div>
    </div>
  );
}

export default Portfolio;
