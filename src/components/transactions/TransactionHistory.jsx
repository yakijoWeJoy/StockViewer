import { usePortfolio } from '../../contexts/PortfolioContext';
import { History, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { format } from 'date-fns';

function TransactionHistory() {
  const { transactions } = usePortfolio();

  if (transactions.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Transaction History</h1>
          <p className="text-gray-600 mt-1">View all your buy and sell transactions.</p>
        </div>

        <div className="card text-center py-12">
          <History className="mx-auto text-gray-400 mb-4" size={48} />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No transactions yet</h3>
          <p className="text-gray-600">Your transaction history will appear here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Transaction History</h1>
        <p className="text-gray-600 mt-1">
          {transactions.length} transaction{transactions.length !== 1 ? 's' : ''} total
        </p>
      </div>

      {/* Transactions List */}
      <div className="space-y-3">
        {transactions.map((transaction) => (
          <div key={transaction.id} className="card hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg ${
                  transaction.type === 'BUY' ? 'bg-green-100' : 'bg-red-100'
                }`}>
                  {transaction.type === 'BUY' ? (
                    <ArrowDownRight className="text-green-600" size={24} />
                  ) : (
                    <ArrowUpRight className="text-red-600" size={24} />
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-gray-900">{transaction.symbol}</span>
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      transaction.type === 'BUY'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {transaction.type}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{transaction.companyName}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {format(new Date(transaction.date), 'MMM dd, yyyy • hh:mm a')}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <p className="font-semibold text-gray-900">
                  {transaction.quantity} shares @ ${transaction.price.toFixed(2)}
                </p>
                <p className="text-lg font-bold text-gray-900 mt-1">
                  ${transaction.total.toLocaleString()}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default TransactionHistory;
