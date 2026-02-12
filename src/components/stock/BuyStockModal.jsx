import { useState, useEffect } from 'react';
import { X, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react';
import { useStockPrice } from '../../hooks/useStockPrice';
import { usePortfolio } from '../../contexts/PortfolioContext';
import { validateBuyTransaction, calculateMaxQuantity } from '../../utils/validators';
import Loading from '../common/Loading';

function BuyStockModal({ stock, onClose }) {
  const [quantity, setQuantity] = useState(1);
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);

  const { data: priceData, loading, error, fetchPrice } = useStockPrice(stock.symbol);
  const { user, buyStock } = usePortfolio();

  // Fetch price when modal opens
  useEffect(() => {
    fetchPrice();
  }, [fetchPrice]);

  const currentPrice = priceData?.price || 0;
  const totalCost = quantity * currentPrice;
  const maxQuantity = calculateMaxQuantity(currentPrice, user.currentCash);

  const validation = validateBuyTransaction(
    stock.symbol,
    quantity,
    currentPrice,
    user.currentCash
  );

  const handleQuantityChange = (e) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value >= 0) {
      setQuantity(value);
    }
  };

  const handleBuy = () => {
    if (!validation.isValid) {
      return;
    }

    const result = buyStock(stock.symbol, stock.name, quantity, currentPrice);

    if (result.success) {
      setPurchaseSuccess(true);
      setTimeout(() => {
        onClose();
      }, 2000);
    } else {
      alert(`Purchase failed: ${result.error}`);
    }
  };

  const handleSetMax = () => {
    setQuantity(maxQuantity);
  };

  if (purchaseSuccess) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-lg max-w-md w-full p-6 text-center">
          <CheckCircle className="mx-auto text-green-500 mb-4" size={64} />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Purchase Successful!</h2>
          <p className="text-gray-600">
            You bought {quantity} share{quantity !== 1 ? 's' : ''} of {stock.symbol}
          </p>
          <p className="text-sm text-gray-500 mt-2">
            Redirecting...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="bg-primary-100 p-2 rounded-lg">
              <TrendingUp className="text-primary-600" size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{stock.symbol}</h2>
              <p className="text-gray-600">{stock.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Loading State */}
          {loading && (
            <Loading message="Fetching current price..." />
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
                <div>
                  <p className="text-red-800 font-medium">Error fetching price</p>
                  <p className="text-red-600 text-sm mt-1">{error}</p>
                  <button
                    onClick={fetchPrice}
                    className="text-red-700 text-sm font-medium mt-2 hover:underline"
                  >
                    Try again
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Price Information */}
          {priceData && !loading && (
            <div>
              <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Current Price</span>
                  <span className="text-2xl font-bold text-gray-900">
                    ${currentPrice.toFixed(2)}
                  </span>
                </div>

                {priceData.change !== undefined && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Today's Change</span>
                    <span className={priceData.change >= 0 ? 'text-profit' : 'text-loss'}>
                      {priceData.change >= 0 ? '+' : ''}
                      ${priceData.change.toFixed(2)} ({priceData.changePercent >= 0 ? '+' : ''}
                      {priceData.changePercent.toFixed(2)}%)
                    </span>
                  </div>
                )}
              </div>

              {priceData.isStale && (
                <p className="text-sm text-orange-600 mt-2">
                  ⚠️ Using cached price data. Real-time price may differ.
                </p>
              )}
            </div>
          )}

          {/* Quantity Input */}
          {!loading && !error && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Number of Shares
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="1"
                    max={maxQuantity}
                    value={quantity}
                    onChange={handleQuantityChange}
                    className="input-field flex-1"
                  />
                  <button
                    onClick={handleSetMax}
                    className="btn-secondary whitespace-nowrap"
                  >
                    Max ({maxQuantity})
                  </button>
                </div>
                {maxQuantity === 0 && (
                  <p className="text-sm text-red-600 mt-1">
                    Insufficient funds to purchase any shares
                  </p>
                )}
              </div>

              {/* Cost Summary */}
              <div className="bg-blue-50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Price per share</span>
                  <span className="font-medium">${currentPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Quantity</span>
                  <span className="font-medium">{quantity}</span>
                </div>
                <div className="border-t border-blue-200 pt-2 mt-2">
                  <div className="flex justify-between">
                    <span className="font-semibold text-gray-900">Total Cost</span>
                    <span className="text-xl font-bold text-primary-600">
                      ${totalCost.toFixed(2)}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Available Cash</span>
                  <span className="font-medium">${user.currentCash.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Remaining After Purchase</span>
                  <span className={`font-medium ${
                    user.currentCash - totalCost >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    ${(user.currentCash - totalCost).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Validation Errors */}
              {!validation.isValid && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <ul className="list-disc list-inside text-sm text-red-700 space-y-1">
                    {validation.errors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        {!loading && !error && (
          <div className="flex gap-3 p-6 border-t">
            <button
              onClick={onClose}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              onClick={handleBuy}
              disabled={!validation.isValid}
              className="btn-primary flex-1"
            >
              Buy {quantity} Share{quantity !== 1 ? 's' : ''}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default BuyStockModal;
