'use client';

import { motion } from 'framer-motion';
import { PuyoDetail } from './PuyoDetail';
import { calcPuyoSize } from '@/lib/puyoLayout';
import type { IncomePuyo as IncomePuyoType } from '@/types/puyo';

interface IncomePuyoProps {
  puyo: IncomePuyoType;
  isDeficit: boolean;
}

export const IncomePuyo = ({ puyo, isDeficit }: IncomePuyoProps) => {
  const size = calcPuyoSize(puyo.amount);

  return (
    <PuyoDetail puyo={puyo}>
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 18 }}
        className={`
          rounded-full flex items-center justify-center cursor-pointer
          shadow-md hover:brightness-110 transition-all select-none
          ${isDeficit ? 'bg-blue-300' : 'bg-blue-500'}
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
