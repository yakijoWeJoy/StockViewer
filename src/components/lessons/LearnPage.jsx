import { useLearning, BADGES } from '../../contexts/LearningContext';
import { LESSONS } from '../../data/lessons';
import Num from '../common/Num';

function LearnPage() {
  const { xp, level, isDone, openLesson, badges, completed } = useLearning();
  const doneCount = LESSONS.filter(l => isDone(l.id)).length;
  const progressToNext = level.next
    ? Math.min(100, ((xp - level.minXp) / (level.next.minXp - level.minXp)) * 100)
    : 100;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">🎓 אקדמיית הכסף</h1>
        <p className="text-gray-600 mt-1">רגעי ידע קצרים. כל תשובה נכונה = נקודות XP ועלייה בדרגה.</p>
      </div>

      <div className="card bg-gradient-to-l from-purple-500 to-primary-500 text-white">
        <div className="flex items-center gap-4">
          <span className="text-6xl">{level.emoji}</span>
          <div className="flex-1">
            <p className="text-sm opacity-90">דרגה {level.index}</p>
            <p className="text-2xl font-extrabold">{level.title}</p>
            <div className="mt-2 h-3 bg-white/30 rounded-full overflow-hidden">
              <div className="h-full bg-yellow-300 rounded-full" style={{ width: `${progressToNext}%` }} />
            </div>
            <p className="text-sm mt-1">
              <Num>{xp} XP</Num>
              {level.next && ` · עוד ${level.next.minXp - xp} עד "${level.next.title}" ${level.next.emoji}`}
            </p>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-xl font-extrabold text-gray-900 mb-3">
          רגעי כסף <span className="text-gray-500 text-base font-medium">({doneCount} מתוך {LESSONS.length})</span>
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {LESSONS.map(lesson => {
            const done = isDone(lesson.id);
            const tried = completed[lesson.id] && !done;
            return (
              <button
                key={lesson.id}
                onClick={() => openLesson(lesson.id)}
                className={`card text-start hover:shadow-lg hover:-translate-y-0.5 transition-all border-2 ${done ? 'border-green-300' : 'border-transparent'}`}
              >
                <div className="flex items-start justify-between">
                  <span className="text-4xl">{lesson.emoji}</span>
                  {done ? (
                    <span className="text-xs font-bold bg-green-100 text-green-800 px-2 py-1 rounded-full">✓ עשיתי</span>
                  ) : (
                    <span className="text-xs font-bold bg-purple-100 text-purple-800 px-2 py-1 rounded-full"><Num>+{lesson.xp} XP</Num></span>
                  )}
                </div>
                <p className="font-extrabold text-gray-900 mt-2">{lesson.title}</p>
                <p className="text-sm text-gray-600">{lesson.teaser}</p>
                {tried && <p className="text-xs text-orange-600 mt-1">עוד לא עניתם נכון, נסו שוב!</p>}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h2 className="text-xl font-extrabold text-gray-900 mb-3">🏅 התגים שלי</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {BADGES.map(b => {
            const has = badges.includes(b.id);
            return (
              <div key={b.id} className={`card text-center p-4 ${has ? '' : 'opacity-40 grayscale'}`}>
                <p className="text-4xl">{b.emoji}</p>
                <p className="font-bold text-sm mt-1">{b.title}</p>
                <p className="text-xs text-gray-500">{b.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default LearnPage;
