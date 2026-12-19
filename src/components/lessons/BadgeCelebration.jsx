import { useEffect } from 'react';
import { useLearning } from '../../contexts/LearningContext';
import Num from '../common/Num';

function BadgeCelebration() {
  const { celebration, clearCelebration } = useLearning();

  useEffect(() => {
    if (!celebration) return;
    const t = setTimeout(clearCelebration, 4500);
    return () => clearTimeout(t);
  }, [celebration, clearCelebration]);

  if (!celebration) return null;

  return (
    <div className="fixed top-20 inset-x-0 flex justify-center z-50 pointer-events-none">
      <div className="bg-yellow-300 text-yellow-950 rounded-full shadow-xl px-6 py-3 flex items-center gap-3 animate-pop pointer-events-auto" role="status">
        <span className="text-3xl">{celebration.emoji}</span>
        <div>
          <p className="font-extrabold">תג חדש: {celebration.title}!</p>
          <p className="text-sm">
            {celebration.desc}
            {celebration.xp > 0 && <> · <Num>+{celebration.xp} XP</Num></>}
          </p>
        </div>
      </div>
    </div>
  );
}

export default BadgeCelebration;
