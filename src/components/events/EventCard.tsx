'use client';

import { Badge } from '@/components/ui/badge';
import type { LifeEventDef } from '@/types/events';

interface EventCardProps {
  event: LifeEventDef;
  isSelected: boolean;
  isDisabled: boolean;
  disabledReason?: string;
  onToggle: (eventId: string) => void;
}

export const EventCard = ({
  event,
  isSelected,
  isDisabled,
  disabledReason,
  onToggle,
}: EventCardProps) => {
  const isIncome = event.annualCost < 0;
  const amount = Math.abs(event.annualCost);

  return (
    <button
      type="button"
      disabled={isDisabled}
      onClick={() => !isDisabled && onToggle(event.id)}
      title={disabledReason}
      className={`
        w-full text-left rounded-lg border-2 p-3 transition-all text-sm
        ${isDisabled ? 'opacity-40 cursor-not-allowed border-gray-200 bg-gray-50' : 'cursor-pointer'}
        ${isSelected && !isDisabled
          ? 'border-indigo-500 bg-indigo-50'
          : !isDisabled
            ? 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
            : ''
        }
      `}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1 flex-wrap">
            {event.isRequired && (
              <Badge variant="destructive" className="text-xs px-1 py-0">
                必須
              </Badge>
            )}
            <span className={`font-medium truncate ${isSelected ? 'text-indigo-700' : 'text-gray-800'}`}>
              {event.label}
            </span>
          </div>
          {event.description && (
            <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{event.description}</p>
          )}
        </div>
        <div className="flex-shrink-0 text-right">
          <span className={`font-bold text-xs ${isIncome ? 'text-green-600' : 'text-orange-600'}`}>
            {isIncome ? '+' : '-'}{amount}万
          </span>
          <span className="text-gray-400 text-xs">/年</span>
        </div>
      </div>
    </button>
  );
};
