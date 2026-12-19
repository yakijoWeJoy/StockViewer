import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { useStockSearch } from '../../hooks/useStockSearch';
import { CATEGORIES, FEATURED_STOCKS, RISK_LEVELS, findFeatured } from '../../data/stocks';
import { usePortfolio } from '../../contexts/PortfolioContext';
import { formatILS } from '../../utils/formatters';
import TradeModal from './TradeModal';
import Loading from '../common/Loading';
import ErrorMessage from '../common/ErrorMessage';

function StockCard({ stock, owned, onPick }) {
  const risk = RISK_LEVELS[stock.risk];
  return (
    <button
      onClick={() => onPick(stock)}
      className="card p-4 text-start hover:shadow-xl hover:-translate-y-1 transition-all border-2 border-transparent hover:border-primary-300 flex flex-col"
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-4xl">{stock.emoji}</span>
        {owned && <span className="text-xs font-bold bg-primary-100 text-primary-700 px-2 py-1 rounded-full">בתיק שלי</span>}
      </div>
      <p className="font-extrabold text-lg text-gray-900 mt-2">
        {stock.nameHe} <span className="text-sm font-medium text-gray-400">{stock.symbol}</span>
      </p>
      <p className="text-sm text-gray-600 flex-1">{stock.about}</p>
      <div className="flex items-center justify-between mt-3">
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${risk.className}`} title={risk.tip}>
          {risk.emoji} {risk.label}
        </span>
        <span className="text-primary-600 font-bold text-sm">לפרטים וקנייה ←</span>
      </div>
    </button>
  );
}

function StockSearch() {
  const { query, setQuery, results, loading, error } = useStockSearch();
  const { portfolio, user } = usePortfolio();
  const [category, setCategory] = useState('all');
  const [selected, setSelected] = useState(null);

  const owned = new Set(portfolio.map(h => h.symbol));
  const shown = FEATURED_STOCKS.filter(s => category === 'all' || s.category === category);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">🛒 בוחרים מניות</h1>
        <p className="text-gray-600 mt-1">
          יש לכם <b className="text-green-700">{formatILS(user.currentCash)}</b> בקופה. בחרו חברה שאתם מכירים, ותראו בדיוק כמה זה יעלה.
        </p>
      </div>

      {/* How to choose */}
      <div className="grid sm:grid-cols-3 gap-3 text-sm">
        <div className="bg-sky-50 rounded-2xl p-3">
          <b>1. מכירים את החברה?</b>
          <p className="text-gray-600">קל יותר להבין חברה שאתם משתמשים במוצרים שלה.</p>
        </div>
        <div className="bg-yellow-50 rounded-2xl p-3">
          <b>2. כמה היא קופצת?</b>
          <p className="text-gray-600">
            {RISK_LEVELS[1].emoji} רגועה, {RISK_LEVELS[2].emoji} קצת קופצת, {RISK_LEVELS[3].emoji} סוערת: יכולה לעלות או לרדת חזק.
          </p>
        </div>
        <div className="bg-green-50 rounded-2xl p-3">
          <b>3. לא הכל על אחת</b>
          <p className="text-gray-600">כמה מניות מתחומים שונים = פחות סיכון.</p>
        </div>
      </div>

      {/* Categories */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {CATEGORIES.map(c => (
          <button
            key={c.id}
            onClick={() => setCategory(c.id)}
            className={`shrink-0 px-4 py-2 rounded-full font-bold text-sm transition-colors ${
              category === c.id ? 'bg-primary-500 text-white' : 'bg-white text-gray-700 hover:bg-gray-100 shadow-sm'
            }`}
          >
            {c.emoji} {c.label}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {shown.map(s => (
          <StockCard key={s.symbol} stock={s} owned={owned.has(s.symbol)} onPick={(st) => setSelected({ symbol: st.symbol, name: st.name })} />
        ))}
      </div>

      {/* Free search */}
      <div className="card">
        <p className="font-bold text-gray-800 mb-2">🔎 מחפשים חברה אחרת? (באנגלית)</p>
        <div className="relative">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="לדוגמה: LEGO, Pepsi, AMD"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full ps-10 pe-10 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          {query && (
            <button onClick={() => setQuery('')} className="absolute end-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600" aria-label="ניקוי">
              <X size={20} />
            </button>
          )}
        </div>
        {query && query.length < 2 && <p className="text-sm text-gray-500 mt-2">כתבו לפחות 2 אותיות</p>}

        {loading && <Loading message="מחפשים..." />}
        {error && !loading && <div className="mt-3"><ErrorMessage title="החיפוש לא הצליח" message="נסו שוב עוד רגע." /></div>}

        {!loading && !error && results.length > 0 && (
          <div className="mt-3 divide-y">
            {results.map(stock => {
              const f = findFeatured(stock.symbol);
              return (
                <button
                  key={stock.symbol}
                  onClick={() => setSelected(stock)}
                  className="w-full flex items-center justify-between py-3 px-2 hover:bg-gray-50 rounded-lg text-start"
                >
                  <span>
                    <span className="font-bold">{f ? `${f.emoji} ${f.nameHe}` : stock.name}</span>{' '}
                    <span className="text-gray-400 text-sm">{stock.symbol}</span>
                  </span>
                  <span className="text-primary-600 font-bold text-sm">לפרטים ←</span>
                </button>
              );
            })}
          </div>
        )}

        {!loading && !error && query.length >= 2 && results.length === 0 && (
          <p className="text-gray-600 mt-3">לא מצאנו את "{query}". נסו את השם באנגלית או את הסימול (למשל AAPL).</p>
        )}
      </div>

      {selected && <TradeModal mode="buy" stock={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

export default StockSearch;
