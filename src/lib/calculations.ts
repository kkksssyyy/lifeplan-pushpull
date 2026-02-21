import { LIFE_EVENTS, calcDefaultAnnualExpense } from '@/data/lifeEvents';
import { NATURAL_GROWTH_RATE, WORK_HARD_GROWTH_RATE, getAgeKey } from '@/data/incomeGrowth';
import type { YearState, SetupParams, YearCalculated } from '@/types/game';

/**
 * 指定年の支出合計を計算する
 */
export const calcTotalExpense = (
  yearState: YearState,
  area: SetupParams['area']
): number => {
  // 基本生活費
  let total = calcDefaultAnnualExpense();

  // 選択済みライフイベントの支出を加算
  for (const eventId of yearState.selectedEvents) {
    const event = LIFE_EVENTS.find((e) => e.id === eventId);
    if (event) {
      total += event.annualCost;
    }
  }

  return total;
};

/**
 * 収支計算値を導出する（ストアには保持しない）
 */
export const calcYearCalculated = (
  yearState: YearState,
  area: SetupParams['area'],
  cumulativeDebt: number
): YearCalculated => {
  const totalExpense = calcTotalExpense(yearState, area);
  const balance = yearState.annualIncome - totalExpense;
  const isDeficit = balance < 0;
  const newCumulativeDebt = isDeficit
    ? cumulativeDebt + Math.abs(balance)
    : Math.max(0, cumulativeDebt - balance); // 黒字で負債を返済

  return {
    totalExpense,
    balance,
    cumulativeDebt: newCumulativeDebt,
    isDeficit,
  };
};

/**
 * 自然昇給後の年収を計算する
 */
export const applyNaturalGrowth = (
  currentIncome: number,
  age: number
): number => {
  const key = getAgeKey(age);
  const rate = NATURAL_GROWTH_RATE[key] ?? 0;
  return Math.round(currentIncome * (1 + rate));
};

/**
 * 仕事頑張る1回分の年収増加を計算する
 */
export const applyWorkHardGrowth = (
  currentIncome: number,
  age: number,
  initialIncome: number
): number => {
  const key = getAgeKey(age);
  const rate = WORK_HARD_GROWTH_RATE[key] ?? 0;
  const increased = Math.round(currentIncome * (1 + rate));
  // 初期年収の2倍を上限とする
  const cap = initialIncome * 2;
  return Math.min(increased, cap);
};

/**
 * 過去の年のデータから累積負債を計算する
 */
export const calcCumulativeDebt = (
  years: Record<number, YearState>,
  upToAge: number,
  area: SetupParams['area']
): number => {
  let debt = 0;
  const ages = Object.keys(years)
    .map(Number)
    .filter((age) => age <= upToAge)
    .sort((a, b) => a - b);

  for (const age of ages) {
    const year = years[age];
    const totalExpense = calcTotalExpense(year, area);
    const balance = year.annualIncome - totalExpense;
    if (balance < 0) {
      debt += Math.abs(balance);
    } else {
      debt = Math.max(0, debt - balance);
    }
  }
  return debt;
};
