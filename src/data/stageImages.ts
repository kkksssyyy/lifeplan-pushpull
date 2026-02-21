// 年齢→ステージ画像マッピング
// 実際の画像は public/images/stages/ に配置

export interface StageConfig {
  label: string;         // 年齢帯ラベル
  imagePath: string;     // public配下のパス
  bgColor: string;       // フォールバック背景色
}

export const STAGE_CONFIGS: { minAge: number; config: StageConfig }[] = [
  {
    minAge: 0,
    config: {
      label: '10代',
      imagePath: '/images/stages/stage-15.svg',
      bgColor: '#FEF3C7',
    },
  },
  {
    minAge: 20,
    config: {
      label: '20代',
      imagePath: '/images/stages/stage-20.svg',
      bgColor: '#D1FAE5',
    },
  },
  {
    minAge: 30,
    config: {
      label: '30代',
      imagePath: '/images/stages/stage-30.svg',
      bgColor: '#DBEAFE',
    },
  },
  {
    minAge: 40,
    config: {
      label: '40代',
      imagePath: '/images/stages/stage-40.svg',
      bgColor: '#EDE9FE',
    },
  },
  {
    minAge: 50,
    config: {
      label: '50代',
      imagePath: '/images/stages/stage-50.svg',
      bgColor: '#FCE7F3',
    },
  },
  {
    minAge: 60,
    config: {
      label: '60代以降',
      imagePath: '/images/stages/stage-60.svg',
      bgColor: '#FEF9C3',
    },
  },
];

export const getStageConfig = (age: number): StageConfig => {
  const sorted = [...STAGE_CONFIGS].sort((a, b) => b.minAge - a.minAge);
  const found = sorted.find((s) => age >= s.minAge);
  return found?.config ?? STAGE_CONFIGS[0].config;
};
