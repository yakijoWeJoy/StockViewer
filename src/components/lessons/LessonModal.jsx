import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { useLearning } from '../../contexts/LearningContext';
import { findLesson } from '../../data/lessons';
import { PLAYGROUNDS } from './Playgrounds';
import Num from '../common/Num';

function LessonModal() {
  const { activeLessonId, closeLesson, completeLesson, isDone } = useLearning();
  const lesson = activeLessonId ? findLesson(activeLessonId) : null;

  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState(null);
  const [gained, setGained] = useState(0);

  useEffect(() => {
    setStep(0);
    setPicked(null);
    setGained(0);
  }, [activeLessonId]);

  if (!lesson) return null;

  const Playground = lesson.interactive ? PLAYGROUNDS[lesson.interactive] : null;
  // steps: each card, then the playground (if any), then the quiz
  const contentSteps = lesson.cards.length + (Playground ? 1 : 0);
  const onQuiz = step >= contentSteps;
  const answered = picked !== null;
  const correct = picked === lesson.quiz.correct;

  const pick = (i) => {
    if (answered) return;
    setPicked(i);
    setGained(completeLesson(lesson.id, i === lesson.quiz.correct));
  };

  const tryAgain = () => setPicked(null);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" role="dialog" aria-modal="true">
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto animate-pop">
        <div className="flex items-center justify-between p-5 border-b bg-gradient-to-l from-purple-100 to-sky-100 rounded-t-3xl">
          <div className="flex items-center gap-3">
            <span className="text-4xl">{lesson.emoji}</span>
            <div>
              <p className="text-xs font-bold text-purple-700">רגע של ידע 💡</p>
              <h2 className="text-xl font-extrabold text-gray-900">{lesson.title}</h2>
            </div>
          </div>
          <button onClick={closeLesson} className="text-gray-500 hover:text-gray-800" aria-label="סגירה">
            <X size={24} />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* progress dots */}
          <div className="flex justify-center gap-1.5">
            {Array.from({ length: contentSteps + 1 }).map((_, i) => (
              <span key={i} className={`h-2 rounded-full transition-all ${i === step ? 'w-6 bg-purple-500' : i < step ? 'w-2 bg-purple-300' : 'w-2 bg-gray-200'}`} />
            ))}
          </div>

          {!onQuiz && step < lesson.cards.length && (
            <p className="text-lg leading-relaxed text-gray-800 min-h-[6rem]">{lesson.cards[step]}</p>
          )}

          {!onQuiz && step === lesson.cards.length && Playground && (
            <div>
              <p className="font-bold text-gray-800 mb-3">🕹️ נסו בעצמכם:</p>
              <Playground />
            </div>
          )}

          {onQuiz && (
            <div className="space-y-3">
              <p className="font-bold text-lg text-gray-900">❓ {lesson.quiz.question}</p>
              {lesson.quiz.options.map((opt, i) => {
                let cls = 'border-gray-200 hover:border-purple-400 hover:bg-purple-50';
                if (answered && i === lesson.quiz.correct && correct) cls = 'border-green-500 bg-green-50';
                else if (answered && i === picked && !correct) cls = 'border-red-400 bg-red-50';
                return (
                  <button
                    key={i}
                    onClick={() => pick(i)}
                    disabled={answered}
                    className={`w-full text-start border-2 rounded-2xl px-4 py-3 font-medium transition-colors ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}

              {answered && correct && (
                <div className="bg-green-100 text-green-900 rounded-2xl p-4 animate-pop">
                  <p className="font-extrabold text-lg">🎉 נכון!{gained > 0 && <> <Num>+{gained} XP</Num></>}</p>
                  <p className="mt-1">{lesson.quiz.explain}</p>
                </div>
              )}
              {answered && !correct && (
                <div className="bg-orange-100 text-orange-900 rounded-2xl p-4 animate-pop">
                  <p className="font-extrabold">כמעט! 🤔</p>
                  <p className="mt-1">נסו שוב, או חזרו לכרטיסים לקרוא עוד פעם.</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex gap-3 p-5 border-t">
          {step > 0 && !(onQuiz && answered && correct) && (
            <button onClick={() => { setStep(step - 1); setPicked(null); }} className="btn-secondary">
              הקודם
            </button>
          )}
          <div className="flex-1" />
          {!onQuiz && (
            <button onClick={() => setStep(step + 1)} className="btn-primary px-6">
              {step + 1 === contentSteps ? 'לשאלה! ❓' : 'הבא'}
            </button>
          )}
          {onQuiz && answered && !correct && (
            <button onClick={tryAgain} className="btn-primary px-6">לנסות שוב</button>
          )}
          {onQuiz && answered && correct && (
            <button onClick={closeLesson} className="btn-primary px-6">
              {isDone(lesson.id) ? 'יאללה, חוזרים לשחק! 🚀' : 'סגירה'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default LessonModal;
