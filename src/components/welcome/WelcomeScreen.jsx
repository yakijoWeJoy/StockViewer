import { useNavigate } from 'react-router-dom';
import { APP_CONFIG, TRADING_COSTS, USD_ILS_RATE } from '../../utils/constants';
import { formatILS } from '../../utils/formatters';

const steps = [
  { emoji: '🛒', title: 'בוחרים מניה', text: 'חברות שאתם מכירים: אפל, נייקי, רובלוקס, וגם חברות ישראליות.' },
  { emoji: '🏷️', title: 'בודקים את החשבון', text: 'לפני כל קנייה רואים בדיוק כמה זה עולה, כולל עמלה ופער מחירים.' },
  { emoji: '📈', title: 'עוקבים', text: 'המחירים אמיתיים. אם החברה עולה, גם התיק שלכם עולה. ואם יורדת...' },
  { emoji: '🎓', title: 'לומדים ועולים דרגה', text: 'מדי פעם קופץ "רגע של ידע" קצר. תשובה נכונה = XP.' }
];

function WelcomeScreen() {
  const navigate = useNavigate();

  return (
    <div className="max-w-3xl mx-auto space-y-8 py-4">
      <div className="text-center">
        <p className="text-7xl mb-3">🚀</p>
        <h1 className="text-4xl font-extrabold text-gray-900 mb-3">שוברים את השוק</h1>
        <p className="text-xl text-gray-600">משחק שבו אתם המשקיעים. כסף וירטואלי, מניות אמיתיות.</p>
      </div>

      <div className="card text-center bg-gradient-to-l from-green-400 to-emerald-500 text-white">
        <p className="text-lg">אתם מתחילים עם</p>
        <p className="text-6xl font-extrabold my-2">{formatILS(APP_CONFIG.STARTING_BALANCE)}</p>
        <p>המטרה: להגדיל אותם. האם תצליחו לשבור את השוק? 💪</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {steps.map((s, i) => (
          <div key={s.title} className="card flex gap-4">
            <span className="text-4xl">{s.emoji}</span>
            <div>
              <p className="font-extrabold text-gray-900">{i + 1}. {s.title}</p>
              <p className="text-sm text-gray-600">{s.text}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card bg-yellow-50 border-2 border-yellow-200">
        <h2 className="text-xl font-extrabold mb-2">🧾 חוקי המשחק</h2>
        <ul className="space-y-1 text-gray-700 list-disc ps-5">
          <li>מחיר הקנייה תמיד קצת גבוה ממחיר המכירה (פער של {(TRADING_COSTS.SPREAD * 100).toFixed(1)}%).</li>
          <li>על כל עסקה יש עמלה: {(TRADING_COSTS.COMMISSION_RATE * 100).toFixed(1)}% מהסכום, ולפחות {TRADING_COSTS.MIN_COMMISSION_ILS} ₪.</li>
          <li>המניות בדולרים, התיק בשקלים. במשחק: 1$ = {USD_ILS_RATE} ₪.</li>
          <li>אפשר להתחיל מחדש בכל רגע מהמסך הראשי.</li>
        </ul>
      </div>

      <div className="text-center">
        <button onClick={() => navigate('/search')} className="btn-primary text-lg px-10 py-3">
          יאללה, מתחילים! 🛒
        </button>
        <p className="text-sm text-gray-500 mt-4">הכסף במשחק לא אמיתי. זו לא המלצה להשקעה.</p>
      </div>
    </div>
  );
}

export default WelcomeScreen;
