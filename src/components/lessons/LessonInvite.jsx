import { useLearning } from '../../contexts/LearningContext';
import { findLesson } from '../../data/lessons';
import Num from '../common/Num';

// A small, non-blocking card that pops up at the bottom now and then
function LessonInvite() {
  const { invite, openLesson, dismissInvite, activeLessonId } = useLearning();
  if (!invite || activeLessonId) return null;
  const lesson = findLesson(invite.lessonId);
  if (!lesson) return null;

  return (
    <div className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:start-4 sm:w-96 z-40 animate-slide-up">
      <div className="bg-white rounded-3xl shadow-2xl border-2 border-purple-200 p-4">
        <div className="flex gap-3 items-start">
          <span className="text-4xl animate-wiggle">{lesson.emoji}</span>
          <div className="flex-1">
            <p className="text-xs font-bold text-purple-700">{invite.reason}</p>
            <p className="font-extrabold text-gray-900">{lesson.title}</p>
            <p className="text-sm text-gray-600">{lesson.teaser}</p>
          </div>
        </div>
        <div className="flex gap-2 mt-3">
          <button onClick={() => openLesson(lesson.id)} className="btn-primary flex-1">
            בא לי! <Num>(+{lesson.xp} XP)</Num>
          </button>
          <button onClick={dismissInvite} className="btn-secondary">אחר כך</button>
        </div>
      </div>
    </div>
  );
}

export default LessonInvite;
