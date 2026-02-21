'use client';

import { useEffect, useRef } from 'react';
import { useGameStore } from '@/stores/gameStore';

export const AgeTimeline = () => {
  const { setup, currentAge, years } = useGameStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scrollRef.current) return;
    const activeEl = scrollRef.current.querySelector(`[data-age="${currentAge}"]`);
    if (activeEl) {
      activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [currentAge]);

  if (!setup) return null;

  const ages = Array.from(
    { length: setup.endAge - setup.startAge + 1 },
    (_, i) => setup.startAge + i
  );

  return (
    <div className="bg-white border-b border-gray-200 px-4 py-2">
      <div
        ref={scrollRef}
        className="flex gap-1 overflow-x-auto scrollbar-thin pb-1"
        style={{ scrollbarWidth: 'thin' }}
      >
        {ages.map((age) => {
          const yearState = years[age];
          const isVisited = !!yearState;
          const isCurrent = age === currentAge;
          const isMarked = yearState?.isMarked ?? false;

          return (
            <div
              key={age}
              data-age={age}
              className={`
                relative flex-shrink-0 flex flex-col items-center px-2 py-1 rounded text-xs
                transition-all
                ${isCurrent
                  ? 'bg-indigo-600 text-white font-bold shadow-md scale-110'
                  : isVisited
                    ? 'bg-indigo-100 text-indigo-700 font-medium'
                    : 'bg-gray-100 text-gray-400'
                }
              `}
            >
              {isMarked && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full border border-white text-[8px] flex items-center justify-center">
                  ★
                </span>
              )}
              <span>{age}歳</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
