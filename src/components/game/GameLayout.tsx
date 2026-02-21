'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/stores/gameStore';
import { AgeTimeline } from './AgeTimeline';
import { LeftPanel } from './LeftPanel';
import { RightPanel } from './RightPanel';

export const GameLayout = () => {
  const router = useRouter();
  const { status, setup } = useGameStore();

  // ゲームオーバー時に遷移
  useEffect(() => {
    if (status === 'gameover') {
      router.push('/gameover');
    } else if (status === 'completed') {
      router.push('/complete');
    }
  }, [status, router]);

  // セットアップ未完了なら戻す
  useEffect(() => {
    if (status === 'setup' || !setup) {
      router.push('/');
    }
  }, [status, setup, router]);

  if (!setup || status === 'setup') return null;

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-100">
      {/* タイムライン（上部固定） */}
      <AgeTimeline />

      {/* メインコンテンツ（左右2カラム） */}
      <div className="flex-1 flex overflow-hidden gap-0">
        {/* 左パネル */}
        <div className="w-72 flex-shrink-0 bg-white border-r border-gray-200 flex flex-col overflow-hidden md:w-80">
          <LeftPanel />
        </div>

        {/* 右パネル（ぷよエリア） */}
        <div className="flex-1 flex flex-col overflow-hidden bg-white">
          <RightPanel />
        </div>
      </div>
    </div>
  );
};
