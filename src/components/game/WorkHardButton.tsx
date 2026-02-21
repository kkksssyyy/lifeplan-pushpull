'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useWorkHard } from '@/hooks/useWorkHard';
import { WORK_HARD_MAX_PER_YEAR } from '@/data/incomeGrowth';

export const WorkHardButton = () => {
  const { handleWorkHard, workHardCount, remainingCount, isOverworked, canWorkHard } = useWorkHard();

  return (
    <div className="flex flex-col items-center gap-2">
      <motion.button
        type="button"
        onClick={handleWorkHard}
        whileTap={{ scale: 0.92 }}
        whileHover={{ scale: canWorkHard ? 1.05 : 1 }}
        className={`
          w-full py-3 px-4 rounded-xl font-bold text-white shadow-md
          transition-colors text-sm
          ${isOverworked
            ? 'bg-gray-400 cursor-not-allowed'
            : canWorkHard
              ? 'bg-gradient-to-r from-amber-500 to-orange-500 active:from-amber-600 active:to-orange-600'
              : 'bg-gray-300 cursor-not-allowed text-gray-500'
          }
        `}
        disabled={!canWorkHard}
      >
        {isOverworked ? '😫 疲労でダウン...' : '💪 仕事頑張る！'}
      </motion.button>

      {/* 残り回数ドット */}
      <div className="flex gap-1.5 items-center">
        {Array.from({ length: WORK_HARD_MAX_PER_YEAR }).map((_, i) => (
          <motion.div
            key={i}
            initial={false}
            animate={{
              backgroundColor: i < remainingCount
                ? (isOverworked ? '#9CA3AF' : '#F59E0B')
                : '#D1D5DB',
              scale: i < remainingCount ? 1 : 0.85,
            }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="w-3 h-3 rounded-full"
          />
        ))}
        <span className="text-xs text-gray-500 ml-1">
          残り{remainingCount}回
        </span>
      </div>
    </div>
  );
};
