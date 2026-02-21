export type Area = 'rural' | 'urban';

export type GameStatus = 'setup' | 'playing' | 'gameover' | 'completed';

export type GameoverReason = 'consecutive_deficit' | 'debt_limit';

export interface SetupParams {
  startAge: number;       // 15〜60
  endAge: number;         // 60〜100
  area: Area;             // 地方 | 都心
  annualIncome: number;   // 万円/年
}

export interface YearState {
  age: number;
  annualIncome: number;       // 万円/年（仕事頑張るで増加）
  selectedEvents: string[];   // LifeEventDef.id[]
  workHardCount: number;      // 当年の仕事頑張った回数（最大5回）
  isOverworked: boolean;      // 上限超過フラグ
  isMarked: boolean;          // 巻き戻しマーク
}

export interface GameState {
  setup: SetupParams | null;
  currentAge: number;
  years: Record<number, YearState>;  // age → YearState
  status: GameStatus;
  consecutiveDeficitCount: number;
  gameoverReason: GameoverReason | null;
}

// 計算値（ストアには持たない・都度導出）
export interface YearCalculated {
  totalExpense: number;       // 万円/年
  balance: number;            // 収支差分（annualIncome - totalExpense）
  cumulativeDebt: number;     // 累積負債（万円）
  isDeficit: boolean;
}
