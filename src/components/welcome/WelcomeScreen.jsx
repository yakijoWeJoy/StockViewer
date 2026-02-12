import { useNavigate } from 'react-router-dom';
import { TrendingUp, Wallet, Search, BarChart } from 'lucide-react';

function WelcomeScreen() {
  const navigate = useNavigate();

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-8">
      {/* Hero Section */}
      <div className="text-center">
        <TrendingUp className="mx-auto text-primary-500 mb-4" size={64} />
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Welcome to StockViewer!
        </h1>
        <p className="text-xl text-gray-600">
          Learn about stock market investing through fun, hands-on simulation.
        </p>
      </div>

      {/* Starting Balance */}
      <div className="card text-center bg-gradient-to-r from-primary-500 to-primary-600 text-white">
        <Wallet className="mx-auto mb-4" size={48} />
        <h2 className="text-2xl font-bold mb-2">You start with</h2>
        <p className="text-5xl font-bold mb-2">$10,000</p>
        <p className="text-primary-100">Virtual cash to invest in stocks</p>
      </div>

      {/* Features */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="card text-center">
          <Search className="mx-auto text-primary-500 mb-4" size={40} />
          <h3 className="font-bold text-lg text-gray-900 mb-2">Search Stocks</h3>
          <p className="text-gray-600 text-sm">
            Find and research stocks from real companies
          </p>
        </div>

        <div className="card text-center">
          <TrendingUp className="mx-auto text-primary-500 mb-4" size={40} />
          <h3 className="font-bold text-lg text-gray-900 mb-2">Build Portfolio</h3>
          <p className="text-gray-600 text-sm">
            Buy and sell stocks to create your investment portfolio
          </p>
        </div>

        <div className="card text-center">
          <BarChart className="mx-auto text-primary-500 mb-4" size={40} />
          <h3 className="font-bold text-lg text-gray-900 mb-2">Track Progress</h3>
          <p className="text-gray-600 text-sm">
            Monitor your profits and losses in real-time
          </p>
        </div>
      </div>

      {/* How it Works */}
      <div className="card">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">How it works</h2>
        <ol className="space-y-4">
          <li className="flex gap-4">
            <span className="flex-shrink-0 w-8 h-8 bg-primary-500 text-white rounded-full flex items-center justify-center font-bold">
              1
            </span>
            <div>
              <h4 className="font-semibold text-gray-900">Search for stocks</h4>
              <p className="text-gray-600 text-sm">
                Use the search feature to find stocks you want to invest in
              </p>
            </div>
          </li>
          <li className="flex gap-4">
            <span className="flex-shrink-0 w-8 h-8 bg-primary-500 text-white rounded-full flex items-center justify-center font-bold">
              2
            </span>
            <div>
              <h4 className="font-semibold text-gray-900">Buy stocks</h4>
              <p className="text-gray-600 text-sm">
                Choose how many shares to buy based on the current price
              </p>
            </div>
          </li>
          <li className="flex gap-4">
            <span className="flex-shrink-0 w-8 h-8 bg-primary-500 text-white rounded-full flex items-center justify-center font-bold">
              3
            </span>
            <div>
              <h4 className="font-semibold text-gray-900">Watch your portfolio grow</h4>
              <p className="text-gray-600 text-sm">
                Track your investments and see if you made a profit or loss
              </p>
            </div>
          </li>
        </ol>
      </div>

      {/* CTA */}
      <div className="text-center">
        <button
          onClick={() => navigate('/')}
          className="btn-primary text-lg px-8 py-3"
        >
          Get Started
        </button>
        <p className="text-sm text-gray-500 mt-4">
          This is a simulation with virtual money. No real money is involved.
        </p>
      </div>
    </div>
  );
}

export default WelcomeScreen;
