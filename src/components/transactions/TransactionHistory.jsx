import { Link } from 'react-router-dom';
import { usePortfolio } from '../../contexts/PortfolioContext';
import { findFeatured } from '../../data/stocks';
import { formatILS, formatUSD, formatDate } from '../../utils/formatters';
import Num from '../common/Num';

function TransactionHistory() {
  const { transactions } = usePortfolio();

  const totalFees = transactions.reduce((sum, t) => sum + (t.commission || 0) + (t.spreadCost || 0), 0);

  if (transactions.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-extrabold text-gray-900">📜 מה עשיתי</h1>
        <div className="card text-center py-12">
          <p className="text-6xl mb-4">📭</p>
          <h3 className="text-xl font-bold text-gray-900 mb-2">עוד אין עסקאות</h3>
          <p className="text-gray-600 mb-6">כל קנייה ומכירה שתעשו תופיע כאן, עם כל העמלות.</p>
          <Link to="/search" className="btn-primary inline-block">לבחור מניה</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">📜 מה עשיתי</h1>
        <p className="text-gray-600 mt-1">{transactions.length} עסקאות</p>
      </div>

      <div className="card bg-yellow-50 border-2 border-yellow-200 flex items-center gap-4">
        <span className="text-4xl">🧾</span>
        <div>
          <p className="font-extrabold text-gray-900">עד עכשיו העסקאות עלו לכם {formatILS(totalFees, { precise: true })}</p>
          <p className="text-sm text-gray-600">זה סכום כל העמלות והפערים בין מחיר קנייה למכירה. כל עסקה עולה כסף, אז כדאי לחשוב לפני שלוחצים.</p>
        </div>
      </div>

      <div className="space-y-3">
        {transactions.map(t => {
          const f = findFeatured(t.symbol);
          const isBuy = t.type === 'BUY';
          return (
            <div key={t.id} className="card p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{f?.emoji || '🏢'}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${isBuy ? 'bg-sky-100 text-sky-800' : 'bg-orange-100 text-orange-800'}`}>
                        {isBuy ? 'קנייה' : 'מכירה'}
                      </span>
                      <span className="font-extrabold text-gray-900">{f?.nameHe || t.companyName}</span>
                      <span className="text-sm text-gray-400">{t.symbol}</span>
                    </div>
                    <p className="text-sm text-gray-500 mt-1">{formatDate(t.date, 'long')}</p>
                  </div>
                </div>
                <div className="text-end">
                  <p className="text-sm text-gray-600">
                    {t.quantity} מניות × <Num>{formatUSD(t.price)}</Num>
                  </p>
                  <p className="text-lg font-extrabold text-gray-900">
                    {isBuy ? 'שילמתם' : 'קיבלתם'} {formatILS(t.total, { precise: true })}
                  </p>
                  <p className="text-xs text-gray-500">
                    עמלה {formatILS(t.commission || 0, { precise: true })} · פער מחירים {formatILS(t.spreadCost || 0, { precise: true })}
                  </p>
                  {!isBuy && t.profitLoss !== undefined && (
                    <p className={`text-sm font-bold ${t.profitLoss >= 0 ? 'text-profit' : 'text-loss'}`}>
                      {t.profitLoss >= 0 ? 'רווח' : 'הפסד'}: <Num>{formatILS(t.profitLoss, { signed: true })}</Num>
                    </p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TransactionHistory;
