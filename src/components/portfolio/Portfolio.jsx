import { useState } from "react";
import { Link } from "react-router-dom";
import { RefreshCw } from "lucide-react";
import { usePortfolio } from "../../contexts/PortfolioContext";
import { stockApiService } from "../../services/api/stockApi";
import { findFeatured } from "../../data/stocks";
import { formatILS, formatUSD } from "../../utils/formatters";
import TradeModal from "../stock/TradeModal";
import Num from "../common/Num";

function Portfolio() {
  const {
    portfolio,
    updatePriceCache,
    holdingsWithData,
    portfolioValue,
    totalStats,
  } = usePortfolio();
  const [refreshing, setRefreshing] = useState(false);
  const [refreshMsg, setRefreshMsg] = useState(null);
  const [selling, setSelling] = useState(null);

  const handleRefreshPrices = async () => {
    if (portfolio.length === 0) return;
    setRefreshing(true);
    setRefreshMsg(null);
    try {
      const symbols = [...new Set(portfolio.map((h) => h.symbol))];
      const prices = await stockApiService.getBatchPrices(symbols);
      updatePriceCache(prices);
      setRefreshMsg("המחירים עודכנו ✅");
    } catch {
      setRefreshMsg("לא הצלחנו לעדכן. מציגים את המחירים האחרונים שיש לנו.");
    } finally {
      setRefreshing(false);
    }
  };

  const sellModal = selling && (
    <TradeModal
      mode="sell"
      holding={selling}
      onClose={() => setSelling(null)}
    />
  );

  // The modal stays in the same spot in both layouts, so selling the last share
  // doesn't reset it before the kid sees the result.
  if (portfolio.length === 0) {
    return (
      <>
        {sellModal}
        <div className="space-y-6">
          <h1 className="text-3xl font-extrabold text-gray-900">💼 התיק שלי</h1>
          <div className="card text-center py-12">
            <p className="text-6xl mb-4">🪹</p>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              התיק עדיין ריק
            </h3>
            <p className="text-gray-600 mb-6">
              כל המשקיעים הגדולים התחילו ממניה אחת.
            </p>
            <Link to="/search" className="btn-primary inline-block">
              לבחור מניה ראשונה
            </Link>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      {sellModal}
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900">
              💼 התיק שלי
            </h1>
            <p className="text-gray-600 mt-1">
              {portfolio.length} קניות · שווי המניות:{" "}
              <b>{formatILS(portfolioValue)}</b> ·{" "}
              <span
                className={
                  totalStats.profitLoss >= 0
                    ? "text-profit font-bold"
                    : "text-loss font-bold"
                }
              >
                <Num>{formatILS(totalStats.profitLoss, { signed: true })}</Num>
              </span>
            </p>
          </div>
          <button
            onClick={handleRefreshPrices}
            disabled={refreshing}
            className="btn-primary flex items-center gap-2 disabled:opacity-60"
          >
            <RefreshCw className={refreshing ? "animate-spin" : ""} size={18} />
            {refreshing ? "מעדכנים... (זה לוקח קצת זמן)" : "לעדכן מחירים"}
          </button>
        </div>

        {refreshMsg && <p className="text-sm text-gray-700">{refreshMsg}</p>}

        <div className="bg-sky-50 rounded-2xl p-3 text-sm text-sky-900">
          💡 השווי כאן הוא כמה תקבלו אם תמכרו <b>עכשיו</b> (לפי מחיר המכירה).
          לכן מייד אחרי קנייה רואים הפסד קטן: זה המחיר של העסקה.
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {holdingsWithData.map((h) => {
            const f = findFeatured(h.symbol);
            const up = h.profitLoss >= 0;
            return (
              <div
                key={h.id}
                className={`card p-4 border-s-8 ${up ? "border-green-400" : "border-red-400"}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl">{f?.emoji || "🏢"}</span>
                    <div>
                      <p className="font-extrabold text-gray-900">
                        {f?.nameHe || h.companyName}{" "}
                        <span className="text-sm text-gray-400 font-medium">
                          {h.symbol}
                        </span>
                        {h.isStale && (
                          <span className="text-xs ms-1" title="מחיר שמור">
                            ⏱️
                          </span>
                        )}
                      </p>
                      <p className="text-sm text-gray-600">
                        {h.quantity} מניות · קניתם ב־
                        <Num>{formatUSD(h.purchasePrice)}</Num> · עכשיו{" "}
                        <Num>{formatUSD(h.currentPrice)}</Num>
                      </p>
                    </div>
                  </div>
                  <span className="text-3xl">{up ? "😄" : "😟"}</span>
                </div>

                <div className="grid grid-cols-3 gap-2 mt-4 text-center text-sm">
                  <div className="bg-gray-50 rounded-xl p-2">
                    <p className="text-gray-500 text-xs">שילמתם</p>
                    <p className="font-bold">{formatILS(h.totalCost)}</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-2">
                    <p className="text-gray-500 text-xs">שווה עכשיו</p>
                    <p className="font-bold">{formatILS(h.currentValue)}</p>
                  </div>
                  <div
                    className={`rounded-xl p-2 ${up ? "bg-green-50 text-profit" : "bg-red-50 text-loss"}`}
                  >
                    <p className="text-xs">{up ? "רווח" : "הפסד"}</p>
                    <p className="font-extrabold">
                      <Num>{formatILS(h.profitLoss, { signed: true })}</Num>
                    </p>
                    <p className="text-xs">
                      <Num>
                        {h.profitLossPercent >= 0 ? "+" : ""}
                        {h.profitLossPercent.toFixed(1)}%
                      </Num>
                    </p>
                  </div>
                </div>

                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => setSelling(h)}
                    className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-bold py-2 rounded-xl"
                  >
                    למכור
                  </button>
                  <Link
                    to="/search"
                    className="flex-1 btn-secondary text-center"
                  >
                    לקנות עוד
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-xs text-gray-500">
          ⏱️ = מחיר שמור מלפני כמה דקות. עדכון מחירים לוקח בערך 12 שניות לכל
          מניה בגלל מגבלות של שירות המחירים.
        </p>
      </div>
    </>
  );
}

export default Portfolio;
