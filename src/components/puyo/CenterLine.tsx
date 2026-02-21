'use client';

import { motion, useSpring } from 'framer-motion';
import { useEffect } from 'react';

interface CenterLineProps {
  centerLineY: number;  // 0〜100 (%)
  isDeficit: boolean;
}

export const CenterLine = ({ centerLineY, isDeficit }: CenterLineProps) => {
  const y = useSpring(centerLineY, { stiffness: 120, damping: 20 });

  useEffect(() => {
    y.set(centerLineY);
  }, [centerLineY, y]);

  return (
    <motion.div
      className="absolute left-0 right-0 flex items-center z-10 pointer-events-none"
      style={{ top: `${centerLineY}%` }}
      animate={{ top: `${centerLineY}%` }}
      transition={{ type: 'spring', stiffness: 120, damping: 20 }}
    >
      {/* ラベル（左） */}
      <span
        className={`text-xs font-bold px-2 py-0.5 rounded mr-1 whitespace-nowrap ${
          isDeficit ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'
        }`}
      >
        {isDeficit ? '赤字' : '黒字'}
      </span>

      {/* ライン */}
      <div
        className={`flex-1 h-0.5 ${
          isDeficit ? 'bg-red-400' : 'bg-green-500'
        }`}
        style={{
          boxShadow: isDeficit
            ? '0 0 4px rgba(239,68,68,0.6)'
            : '0 0 4px rgba(34,197,94,0.6)',
        }}
      />

      {/* ラベル（右） */}
      <span
        className={`text-xs font-bold px-2 py-0.5 rounded ml-1 whitespace-nowrap ${
          isDeficit ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'
        }`}
      >
        CENTER
      </span>
    </motion.div>
  );
};
