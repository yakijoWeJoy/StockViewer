import { useState } from 'react';
import { Search, TrendingUp, X } from 'lucide-react';
import { useStockSearch } from '../../hooks/useStockSearch';
import BuyStockModal from './BuyStockModal';
import Loading from '../common/Loading';
import ErrorMessage from '../common/ErrorMessage';

function StockSearch() {
  const { query, setQuery, results, loading, error } = useStockSearch();
  const [selectedStock, setSelectedStock] = useState(null);
  const [showBuyModal, setShowBuyModal] = useState(false);

  const handleSelectStock = (stock) => {
    setSelectedStock(stock);
    setShowBuyModal(true);
  };

  const handleCloseBuyModal = () => {
    setShowBuyModal(false);
    setSelectedStock(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Search Stocks</h1>
        <p className="text-gray-600 mt-1">Find and buy stocks for your portfolio.</p>
      </div>

      {/* Search Bar */}
      <div className="card">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Search by stock symbol or company name (e.g., AAPL, Microsoft)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-10 pr-10 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {query && query.length < 2 && (
          <p className="text-sm text-gray-500 mt-2">
            Type at least 2 characters to search
          </p>
        )}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="card">
          <Loading message="Searching for stocks..." />
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <ErrorMessage message={error} />
      )}

      {/* Search Results */}
      {!loading && !error && results.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm text-gray-600">
            Found {results.length} result{results.length !== 1 ? 's' : ''}
          </p>

          {results.map((stock) => (
            <div
              key={stock.symbol}
              className="card hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => handleSelectStock(stock)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="bg-primary-100 p-3 rounded-lg">
                    <TrendingUp className="text-primary-600" size={24} />
                  </div>

                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-lg text-gray-900">{stock.symbol}</span>
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded">
                        {stock.region}
                      </span>
                    </div>
                    <p className="text-gray-600 mt-1">{stock.name}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {stock.type} • {stock.currency}
                    </p>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectStock(stock);
                  }}
                  className="btn-primary"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && query && query.length >= 2 && results.length === 0 && (
        <div className="card text-center py-12">
          <Search className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No results found</h3>
          <p className="text-gray-600">
            No stocks found for "{query}". Try a different search term.
          </p>
        </div>
      )}

      {/* Initial State */}
      {!loading && !error && !query && (
        <div className="card text-center py-12">
          <Search className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Search for stocks</h3>
          <p className="text-gray-600 mb-4">
            Enter a stock symbol (e.g., AAPL) or company name (e.g., Apple) to get started.
          </p>
          <div className="flex flex-wrap gap-2 justify-center mt-6">
            <button
              onClick={() => setQuery('AAPL')}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors"
            >
              Apple (AAPL)
            </button>
            <button
              onClick={() => setQuery('MSFT')}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors"
            >
              Microsoft (MSFT)
            </button>
            <button
              onClick={() => setQuery('GOOGL')}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors"
            >
              Google (GOOGL)
            </button>
            <button
              onClick={() => setQuery('TSLA')}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors"
            >
              Tesla (TSLA)
            </button>
          </div>
        </div>
      )}

      {/* Buy Stock Modal */}
      {showBuyModal && selectedStock && (
        <BuyStockModal
          stock={selectedStock}
          onClose={handleCloseBuyModal}
        />
      )}
    </div>
  );
}

export default StockSearch;
