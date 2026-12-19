import { useState, useEffect } from 'react';
import { X, Minus, Plus, Info } from 'lucide-react';
import { useStockPrice } from '../../hooks/useStockPrice';
import { usePortfolio } from '../../contexts/PortfolioContext';
import { useLearning } from '../../contexts/LearningContext';
import { quoteBuy, quoteSell, getBidAsk, maxAffordableQuantity } from '../../services/trading/pricing';
import { validateBuyTransaction, validateSellTransaction } from '../../utils/validators';
import { formatILS, formatUSD } from '../../utils/formatters';
import { USD_ILS_RATE } from '../../utils/constants';
import { findFeatured, RISK_LEVELS } from '../../data/stocks';
import Loading from '../common/Loading';
import ErrorMessage from '../common/ErrorMessage';
import Num from '../common/Num';

function Row({ label, hint, children, strong }) {
  return (
    <div className={`flex justify-between items-baseline gap-3 ${strong ? 'text-lg font-extrabold' : 'text-sm'}`}>
      <span className={strong ? 'text-gray-900' : 'text-gray-600'}>
        {label}
        {hint && <span className="block text-xs text-gray-400 font-normal">{hint}</span>}
      </span>
      <span className="font-bold text-gray-900 text-end">{children}</span>
    </div>
  );
}

/**
 * Buy or sell one stock.
 * mode 'buy': stock = { symbol, name }
 * mode 'sell': holding = a holding from the portfolio
 */
function TradeModal({ mode = 'buy', stock, holding, onClose }) {
  const isBuy = mode === 'buy';
  const symbol = isBuy ? stock.symbol : holding.symbol;
  const companyName = isBuy ? stock.name : holding.companyName;
  const featured = findFeatured(symbol);

  const [quantity, setQuantity] = useState(isBuy ? 1 : holding.quantity);
  const [done, setDone] = useState(null);
  const [error, setError] = useState(null);

  const { data: priceData, loading, error: priceError, fetchPrice } = useStockPrice(symbol);
  const { user, buyStock, sellStock, totalValue, updatePriceCache } = usePortfolio();
  const { openLesson } = useLearning();

  useEffect(() => {
    fetchPrice()
      .then(q => q && updatePriceCache({ [symbol]: q }))
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchPrice]);

  const mid = priceData?.price || 0;
  const { bid, ask } = getBidAsk(mid);
  const maxQty = isBuy ? maxAffordableQuantity(mid, user.currentCash) : holding.quantity;
  const quote = isBuy ? quoteBuy(mid, quantity) : quoteSell(mid, quantity);
  const instantSell = isBuy ? quoteSell(mid, quantity) : null;
  const validation = isBuy
    ? validateBuyTransaction(symbol, quantity, mid, user.currentCash)
    : validateSellTransaction(quantity, holding.quantity, mid);

  const setQty = (q) => setQuantity(Math.max(0, Math.min(Number.isFinite(q) ? q : 0, Math.max(maxQty, 1))));

  const submit = () => {
    setError(null);
    const result = isBuy
      ? buyStock(symbol, companyName, quantity, mid)
      : sellStock(holding.id, quantity, mid);
    if (result.success) setDone(result.transaction);
    else setError(result.error);
  };

  const shareOfPortfolio = isBuy && totalValue > 0 ? (quote.totalIls / totalValue) * 100 : 0;
  const costOfSold = !isBuy ? holding.totalCost * (quantity / holding.quantity) : 0;
  const sellProfit = !isBuy ? quote.totalIls - costOfSold : 0;

  if (done) {
    const profit = done.type === 'SELL' ? done.profitLoss : null;
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-3xl max-w-md w-full p-6 text-center animate-pop">
          <p className="text-6xl mb-2">{done.type === 'BUY' ? '🎉' : profit >= 0 ? '🤑' : '😬'}</p>
          <h2 className="text-2xl font-extrabold text-gray-900 mb-2">
            {done.type === 'BUY' ? 'קנינו!' : 'מכרנו!'}
          </h2>
          <p className="text-gray-700">
            {done.type === 'BUY' ? 'קניתם' : 'מכרתם'} {done.quantity} מניות של {featured?.nameHe || companyName}{' '}
            {done.type === 'BUY' ? `ב־${formatILS(done.total)}` : `וקיבלתם ${formatILS(done.total)}`}
          </p>
          <p className="text-sm text-gray-500 mt-2">
            מתוך זה עמלה: {formatILS(done.commission, { precise: true })}
          </p>
          {profit !== null && (
            <p className={`mt-3 font-extrabold text-lg ${profit >= 0 ? 'text-profit' : 'text-loss'}`}>
              {profit >= 0 ? 'רווח' : 'הפסד'} נקי: <Num>{formatILS(profit, { signed: true })}</Num>
            </p>
          )}
          <button onClick={onClose} className="btn-primary w-full mt-5">מעולה!</button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true">
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto animate-pop">
        {/* Header */}
        <div className={`flex items-start justify-between p-5 border-b rounded-t-3xl ${isBuy ? 'bg-sky-50' : 'bg-orange-50'}`}>
          <div className="flex items-start gap-3">
            <span className="text-4xl">{featured?.emoji || '🏢'}</span>
            <div>
              <p className="text-xs font-bold text-gray-500">{isBuy ? 'קנייה' : 'מכירה'}</p>
              <h2 className="text-2xl font-extrabold text-gray-900">
                {featured?.nameHe || companyName} <span className="text-base text-gray-500 font-medium">{symbol}</span>
              </h2>
              {featured?.about && <p className="text-sm text-gray-600 mt-1">{featured.about}</p>}
              {featured && (
                <span className={`inline-block mt-2 text-xs font-bold px-2 py-1 rounded-full ${RISK_LEVELS[featured.risk].className}`}>
                  {RISK_LEVELS[featured.risk].emoji} {RISK_LEVELS[featured.risk].label}: {RISK_LEVELS[featured.risk].tip}
                </span>
              )}
            </div>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-800" aria-label="סגירה">
            <X size={24} />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {loading && <Loading message="בודקים מה המחיר עכשיו..." />}

          {priceError && !loading && (
            <ErrorMessage
              title="לא הצלחנו להביא מחיר"
              message="אולי אין אינטרנט, או שביקשנו יותר מדי מחירים בדקה האחרונה. נסו שוב עוד רגע."
              onRetry={() => fetchPrice().catch(() => {})}
            />
          )}

          {priceData && !loading && (
            <>
              {/* The two prices */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="font-bold text-gray-800">שני מחירים למניה אחת</p>
                  <button onClick={() => openLesson('bid-ask')} className="text-xs text-purple-700 font-bold flex items-center gap-1 hover:underline">
                    <Info size={14} /> למה?
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className={`rounded-2xl p-3 border-2 ${isBuy ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-gray-50 opacity-70'}`}>
                    <p className="text-xs text-gray-600">מחיר קנייה (Ask)</p>
                    <p className="text-xl font-extrabold"><Num>{formatUSD(ask)}</Num></p>
                    <p className="text-xs text-gray-500">≈ {formatILS(ask * USD_ILS_RATE, { precise: true })}</p>
                    {isBuy && <p className="text-xs font-bold text-red-700 mt-1">👈 זה מה שתשלמו</p>}
                  </div>
                  <div className={`rounded-2xl p-3 border-2 ${!isBuy ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-gray-50 opacity-70'}`}>
                    <p className="text-xs text-gray-600">מחיר מכירה (Bid)</p>
                    <p className="text-xl font-extrabold"><Num>{formatUSD(bid)}</Num></p>
                    <p className="text-xs text-gray-500">≈ {formatILS(bid * USD_ILS_RATE, { precise: true })}</p>
                    {!isBuy && <p className="text-xs font-bold text-green-700 mt-1">👈 זה מה שתקבלו</p>}
                  </div>
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-2">
                  <span>מחיר השוק: <Num>{formatUSD(mid)}</Num></span>
                  {priceData.changePercent !== undefined && Number.isFinite(priceData.changePercent) && (
                    <span className={priceData.changePercent >= 0 ? 'text-profit' : 'text-loss'}>
                      היום: <Num>{priceData.changePercent >= 0 ? '+' : ''}{priceData.changePercent.toFixed(2)}%</Num>
                    </span>
                  )}
                  <span>1$ = {USD_ILS_RATE} ₪</span>
                </div>
                {priceData.isStale && (
                  <p className="text-xs text-orange-600 mt-1">⏱️ זה מחיר שמור מלפני כמה דקות. המחיר האמיתי יכול להיות קצת שונה.</p>
                )}
              </div>

              {/* Quantity */}
              <div>
                <p className="font-bold text-gray-800 mb-2">כמה מניות?</p>
                <div className="flex items-center gap-2">
                  <button onClick={() => setQty(quantity - 1)} className="btn-secondary p-3" aria-label="פחות">
                    <Minus size={18} />
                  </button>
                  <input
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max={maxQty}
                    value={quantity}
                    onChange={(e) => setQty(parseInt(e.target.value, 10))}
                    className="input-field text-center text-xl font-bold w-24"
                    dir="ltr"
                  />
                  <button onClick={() => setQty(quantity + 1)} className="btn-secondary p-3" aria-label="יותר">
                    <Plus size={18} />
                  </button>
                  <div className="flex gap-1 flex-wrap">
                    {[5, 10].filter(n => n <= maxQty).map(n => (
                      <button key={n} onClick={() => setQty(n)} className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-sm font-bold">
                        {n}
                      </button>
                    ))}
                    <button onClick={() => setQty(maxQty)} className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-sm font-bold">
                      {isBuy ? `מקסימום (${maxQty})` : `הכל (${maxQty})`}
                    </button>
                  </div>
                </div>
                {isBuy && maxQty === 0 && (
                  <p className="text-sm text-red-600 mt-2">אין מספיק כסף בקופה אפילו למניה אחת 😕</p>
                )}
              </div>

              {/* Receipt */}
              <div className="bg-yellow-50 border-2 border-dashed border-yellow-300 rounded-2xl p-4 space-y-2">
                <p className="font-extrabold text-gray-800">🧾 החשבון</p>
                <Row label={`${quantity} מניות × ${isBuy ? 'מחיר קנייה' : 'מחיר מכירה'}`}>
                  {formatILS(quote.subtotalIls, { precise: true })}
                </Row>
                <Row label="עמלת ברוקר" hint="0.1% מהסכום, לפחות 5 ₪">
                  {isBuy ? '+' : '−'} {formatILS(quote.commissionIls, { precise: true })}
                </Row>
                <div className="border-t border-yellow-300 pt-2">
                  <Row label={isBuy ? 'סה״כ תשלמו' : 'סה״כ תקבלו'} strong>
                    {formatILS(quote.totalIls, { precise: true })}
                  </Row>
                </div>
                <p className="text-xs text-gray-600">
                  💡 הפער בין מחיר הקנייה למחיר המכירה עולה לכם כאן {formatILS(quote.spreadCostIls, { precise: true })}, והוא כבר בתוך המחיר.
                </p>

                {isBuy && quantity > 0 && (
                  <div className="bg-white rounded-xl p-3 text-sm">
                    <p>
                      אם תמכרו את המניות האלה <b>שנייה אחרי הקנייה</b>, תקבלו רק{' '}
                      <b>{formatILS(instantSell.totalIls, { precise: true })}</b>.
                    </p>
                    <p className="text-loss font-bold">
                      כלומר הפסד של {formatILS(quote.totalIls - instantSell.totalIls, { precise: true })}. זה המחיר של לעשות עסקה.
                    </p>
                  </div>
                )}

                {!isBuy && quantity > 0 && (
                  <div className="bg-white rounded-xl p-3 text-sm">
                    <p>שילמתם על המניות האלה: <b>{formatILS(costOfSold, { precise: true })}</b> (כולל עמלה)</p>
                    <p className={`font-bold ${sellProfit >= 0 ? 'text-profit' : 'text-loss'}`}>
                      {sellProfit >= 0 ? 'רווח' : 'הפסד'} אחרי כל העמלות: <Num>{formatILS(sellProfit, { signed: true, precise: true })}</Num>
                    </p>
                  </div>
                )}

                {isBuy && (
                  <Row label="יישאר בקופה">
                    <span className={user.currentCash - quote.totalIls >= 0 ? 'text-green-700' : 'text-red-600'}>
                      {formatILS(user.currentCash - quote.totalIls)}
                    </span>
                  </Row>
                )}
              </div>

              {isBuy && shareOfPortfolio > 30 && (
                <div className="bg-orange-50 border border-orange-200 rounded-2xl p-3 text-sm text-orange-900">
                  🥚 הקנייה הזאת היא {shareOfPortfolio.toFixed(0)}% מכל הכסף שלכם. כל הביצים בסל אחד?{' '}
                  <button onClick={() => openLesson('diversify')} className="font-bold underline">מה זה אומר</button>
                </div>
              )}

              {(error || (!validation.isValid && quantity > 0)) && (
                <ErrorMessage title="אי אפשר עדיין" message={error || validation.errors[0]} />
              )}
            </>
          )}
        </div>

        {priceData && !loading && (
          <div className="flex gap-3 p-5 border-t">
            <button onClick={onClose} className="btn-secondary flex-1">ביטול</button>
            <button
              onClick={submit}
              disabled={!validation.isValid}
              className={`flex-[2] font-bold py-3 rounded-xl text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                isBuy ? 'bg-primary-500 hover:bg-primary-600' : 'bg-orange-500 hover:bg-orange-600'
              }`}
            >
              {isBuy ? `קונים ${quantity} מניות ב־${formatILS(quote.totalIls)}` : `מוכרים ${quantity} מניות`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default TradeModal;
