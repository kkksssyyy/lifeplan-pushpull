import type { GameoverReason, YearState, SetupParams } from '@/types/game';
import { calcTotalExpense, calcCumulativeDebt } from './calculations';

// ゲームオーバー定数
export const GAMEOVER_DEFICIT_CONSECUTIVE = 3;  // 連続赤字3年
export const GAMEOVER_DEBT_LIMIT = 500;          // 累積負債500万円

export interface GameoverCheck {
  isGameover: boolean;
  reason: GameoverReason | null;
}

/**
 * ゲームオーバー判定
 */
export const checkGameover = (
  years: Record<number, YearState>,
  currentAge: number,
  consecutiveDeficitCount: number,
  area: SetupParams['area']
): GameoverCheck => {
  // 連続赤字チェック
  if (consecutiveDeficitCount >= GAMEOVER_DEFICIT_CONSECUTIVE) {
    return { isGameover: true, reason: 'consecutive_deficit' };
  }

  // 累積負債チェック
  const cumulativeDebt = calcCumulativeDebt(years, currentAge, area);
  if (cumulativeDebt >= GAMEOVER_DEBT_LIMIT) {
    return { isGameover: true, reason: 'debt_limit' };
  }

  return { isGameover: false, reason: null };
};

/**
 * 当年が赤字かどうかを判定する
 */
export const isYearDeficit = (
  yearState: YearState,
  area: SetupParams['area']
): boolean => {
  const totalExpense = calcTotalExpense(yearState, area);
  return yearState.annualIncome < totalExpense;
};

/**
 * ゲームオーバー理由の日本語メッセージ
 */
export const getGameoverMessage = (reason: GameoverReason): { title: string; body: string } => {
  switch (reason) {
    case 'consecutive_deficit':
      return {
        title: '3年連続の赤字...',
        body: '収支のバランスが崩れ続けました。生活費の見直しや収入アップが必要でした。',
      };
    case 'debt_limit':
      return {
        title: '累積負債が500万円を超えました',
        body: '積み重なった赤字が限界を超えてしまいました。早めの対策が重要です。',
      };
  }
};
