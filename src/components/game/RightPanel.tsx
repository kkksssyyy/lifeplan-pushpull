'use client';

import { useCurrentYearLayout } from '@/hooks/useGameState';
import { PuyoArea } from '@/components/puyo/PuyoArea';
import { useGameStore } from '@/stores/gameStore';

export const RightPanel = () => {
  const yearLayout = useCurrentYearLayout();
  const { setup, currentAge, years, consecutiveDeficitCount } = useGameStore();

  if (!yearLayout || !setup) {
    return (
      <div className="flex items-center justify-center h-full text-gray-400">
        データを読み込み中...
      </div>
    );
  }

  const { layout, cumulativeDebt } = yearLayout;

  return (
    <div className="flex flex-col h-full">
      {/* 累積負債インジケーター */}
      {cumulativeDebt > 0 && (
        <div className="px-4 py-2 bg-red-50 border-b border-red-100 flex items-center justify-between text-sm">
          <span className="text-red-600 font-medium">累積負債</span>
          <span className="text-red-700 font-bold">{cumulativeDebt.toLocaleString()}万円</span>
          {consecutiveDeficitCount > 0 && (
            <span className="text-red-500 text-xs">
              連続赤字 {consecutiveDeficitCount}年目
            </span>
          )}
        </div>
      )}

      {/* ぷよエリア */}
      <div className="flex-1 overflow-hidden">
        <PuyoArea layout={layout} />
      </div>
    </div>
  );
};
