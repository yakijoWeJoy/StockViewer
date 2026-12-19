import { Link } from 'react-router-dom';
import { usePortfolio } from '../../contexts/PortfolioContext';
import { useLearning } from '../../contexts/LearningContext';
import { LESSONS } from '../../data/lessons';
import { findFeatured } from '../../data/stocks';
import { formatILS } from '../../utils/formatters';
import Num from '../common/Num';

function moodFor(pct) {
  if (pct >= 10) return { emoji: '🚀', text: 'וואו! אתם שוברים את השוק!' };
  if (pct >= 2) return { emoji: '😎', text: 'יפה מאוד, התיק ברווח' };
  if (pct > -2) return { emoji: '🙂', text: 'בערך איפה שהתחלתם' };
  if (pct > -10) return { emoji: '😬', text: 'קצת ירידה. משקיעים טובים לא נבהלים' };
  return { emoji: '🎢', text: 'רכבת הרים! זה הזמן ללמוד מה קרה' };
}

function Dashboard() {
  const { user, holdingsWithData, totalValue, portfolioValue, transactions, resetPortfolio } = usePortfolio();
  const { level, xp, isDone, openLesson } = useLearning();

  const profit = totalValue - user.startingBalance;
  const profitPct = (profit / user.startingBalance) * 100;
  const mood = moodFor(profitPct);
  const nextLesson = LESSONS.find(l => !isDone(l.id));
  const isNew = transactions.length === 0;

  return (
    <div className="space-y-6">
      {isNew && (
        <div className="card bg-gradient-to-l from-primary-500 to-purple-500 text-white">
          <p className="text-4xl mb-2">👋</p>
          <h1 className="text-2xl font-extrabold">ברוכים הבאים! קיבלתם {formatILS(user.startingBalance)} וירטואליים</h1>
          <p className="mt-2 opacity-90">
            המשימה: להשקיע אותם במניות של חברות אמיתיות ולראות אם אתם מצליחים "לשבור את השוק" ולהגדיל את הכסף.
          </p>
          <div className="flex flex-wrap gap-3 mt-4">
            <Link to="/search" className="bg-white text-primary-700 font-bold px-5 py-2 rounded-xl">יאללה, לבחור מניה 🛒</Link>
            <Link to="/welcome" className="bg-white/20 font-bold px-5 py-2 rounded-xl">איך משחקים?</Link>
          </div>
        </div>
      )}

      {/* Score */}
      <div className="card">
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-6xl">{mood.emoji}</span>
          <div className="flex-1 min-w-[12rem]">
            <p className="text-sm text-gray-500">כל מה שיש לכם (מזומן + מניות)</p>
            <p className="text-4xl font-extrabold text-gray-900">{formatILS(totalValue)}</p>
            <p className={`font-bold ${profit >= 0 ? 'text-profit' : 'text-loss'}`}>
              <Num>{formatILS(profit, { signed: true })}</Num> (<Num>{profitPct >= 0 ? '+' : ''}{profitPct.toFixed(2)}%</Num>) מאז ההתחלה
            </p>
            <p className="text-sm text-gray-600 mt-1">{mood.text}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-5">
          <div className="bg-green-50 rounded-2xl p-3">
            <p className="text-sm text-green-800">💰 מזומן בקופה</p>
            <p className="text-xl font-extrabold text-green-800">{formatILS(user.currentCash)}</p>
          </div>
          <div className="bg-sky-50 rounded-2xl p-3">
            <p className="text-sm text-sky-800">📈 מושקע במניות</p>
            <p className="text-xl font-extrabold text-sky-800">{formatILS(portfolioValue)}</p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Level */}
        <Link to="/learn" className="card hover:shadow-lg transition-shadow flex items-center gap-4">
          <span className="text-5xl">{level.emoji}</span>
          <div>
            <p className="text-sm text-gray-500">הדרגה שלי</p>
            <p className="text-xl font-extrabold text-gray-900">{level.title}</p>
            <p className="text-sm text-purple-700 font-bold"><Num>{xp} XP</Num>{level.next && ` · עוד ${level.next.minXp - xp} לדרגה הבאה`}</p>
          </div>
        </Link>

        {/* Next lesson */}
        {nextLesson ? (
          <button onClick={() => openLesson(nextLesson.id)} className="card text-start hover:shadow-lg transition-shadow flex items-center gap-4 border-2 border-purple-200">
            <span className="text-5xl">{nextLesson.emoji}</span>
            <div>
              <p className="text-sm text-purple-700 font-bold">רגע של ידע הבא · <Num>+{nextLesson.xp} XP</Num></p>
              <p className="text-xl font-extrabold text-gray-900">{nextLesson.title}</p>
              <p className="text-sm text-gray-600">{nextLesson.teaser}</p>
            </div>
          </button>
        ) : (
          <div className="card flex items-center gap-4">
            <span className="text-5xl">🎓</span>
            <p className="font-bold">סיימתם את כל רגעי הכסף. אלופים!</p>
          </div>
        )}
      </div>

      {/* Holdings */}
      {holdingsWithData.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-extrabold text-gray-900">💼 המניות שלי</h2>
            <Link to="/portfolio" className="text-primary-600 font-bold text-sm">לכל התיק ←</Link>
          </div>
          <div className="space-y-2">
            {holdingsWithData.slice(0, 5).map(h => {
              const f = findFeatured(h.symbol);
              return (
                <div key={h.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{f?.emoji || '🏢'}</span>
                    <div>
                      <p className="font-bold text-gray-900">{f?.nameHe || h.companyName}</p>
                      <p className="text-xs text-gray-500">{h.quantity} מניות</p>
                    </div>
                  </div>
                  <div className="text-end">
                    <p className="font-bold">{formatILS(h.currentValue)}</p>
                    <p className={`text-sm font-bold ${h.profitLoss >= 0 ? 'text-profit' : 'text-loss'}`}>
                      <Num>{formatILS(h.profitLoss, { signed: true })}</Num>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Link to="/search" className="btn-primary">🛒 לקנות מניות</Link>
        <Link to="/transactions" className="btn-secondary">📜 מה עשיתי</Link>
        <button onClick={resetPortfolio} className="btn-secondary text-gray-500 ms-auto">🔄 להתחיל מחדש</button>
      </div>
    </div>
  );
}

export default Dashboard;
