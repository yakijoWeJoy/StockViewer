import { usePortfolio } from '../../contexts/PortfolioContext';
import { TrendingUp, Wallet, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Link } from 'react-router-dom';

function Dashboard() {
  const { user, portfolio, priceCache } = usePortfolio();

  const calculatePortfolioValue = () => {
    return portfolio.reduce((total, holding) => {
      const currentPrice = priceCache[holding.symbol]?.price || holding.purchasePrice;
      return total + (holding.quantity * currentPrice);
    }, 0);
  };

  const portfolioValue = calculatePortfolioValue();
  const totalValue = portfolioValue + user.currentCash;
  const totalProfitLoss = totalValue - user.startingBalance;
  const profitLossPercent = ((totalProfitLoss / user.startingBalance) * 100).toFixed(2);

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Welcome back! Here's your portfolio overview.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Portfolio Value */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Value</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                ${totalValue.toLocaleString()}
              </p>
            </div>
            <div className="bg-primary-100 p-3 rounded-lg">
              <TrendingUp className="text-primary-600" size={24} />
            </div>
          </div>
        </div>

        {/* Available Cash */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Available Cash</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                ${user.currentCash.toLocaleString()}
              </p>
            </div>
            <div className="bg-green-100 p-3 rounded-lg">
              <Wallet className="text-green-600" size={24} />
            </div>
          </div>
        </div>

        {/* Portfolio Value */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Invested</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                ${portfolioValue.toLocaleString()}
              </p>
            </div>
            <div className="bg-blue-100 p-3 rounded-lg">
              <TrendingUp className="text-blue-600" size={24} />
            </div>
          </div>
        </div>

        {/* Profit/Loss */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total P&L</p>
              <p className={`text-2xl font-bold mt-1 ${
                totalProfitLoss >= 0 ? 'text-profit' : 'text-loss'
              }`}>
                ${totalProfitLoss >= 0 ? '+' : ''}{totalProfitLoss.toLocaleString()}
              </p>
              <p className={`text-sm ${
                totalProfitLoss >= 0 ? 'text-profit' : 'text-loss'
              }`}>
                {totalProfitLoss >= 0 ? '+' : ''}{profitLossPercent}%
              </p>
            </div>
            <div className={`p-3 rounded-lg ${
              totalProfitLoss >= 0 ? 'bg-green-100' : 'bg-red-100'
            }`}>
              {totalProfitLoss >= 0 ? (
                <ArrowUpRight className="text-profit" size={24} />
              ) : (
                <ArrowDownRight className="text-loss" size={24} />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to="/search" className="btn-primary text-center">
            Search & Buy Stocks
          </Link>
          <Link to="/portfolio" className="btn-secondary text-center">
            View Portfolio
          </Link>
          <Link to="/transactions" className="btn-secondary text-center">
            Transaction History
          </Link>
        </div>
      </div>

      {/* Portfolio Summary */}
      {portfolio.length > 0 ? (
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Holdings</h2>
          <div className="space-y-3">
            {portfolio.slice(0, 5).map((holding) => (
              <div key={holding.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold text-gray-900">{holding.symbol}</p>
                  <p className="text-sm text-gray-600">{holding.companyName}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-gray-900">{holding.quantity} shares</p>
                  <p className="text-sm text-gray-600">
                    @${holding.purchasePrice.toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>
          {portfolio.length > 5 && (
            <Link to="/portfolio" className="block text-center text-primary-600 hover:text-primary-700 font-medium mt-4">
              View all holdings →
            </Link>
          )}
        </div>
      ) : (
        <div className="card text-center py-12">
          <TrendingUp className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No holdings yet</h3>
          <p className="text-gray-600 mb-6">Start investing by searching for stocks!</p>
          <Link to="/search" className="btn-primary inline-block">
            Search Stocks
          </Link>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
