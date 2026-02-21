export interface PuyoItem {
  id: string;
  label: string;
  amount: number;    // 万円/年
  color: string;     // Tailwind カラークラス
}

export interface IncomePuyo extends PuyoItem {
  type: 'income';
}

export interface ExpensePuyo extends PuyoItem {
  type: 'expense';
  category: string;
}

export interface BalanceLayout {
  centerLineY: number;         // 0〜100 (%) センターラインのY位置
  totalIncome: number;         // 万円/年
  totalExpense: number;        // 万円/年
  balance: number;             // 収支差分
  isDeficit: boolean;
  incomePuyos: IncomePuyo[];
  expensePuyos: ExpensePuyo[];
}

export interface PuyoBreakdown {
  items: { label: string; amount: number }[];
  total: number;
}
