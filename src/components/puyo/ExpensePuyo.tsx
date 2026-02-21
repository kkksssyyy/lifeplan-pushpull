'use client';

import { motion } from 'framer-motion';
import { PuyoDetail } from './PuyoDetail';
import { calcPuyoSize } from '@/lib/puyoLayout';
import type { ExpensePuyo as ExpensePuyoType } from '@/types/puyo';

interface ExpensePuyoProps {
  puyo: ExpensePuyoType;
  isDeficit: boolean;
}

export const ExpensePuyo = ({ puyo, isDeficit }: ExpensePuyoProps) => {
  const size = calcPuyoSize(puyo.amount);

  return (
    <PuyoDetail puyo={puyo}>
      <motion.div
        initial={{ scale: 0, opacity: 0, y: -10 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 180, damping: 16 }}
        className={`
          rounded-full flex items-center justify-center cursor-pointer
          shadow-md hover:brightness-110 transition-all select-none
          ${isDeficit ? 'ring-2 ring-red-400' : ''}
          ${puyo.color}
        `}
        style={{ width: size, height: size }}
        title={`${puyo.label}: ${puyo.amount}万円/年`}
      >
        <span className="text-white font-bold text-xs text-center leading-tight px-1 pointer-events-none">
          {puyo.amount >= 100 ? `${Math.round(puyo.amount / 10) * 10}` : puyo.amount}
        </span>
      </motion.div>
    </PuyoDetail>
  );
};
