import type { Area } from './game';

export type EventCategory =
  | 'housing'     // 住居（家賃・住宅購入）
  | 'car'         // 車
  | 'family'      // 家族（結婚・子供）
  | 'education'   // 教育
  | 'transport'   // 交通
  | 'living'      // 生活費
  | 'insurance'   // 保険
  | 'other';      // その他

export interface LifeEventDef {
  id: string;
  label: string;
  category: EventCategory;
  availableAges: number[];      // 選択可能な年齢リスト（空=全年齢）
  minAge?: number;              // 最小年齢
  maxAge?: number;              // 最大年齢
  areas: Area[];                // 表示するエリア（空=全エリア）
  annualCost: number;           // 万円/年（負の値=収入増）
  isRequired?: boolean;         // 必須強調（地方の車など）
  isDefault?: boolean;          // デフォルト選択済み（家賃など）
  excludes?: string[];          // 排他イベントID（同時選択不可）
  requires?: string[];          // 前提イベントID（このイベントが必要）
  description?: string;         // 説明文
  startAge?: number;            // この年齢から毎年かかる
  endAge?: number;              // この年齢まで毎年かかる
  oneTime?: boolean;            // 一度きりの支出（翌年以降は消える）
}
