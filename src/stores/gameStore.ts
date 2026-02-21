import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GameState, SetupParams, YearState } from '@/types/game';
import { LIFE_EVENTS } from '@/data/lifeEvents';
import { WORK_HARD_MAX_PER_YEAR } from '@/data/incomeGrowth';
import { applyWorkHardGrowth, applyNaturalGrowth, calcTotalExpense } from '@/lib/calculations';
import { checkGameover, isYearDeficit } from '@/lib/gameLogic';

// ゲームアクション型
interface GameActions {
  initGame: (params: SetupParams) => void;
  advanceYear: () => void;
  selectEvent: (eventId: string) => void;
  deselectEvent: (eventId: string) => void;
  workHard: () => void;
  markCurrentAge: () => void;
  rewindToMark: (age: number) => void;
  fullRestart: () => void;
}

const createInitialYearState = (
  age: number,
  annualIncome: number,
  area: SetupParams['area']
): YearState => {
  // デフォルトで選択済みにするイベント（家賃・交通費など）
  const defaultEvents = LIFE_EVENTS
    .filter((e) => e.isDefault && (e.areas.length === 0 || e.areas.includes(area)))
    .map((e) => e.id);

  return {
    age,
    annualIncome,
    selectedEvents: defaultEvents,
    workHardCount: 0,
    isOverworked: false,
    isMarked: false,
  };
};

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      // 初期状態
      setup: null,
      currentAge: 0,
      years: {},
      status: 'setup',
      consecutiveDeficitCount: 0,
      gameoverReason: null,

      // ゲーム初期化
      initGame: (params: SetupParams) => {
        const initialYear = createInitialYearState(params.startAge, params.annualIncome, params.area);
        set({
          setup: params,
          currentAge: params.startAge,
          years: { [params.startAge]: initialYear },
          status: 'playing',
          consecutiveDeficitCount: 0,
          gameoverReason: null,
        });
      },

      // 年進行
      advanceYear: () => {
        const state = get();
        if (!state.setup || state.status !== 'playing') return;

        const { currentAge, setup, years, consecutiveDeficitCount } = state;

        // ゲーム終了年チェック（endAge でのプレイは許可する）
        if (currentAge > setup.endAge) return;

        const currentYear = years[currentAge];
        if (!currentYear) return;

        // 当年が赤字かチェック
        const deficit = isYearDeficit(currentYear, setup.area);
        const newConsecutiveDeficit = deficit
          ? consecutiveDeficitCount + 1
          : 0;

        // ゲームオーバーチェック（次の年に進む前に判定）
        const allYears = { ...years };
        const gameoverCheck = checkGameover(
          allYears,
          currentAge,
          newConsecutiveDeficit,
          setup.area
        );

        if (gameoverCheck.isGameover) {
          set({
            status: 'gameover',
            consecutiveDeficitCount: newConsecutiveDeficit,
            gameoverReason: gameoverCheck.reason,
          });
          return;
        }

        // 終了年齢到達でゲームクリア
        const nextAge = currentAge + 1;
        if (nextAge > setup.endAge) {
          set({ status: 'completed' });
          return;
        }

        // 自然昇給を適用
        const nextIncome = applyNaturalGrowth(currentYear.annualIncome, nextAge);

        // 選択済みイベントを引き継ぐ（一度きりのイベントは除外）
        const nextEvents = currentYear.selectedEvents.filter((eventId) => {
          const event = LIFE_EVENTS.find((e) => e.id === eventId);
          if (!event) return false;
          if (event.oneTime) return false;
          // 年齢範囲チェック
          if (event.maxAge !== undefined && nextAge > event.maxAge) return false;
          if (event.minAge !== undefined && nextAge < event.minAge) return false;
          return true;
        });

        // 新しいエリアのデフォルトイベントを確認（なければ追加）
        const defaultEvents = LIFE_EVENTS
          .filter((e) => e.isDefault && (e.areas.length === 0 || e.areas.includes(setup.area)))
          .map((e) => e.id);
        const mergedEvents = Array.from(new Set([...nextEvents, ...defaultEvents]));

        const nextYear: YearState = {
          age: nextAge,
          annualIncome: nextIncome,
          selectedEvents: mergedEvents,
          workHardCount: 0,
          isOverworked: false,
          isMarked: false,
        };

        set({
          currentAge: nextAge,
          years: { ...years, [nextAge]: nextYear },
          consecutiveDeficitCount: newConsecutiveDeficit,
        });
      },

      // ライフイベント選択
      selectEvent: (eventId: string) => {
        const state = get();
        if (!state.setup || state.status !== 'playing') return;

        const event = LIFE_EVENTS.find((e) => e.id === eventId);
        if (!event) return;

        const currentYear = state.years[state.currentAge];
        if (!currentYear) return;

        // 前提イベントチェック
        if (event.requires && event.requires.length > 0) {
          const hasAllRequires = event.requires.every((req) =>
            currentYear.selectedEvents.includes(req)
          );
          if (!hasAllRequires) return;
        }

        // 排他イベントを除外
        let newEvents = currentYear.selectedEvents.filter((id) => {
          if (!event.excludes) return true;
          return !event.excludes.includes(id);
        });

        // 追加
        if (!newEvents.includes(eventId)) {
          newEvents = [...newEvents, eventId];
        }

        set({
          years: {
            ...state.years,
            [state.currentAge]: { ...currentYear, selectedEvents: newEvents },
          },
        });
      },

      // ライフイベント選択解除
      deselectEvent: (eventId: string) => {
        const state = get();
        if (!state.setup || state.status !== 'playing') return;

        const currentYear = state.years[state.currentAge];
        if (!currentYear) return;

        // デフォルトイベントは解除不可
        const event = LIFE_EVENTS.find((e) => e.id === eventId);
        if (event?.isDefault) return;

        const newEvents = currentYear.selectedEvents.filter((id) => id !== eventId);

        // このイベントを前提とする選択済みイベントも除外
        const dependentEvents = LIFE_EVENTS
          .filter((e) => e.requires?.includes(eventId) && newEvents.includes(e.id))
          .map((e) => e.id);
        const filteredEvents = newEvents.filter((id) => !dependentEvents.includes(id));

        set({
          years: {
            ...state.years,
            [state.currentAge]: { ...currentYear, selectedEvents: filteredEvents },
          },
        });
      },

      // 仕事頑張る
      workHard: () => {
        const state = get();
        if (!state.setup || state.status !== 'playing') return;

        const currentYear = state.years[state.currentAge];
        if (!currentYear) return;

        if (currentYear.workHardCount >= WORK_HARD_MAX_PER_YEAR) {
          // 上限超過 → isOverworked フラグ
          set({
            years: {
              ...state.years,
              [state.currentAge]: { ...currentYear, isOverworked: true },
            },
          });
          return;
        }

        const newIncome = applyWorkHardGrowth(
          currentYear.annualIncome,
          state.currentAge,
          state.setup.annualIncome
        );
        const newCount = currentYear.workHardCount + 1;
        const isOverworked = newCount >= WORK_HARD_MAX_PER_YEAR;

        set({
          years: {
            ...state.years,
            [state.currentAge]: {
              ...currentYear,
              annualIncome: newIncome,
              workHardCount: newCount,
              isOverworked,
            },
          },
        });
      },

      // 現在年齢にマークを付ける
      markCurrentAge: () => {
        const state = get();
        if (!state.setup || state.status !== 'playing') return;

        const currentYear = state.years[state.currentAge];
        if (!currentYear) return;

        set({
          years: {
            ...state.years,
            [state.currentAge]: { ...currentYear, isMarked: !currentYear.isMarked },
          },
        });
      },

      // マーク済み年齢まで巻き戻す
      rewindToMark: (age: number) => {
        const state = get();
        if (!state.setup) return;

        const targetYear = state.years[age];
        if (!targetYear || !targetYear.isMarked) return;

        // age より後のデータを削除
        const newYears: Record<number, YearState> = {};
        for (const [ageStr, yearState] of Object.entries(state.years)) {
          const a = Number(ageStr);
          if (a <= age) {
            newYears[a] = yearState;
          }
        }

        set({
          currentAge: age,
          years: newYears,
          status: 'playing',
          consecutiveDeficitCount: 0,
          gameoverReason: null,
        });
      },

      // 完全リスタート
      fullRestart: () => {
        set({
          setup: null,
          currentAge: 0,
          years: {},
          status: 'setup',
          consecutiveDeficitCount: 0,
          gameoverReason: null,
        });
      },
    }),
    {
      name: 'lifeplan-game-state',
    }
  )
);
