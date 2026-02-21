'use client';

import { useGameStore } from '@/stores/gameStore';
import { calcBalanceLayout } from '@/lib/puyoLayout';
import { calcCumulativeDebt } from '@/lib/calculations';
import { useMemo } from 'react';

/**
 * 現在の年の計算済みレイアウトと状態を返す便利フック
 */
export const useCurrentYearLayout = () => {
  const { setup, currentAge, years } = useGameStore();

  return useMemo(() => {
    if (!setup) return null;
    const currentYear = years[currentAge];
    if (!currentYear) return null;

    const layout = calcBalanceLayout(currentYear);
    const cumulativeDebt = calcCumulativeDebt(years, currentAge, setup.area);

    return { layout, cumulativeDebt, yearState: currentYear };
  }, [setup, currentAge, years]);
};

/**
 * 進行可能かどうかを返す
 */
export const useCanAdvance = () => {
  const { setup, currentAge, status } = useGameStore();
  if (!setup || status !== 'playing') return false;
  return currentAge <= setup.endAge;
};
