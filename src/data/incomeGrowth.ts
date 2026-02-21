// 自然昇給率（年齢帯別・年率）
export const NATURAL_GROWTH_RATE: Record<string, number> = {
  '15-24': 0.03,   // 3% 若手成長期
  '25-34': 0.025,  // 2.5% 中堅成長期
  '35-44': 0.015,  // 1.5% ベテラン安定期
  '45-54': 0.005,  // 0.5% 頭打ち期
  '55-64': 0.0,    // 0% 横ばい
  '65+': -0.01,    // -1% 退職後減少
};

// 仕事頑張る1回あたりの年収増加率
export const WORK_HARD_GROWTH_RATE: Record<string, number> = {
  '15-24': 0.02,   // 2%
  '25-34': 0.015,  // 1.5%
  '35-44': 0.01,   // 1%
  '45-54': 0.008,  // 0.8%
  '55-64': 0.005,  // 0.5%
  '65+': 0.003,    // 0.3%
};

// 年齢帯キーを取得
export const getAgeKey = (age: number): string => {
  if (age < 25) return '15-24';
  if (age < 35) return '25-34';
  if (age < 45) return '35-44';
  if (age < 55) return '45-54';
  if (age < 65) return '55-64';
  return '65+';
};

// 仕事頑張るの年間上限回数
export const WORK_HARD_MAX_PER_YEAR = 5;

// 仕事頑張るの年収増加上限（現在年収の何倍まで）
export const WORK_HARD_INCOME_CAP_MULTIPLIER = 2.0;

// 連打防止クールダウン（ミリ秒）
export const WORK_HARD_COOLDOWN_MS = 300;
