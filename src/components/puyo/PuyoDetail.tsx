'use client';

import { useState } from 'react';
import type { PuyoItem } from '@/types/puyo';

interface PuyoDetailProps {
  puyo: PuyoItem;
  children: React.ReactNode;
}

export const PuyoDetail = ({ puyo, children }: PuyoDetailProps) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative" onClick={() => setOpen(!open)}>
      {children}
      {open && (
        <div
          className="absolute z-20 left-1/2 -translate-x-1/2 bottom-full mb-2 bg-white shadow-lg rounded-lg p-3 text-sm min-w-[140px] border border-gray-200"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="font-semibold text-gray-800">{puyo.label}</p>
          <p className="text-gray-600 mt-1">
            年間 <span className="font-bold text-gray-900">{puyo.amount.toLocaleString()}万円</span>
          </p>
          <p className="text-gray-400 text-xs mt-1">月額 {Math.round(puyo.amount / 12 * 10) / 10}万円</p>
        </div>
      )}
    </div>
  );
};
