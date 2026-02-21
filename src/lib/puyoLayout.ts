import { LIFE_EVENTS, calcDefaultAnnualExpense } from '@/data/lifeEvents';
import type { BalanceLayout, IncomePuyo, ExpensePuyo } from '@/types/puyo';
import type { YearState } from '@/types/game';

const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));

/**
 * 金額をぷよのサイズ（px）に変換する
 * 基準: 120万円 → 80px
 */
export const calcPuyoSize = (amount: number): number => {
  const baseAmount = 120;
  const baseSize = 80;
  const minSize = 40;
  const maxSize = 160;
  return clamp(Math.round((Math.abs(amount) / baseAmount) * baseSize), minSize, maxSize);
};

/**
 * センターラインのY位置を計算する（0〜100 %）
 * 黒字 → 上方向（センターライン↑ = 収入ぷよが押し勝つ）
 * 赤字 → 下方向
 */
export const calcCenterLineY = (totalIncome: number, totalExpense: number): number => {
  if (totalIncome <= 0) return 80;
  const ratio = (totalIncome - totalExpense) / totalIncome;
  return 50 - clamp(ratio, -1, 1) * 30;
};

/**
 * 収支バランスレイアウトを計算する
 */
export const calcBalanceLayout = (
  yearState: YearState
): BalanceLayout => {
  const totalIncome = yearState.annualIncome;
  let totalExpense = calcDefaultAnnualExpense();

  const expensePuyos: ExpensePuyo[] = [];

  // 基本生活費ぷよ
  const basicExpense = calcDefaultAnnualExpense();
  expensePuyos.push({
    id: 'basic_living',
    type: 'expense',
    label: '基本生活費',
    amount: basicExpense,
    color: 'bg-orange-400',
    category: 'living',
  });

  // ライフイベント支出ぷよ
  for (const eventId of yearState.selectedEvents) {
    const event = LIFE_EVENTS.find((e) => e.id === eventId);
    if (!event) continue;

    if (event.annualCost > 0) {
      totalExpense += event.annualCost;
      // 支出イベント
      expensePuyos.push({
        id: event.id,
        type: 'expense',
        label: event.label,
        amount: event.annualCost,
        color: getCategoryColor(event.category),
        category: event.category,
      });
    }
    // annualCost < 0 は収入増（後述）
  }

  // 収入ぷよ
  const incomePuyos: IncomePuyo[] = [
    {
      id: 'salary',
      type: 'income',
      label: '給与収入',
      amount: totalIncome,
      color: 'bg-blue-400',
    },
  ];

  // 副業など収入増イベント
  let totalSideIncome = 0;
  for (const eventId of yearState.selectedEvents) {
    const event = LIFE_EVENTS.find((e) => e.id === eventId);
    if (event && event.annualCost < 0) {
      const sideIncome = Math.abs(event.annualCost);
      totalSideIncome += sideIncome;
      incomePuyos.push({
        id: event.id,
        type: 'income',
        label: event.label,
        amount: sideIncome,
        color: 'bg-green-400',
      });
    }
  }

  const effectiveTotalIncome = totalIncome + totalSideIncome;
  const balance = effectiveTotalIncome - totalExpense;
  const isDeficit = balance < 0;
  const centerLineY = calcCenterLineY(effectiveTotalIncome, totalExpense);

  return {
    centerLineY,
    totalIncome: effectiveTotalIncome,
    totalExpense,
    balance,
    isDeficit,
    incomePuyos,
    expensePuyos,
  };
};

const getCategoryColor = (category: string): string => {
  switch (category) {
    case 'housing': return 'bg-purple-400';
    case 'car': return 'bg-yellow-500';
    case 'family': return 'bg-pink-400';
    case 'education': return 'bg-indigo-400';
    case 'transport': return 'bg-teal-400';
    case 'insurance': return 'bg-gray-400';
    case 'living': return 'bg-orange-400';
    default: return 'bg-slate-400';
  }
};
