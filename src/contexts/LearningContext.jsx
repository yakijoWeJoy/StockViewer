import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { LocalStorageService } from '../services/storage/localStorage';
import { LESSONS, levelFor } from '../data/lessons';
import { usePortfolio } from './PortfolioContext';

const LearningContext = createContext();
const STORAGE_KEY = 'stockviewer_learning';

// How long to wait between "money moment" invitations that are not tied to an action
const PROMPT_COOLDOWN_MS = 4 * 60 * 1000;

export const BADGES = [
  { id: 'first-buy', emoji: '🛒', title: 'קנייה ראשונה', desc: 'קניתם את המניה הראשונה', xp: 30 },
  { id: 'first-sell', emoji: '💸', title: 'מכירה ראשונה', desc: 'מכרתם מניה', xp: 30 },
  { id: 'profit-sell', emoji: '🤑', title: 'מכירה ברווח', desc: 'מכרתם מניה ויצאתם ברווח, אחרי עמלות', xp: 40 },
  { id: 'diversified', emoji: '🧺', title: 'סל מפוזר', desc: 'יש בתיק 5 מניות שונות', xp: 40 },
  { id: 'scholar', emoji: '🎓', title: 'יודעים הכל', desc: 'עניתם נכון על כל רגעי הכסף', xp: 0 }
];

// Which lesson to offer right after something happens in the game
const EVENT_LESSONS = {
  'first-buy': 'bid-ask',
  'second-buy': 'diversify',
  'third-trade': 'commission',
  'first-sell': 'short'
};

function freshState() {
  return { completed: {}, xp: 0, badges: [], lastPromptAt: 0, dismissed: {} };
}

export function LearningProvider({ children }) {
  const { transactions, portfolio } = usePortfolio();
  const location = useLocation();

  const [state, setState] = useState(() => ({ ...freshState(), ...(LocalStorageService.load(STORAGE_KEY) || {}) }));
  const [activeLessonId, setActiveLessonId] = useState(null);
  const [invite, setInvite] = useState(null); // { lessonId, reason }
  const [celebration, setCelebration] = useState(null); // a newly won badge
  const lastTxCount = useRef(null);

  useEffect(() => {
    LocalStorageService.save(STORAGE_KEY, state);
  }, [state]);

  const isDone = useCallback((id) => Boolean(state.completed[id]?.correct), [state.completed]);

  const offerLesson = useCallback((lessonId, reason) => {
    if (!lessonId || state.completed[lessonId]?.correct) return;
    setInvite({ lessonId, reason });
  }, [state.completed]);

  // Lessons tied to what the kid just did
  useEffect(() => {
    const count = transactions.length;
    if (lastTxCount.current === null) {
      lastTxCount.current = count;
      return;
    }
    if (count <= lastTxCount.current) {
      lastTxCount.current = count;
      return;
    }
    lastTxCount.current = count;

    const latest = transactions[0];
    const buys = transactions.filter(t => t.type === 'BUY').length;
    const sells = transactions.filter(t => t.type === 'SELL').length;

    if (latest.type === 'SELL' && sells === 1) offerLesson(EVENT_LESSONS['first-sell'], 'מכרתם בפעם הראשונה!');
    else if (latest.type === 'BUY' && buys === 1) offerLesson(EVENT_LESSONS['first-buy'], 'שמתם לב שהקנייה עלתה קצת יותר מהמחיר?');
    else if (latest.type === 'BUY' && buys === 2) offerLesson(EVENT_LESSONS['second-buy'], 'עוד מניה בתיק!');
    else if (count === 3) offerLesson(EVENT_LESSONS['third-trade'], 'כבר 3 עסקאות. בואו נבדוק כמה שילמתם עליהן.');
  }, [transactions, offerLesson]);

  // Every few minutes, while moving between pages, invite to the next lesson
  useEffect(() => {
    if (invite || activeLessonId) return;
    const now = Date.now();
    if (now - state.lastPromptAt < PROMPT_COOLDOWN_MS) return;
    const next = LESSONS.find(l => !state.completed[l.id]?.correct && !state.dismissed[l.id]);
    if (!next) return;
    const timer = setTimeout(() => {
      setInvite({ lessonId: next.id, reason: 'רגע של ידע' });
    }, 4000);
    return () => clearTimeout(timer);
    // only re-check on navigation
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  // Badges from game progress
  useEffect(() => {
    const earned = new Set(state.badges);
    const newly = [];
    const check = (id, cond) => { if (cond && !earned.has(id)) newly.push(id); };

    check('first-buy', transactions.some(t => t.type === 'BUY'));
    check('first-sell', transactions.some(t => t.type === 'SELL'));
    check('profit-sell', transactions.some(t => t.type === 'SELL' && t.profitLoss > 0));
    check('diversified', new Set(portfolio.map(h => h.symbol)).size >= 5);
    check('scholar', LESSONS.every(l => state.completed[l.id]?.correct));

    if (newly.length) {
      const xpGain = newly.reduce((sum, id) => sum + (BADGES.find(b => b.id === id)?.xp || 0), 0);
      setState(s => ({ ...s, badges: [...s.badges, ...newly], xp: s.xp + xpGain }));
      setCelebration(BADGES.find(b => b.id === newly[newly.length - 1]));
    }
  }, [transactions, portfolio, state.completed, state.badges]);

  const openLesson = (id) => {
    setInvite(null);
    setActiveLessonId(id);
    setState(s => ({ ...s, lastPromptAt: Date.now() }));
  };

  const closeLesson = () => setActiveLessonId(null);

  const dismissInvite = () => {
    if (invite) {
      setState(s => ({ ...s, lastPromptAt: Date.now(), dismissed: { ...s.dismissed, [invite.lessonId]: true } }));
    }
    setInvite(null);
  };

  /** Returns the XP gained (0 if already earned or wrong). */
  const completeLesson = (id, correct) => {
    const lesson = LESSONS.find(l => l.id === id);
    const alreadyCorrect = state.completed[id]?.correct;
    const gain = correct && !alreadyCorrect ? lesson?.xp || 0 : 0;
    setState(s => ({
      ...s,
      xp: s.xp + gain,
      completed: { ...s.completed, [id]: { correct: alreadyCorrect || correct, at: Date.now() } }
    }));
    return gain;
  };

  const resetLearning = () => {
    setState(freshState());
    setInvite(null);
  };

  const value = {
    ...state,
    level: levelFor(state.xp),
    isDone,
    activeLessonId,
    openLesson,
    closeLesson,
    completeLesson,
    invite,
    dismissInvite,
    offerLesson,
    celebration,
    clearCelebration: () => setCelebration(null),
    resetLearning
  };

  return <LearningContext.Provider value={value}>{children}</LearningContext.Provider>;
}

export function useLearning() {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error('useLearning must be used within a LearningProvider');
  return ctx;
}
