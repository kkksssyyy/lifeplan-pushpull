'use client';

import { useGameStore } from '@/stores/gameStore';
import { Button } from '@/components/ui/button';

export const MarkButton = () => {
  const { markCurrentAge, currentAge, years } = useGameStore();
  const isMarked = years[currentAge]?.isMarked ?? false;

  return (
    <Button
      type="button"
      variant={isMarked ? 'default' : 'outline'}
      size="sm"
      onClick={markCurrentAge}
      className={`text-xs ${isMarked ? 'bg-yellow-400 hover:bg-yellow-500 text-gray-900 border-yellow-400' : ''}`}
    >
      {isMarked ? '★ マーク済み' : '☆ マークする'}
    </Button>
  );
};
