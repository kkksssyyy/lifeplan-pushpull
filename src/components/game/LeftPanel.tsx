'use client';

import Image from 'next/image';
import { useGameStore } from '@/stores/gameStore';
import { useCurrentYearLayout } from '@/hooks/useGameState';
import { LifeEventPanel } from '@/components/events/LifeEventPanel';
import { WorkHardButton } from './WorkHardButton';
import { MarkButton } from '@/components/common/MarkButton';
import { Button } from '@/components/ui/button';
import { getStageConfig } from '@/data/stageImages';

export const LeftPanel = () => {
  const { setup, currentAge, years, advanceYear, status } = useGameStore();
  const yearLayout = useCurrentYearLayout();

  if (!setup) return null;

  const currentYear = years[currentAge];
  const isOverworked = currentYear?.isOverworked ?? false;
  const stageConfig = getStageConfig(currentAge);
  const canAdvance = status === 'playing' && currentAge <= setup.endAge;

  const handleAdvance = () => {
    advanceYear();
    // ゲームオーバーチェックは store 側で自動的に status を変更する
    // useEffect で status 変化を監視してリダイレクト
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* ステージ・キャラクターエリア */}
      <div
        className="flex items-center justify-between px-4 py-3 rounded-t-lg"
        style={{ backgroundColor: stageConfig.bgColor }}
      >
        <div className="text-center">
          <p className="text-xs text-gray-600 font-medium">{stageConfig.label}</p>
          <p className="text-2xl font-bold text-gray-800">{currentAge}歳</p>
          {yearLayout && (
            <p className="text-xs text-gray-500">
              年収 {currentYear?.annualIncome.toLocaleString()}万円
            </p>
          )}
        </div>

        {/* キャラクター */}
        <div className="relative">
          <Image
            src={isOverworked
              ? '/images/character/tired.svg'
              : '/images/character/normal.svg'
            }
            alt={isOverworked ? 'やつれたキャラクター' : '元気なキャラクター'}
            width={70}
            height={88}
            priority
          />
        </div>
      </div>

      {/* ライフイベント一覧 */}
      <div className="flex-1 overflow-hidden flex flex-col px-3 py-2">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          ライフイベント
        </p>
        <LifeEventPanel />
      </div>

      {/* アクションボタン群 */}
      <div className="px-3 py-3 border-t bg-white space-y-2">
        <WorkHardButton />
        <div className="flex gap-2">
          <MarkButton />
          <Button
            type="button"
            onClick={handleAdvance}
            disabled={!canAdvance}
            className="flex-1 font-bold"
          >
            次の年へ →
          </Button>
        </div>
      </div>
    </div>
  );
};
