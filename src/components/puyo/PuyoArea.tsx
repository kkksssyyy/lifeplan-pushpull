'use client';

import { CenterLine } from './CenterLine';
import { IncomePuyo } from './IncomePuyo';
import { ExpensePuyo } from './ExpensePuyo';
import type { BalanceLayout } from '@/types/puyo';

interface PuyoAreaProps {
  layout: BalanceLayout;
}

export const PuyoArea = ({ layout }: PuyoAreaProps) => {
  const { centerLineY, incomePuyos, expensePuyos, isDeficit, balance, totalIncome, totalExpense } = layout;

  return (
    <div className="flex flex-col h-full">
      {/* 収支サマリー */}
      <div className="flex justify-between items-center px-4 py-2 bg-gray-50 border-b text-sm">
        <div className="text-blue-600 font-semibold">
          収入: <span className="text-lg font-bold">{totalIncome.toLocaleString()}</span>万円
        </div>
        <div className={`font-semibold ${isDeficit ? 'text-red-600' : 'text-green-600'}`}>
          収支: <span className="text-lg font-bold">{balance >= 0 ? '+' : ''}{balance.toLocaleString()}</span>万円
        </div>
        <div className="text-orange-600 font-semibold">
          支出: <span className="text-lg font-bold">{totalExpense.toLocaleString()}</span>万円
        </div>
      </div>

      {/* ぷよエリア */}
      <div className="relative flex-1 overflow-hidden">
        {/* センターライン */}
        <CenterLine centerLineY={centerLineY} isDeficit={isDeficit} />

        {/* 収入ぷよ（上半分） */}
        <div
          className="absolute left-0 right-0 top-0 flex flex-wrap gap-2 items-end justify-center content-end p-4"
          style={{ height: `${centerLineY}%` }}
        >
          {incomePuyos.map((puyo) => (
            <IncomePuyo key={puyo.id} puyo={puyo} isDeficit={isDeficit} />
          ))}
        </div>

        {/* 支出ぷよ（下半分） */}
        <div
          className="absolute left-0 right-0 bottom-0 flex flex-wrap gap-2 items-start justify-center content-start p-4"
          style={{ height: `${100 - centerLineY}%` }}
        >
          {expensePuyos.map((puyo) => (
            <ExpensePuyo key={puyo.id} puyo={puyo} isDeficit={isDeficit} />
          ))}
        </div>
      </div>
    </div>
  );
};
