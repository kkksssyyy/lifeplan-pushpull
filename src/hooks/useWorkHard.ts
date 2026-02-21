'use client';

import { useRef, useCallback } from 'react';
import { useGameStore } from '@/stores/gameStore';
import { WORK_HARD_COOLDOWN_MS, WORK_HARD_MAX_PER_YEAR } from '@/data/incomeGrowth';

/**
 * 仕事頑張るボタンの連打防止・クールダウン管理フック
 */
export const useWorkHard = () => {
  const lastClickRef = useRef<number>(0);
  const { workHard, currentAge, years } = useGameStore();

  const currentYear = years[currentAge];
  const workHardCount = currentYear?.workHardCount ?? 0;
  const isOverworked = currentYear?.isOverworked ?? false;
  const remainingCount = WORK_HARD_MAX_PER_YEAR - workHardCount;
  const canWorkHard = workHardCount < WORK_HARD_MAX_PER_YEAR;

  const handleWorkHard = useCallback(() => {
    const now = Date.now();
    if (now - lastClickRef.current < WORK_HARD_COOLDOWN_MS) return;
    lastClickRef.current = now;
    workHard();
  }, [workHard]);

  return {
    handleWorkHard,
    workHardCount,
    remainingCount,
    isOverworked,
    canWorkHard,
    maxCount: WORK_HARD_MAX_PER_YEAR,
  };
};
