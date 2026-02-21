'use client';

import { useGameStore } from '@/stores/gameStore';
import { LIFE_EVENTS } from '@/data/lifeEvents';
import { EventCard } from './EventCard';

export const LifeEventPanel = () => {
  const { setup, currentAge, years, selectEvent, deselectEvent } = useGameStore();

  if (!setup) return null;

  const currentYear = years[currentAge];
  if (!currentYear) return null;

  const selectedEvents = currentYear.selectedEvents;

  // 年齢・エリアフィルタ
  const availableEvents = LIFE_EVENTS.filter((event) => {
    // エリアフィルタ
    if (event.areas.length > 0 && !event.areas.includes(setup.area)) return false;
    // 年齢フィルタ
    if (event.minAge !== undefined && currentAge < event.minAge) return false;
    if (event.maxAge !== undefined && currentAge > event.maxAge) return false;
    return true;
  });

  const handleToggle = (eventId: string) => {
    if (selectedEvents.includes(eventId)) {
      deselectEvent(eventId);
    } else {
      selectEvent(eventId);
    }
  };

  const isEventDisabled = (event: typeof LIFE_EVENTS[0]): { disabled: boolean; reason?: string } => {
    // デフォルトイベントは解除不可
    if (event.isDefault && selectedEvents.includes(event.id)) {
      return { disabled: true, reason: '解除できません（必須）' };
    }
    // 前提イベントが未選択
    if (event.requires && event.requires.length > 0) {
      const missing = event.requires.filter((req) => !selectedEvents.includes(req));
      if (missing.length > 0) {
        const missingLabels = missing
          .map((id) => LIFE_EVENTS.find((e) => e.id === id)?.label ?? id)
          .join(', ');
        return { disabled: true, reason: `先に「${missingLabels}」を選択してください` };
      }
    }
    return { disabled: false };
  };

  // カテゴリ別にグループ化
  const categoryOrder = ['housing', 'car', 'family', 'education', 'transport', 'insurance', 'other', 'living'];
  const categoryLabels: Record<string, string> = {
    housing: '住居',
    car: '車',
    family: '家族',
    education: '教育',
    transport: '交通',
    insurance: '保険',
    other: 'その他',
    living: '生活費',
  };

  const grouped = categoryOrder.reduce<Record<string, typeof LIFE_EVENTS>>((acc, cat) => {
    const events = availableEvents.filter((e) => e.category === cat);
    if (events.length > 0) acc[cat] = events;
    return acc;
  }, {});

  return (
    <div className="space-y-3 overflow-y-auto flex-1">
      {Object.entries(grouped).map(([category, events]) => (
        <div key={category}>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
            {categoryLabels[category] ?? category}
          </p>
          <div className="space-y-1.5">
            {events.map((event) => {
              const { disabled, reason } = isEventDisabled(event);
              return (
                <EventCard
                  key={event.id}
                  event={event}
                  isSelected={selectedEvents.includes(event.id)}
                  isDisabled={disabled}
                  disabledReason={reason}
                  onToggle={handleToggle}
                />
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};
