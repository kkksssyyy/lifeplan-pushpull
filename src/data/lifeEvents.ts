import type { LifeEventDef } from '@/types/events';

// デフォルト支出（地方・都心共通ベース）
export const DEFAULT_EXPENSES = {
  food: 60,        // 食費 万円/年
  utilities: 24,   // 光熱費 万円/年
  communication: 12, // 通信費 万円/年
  clothing: 24,    // 衣類・雑費 万円/年
} as const;

// 住居費（エリア別）
export const HOUSING_COSTS = {
  rural: {
    rent: 48,         // 万円/年（月4万）
    mortgage: 84,     // 住宅ローン 万円/年（月7万）
  },
  urban: {
    rent: 144,        // 万円/年（月12万）
    mortgage: 156,    // 住宅ローン 万円/年（月13万）
  },
} as const;

export const LIFE_EVENTS: LifeEventDef[] = [
  // ===== 住居 =====
  {
    id: 'rent_rural',
    label: '家賃（地方）',
    category: 'housing',
    availableAges: [],
    areas: ['rural'],
    annualCost: HOUSING_COSTS.rural.rent,
    isDefault: true,
    excludes: ['rent_urban', 'buy_house_rural', 'buy_house_urban'],
    description: '月4万円の家賃',
  },
  {
    id: 'rent_urban',
    label: '家賃（都心）',
    category: 'housing',
    availableAges: [],
    areas: ['urban'],
    annualCost: HOUSING_COSTS.urban.rent,
    isDefault: true,
    excludes: ['rent_rural', 'buy_house_rural', 'buy_house_urban'],
    description: '月12万円の家賃',
  },
  {
    id: 'buy_house_rural',
    label: '住宅購入（地方）',
    category: 'housing',
    availableAges: [],
    minAge: 25,
    maxAge: 55,
    areas: ['rural'],
    annualCost: HOUSING_COSTS.rural.mortgage,
    excludes: ['rent_rural', 'rent_urban', 'buy_house_urban'],
    description: '住宅ローン 月7万円（35年）',
  },
  {
    id: 'buy_house_urban',
    label: '住宅購入（都心）',
    category: 'housing',
    availableAges: [],
    minAge: 25,
    maxAge: 55,
    areas: ['urban'],
    annualCost: HOUSING_COSTS.urban.mortgage,
    excludes: ['rent_rural', 'rent_urban', 'buy_house_rural'],
    description: '住宅ローン 月13万円（35年）',
  },

  // ===== 車 =====
  {
    id: 'car_rural',
    label: '車を持つ',
    category: 'car',
    availableAges: [],
    minAge: 18,
    areas: ['rural'],
    annualCost: 60,   // 維持費+ローン 万円/年
    isRequired: true, // 地方は必須強調
    excludes: ['car_urban'],
    description: '車のローン・維持費 年60万円（地方では必需品）',
  },
  {
    id: 'car_urban',
    label: '車を持つ',
    category: 'car',
    availableAges: [],
    minAge: 18,
    areas: ['urban'],
    annualCost: 60,
    excludes: ['car_rural'],
    description: '車のローン・維持費 年60万円',
  },

  // ===== 交通費 =====
  {
    id: 'commute_urban',
    label: '交通費（都心）',
    category: 'transport',
    availableAges: [],
    areas: ['urban'],
    annualCost: 24,   // 定期代など 万円/年
    isDefault: true,
    description: '電車・バス定期など 月2万円',
  },

  // ===== 家族 =====
  {
    id: 'marriage',
    label: '結婚',
    category: 'family',
    availableAges: [],
    minAge: 20,
    maxAge: 50,
    areas: ['rural', 'urban'],
    annualCost: 60,   // 生活費増 万円/年
    requires: [],
    excludes: [],
    description: '結婚後の生活費増 年60万円',
  },
  {
    id: 'child_1',
    label: '子ども1人目',
    category: 'family',
    availableAges: [],
    minAge: 22,
    maxAge: 45,
    areas: ['rural', 'urban'],
    annualCost: 84,   // 養育費 万円/年
    requires: ['marriage'],
    excludes: [],
    description: '養育費・教育費 年84万円',
  },
  {
    id: 'child_2',
    label: '子ども2人目',
    category: 'family',
    availableAges: [],
    minAge: 23,
    maxAge: 46,
    areas: ['rural', 'urban'],
    annualCost: 84,
    requires: ['child_1'],
    excludes: [],
    description: '養育費・教育費 年84万円',
  },
  {
    id: 'child_3',
    label: '子ども3人目',
    category: 'family',
    availableAges: [],
    minAge: 24,
    maxAge: 47,
    areas: ['rural', 'urban'],
    annualCost: 84,
    requires: ['child_2'],
    excludes: [],
    description: '養育費・教育費 年84万円',
  },

  // ===== 教育 =====
  {
    id: 'private_school',
    label: '私立学校（小〜高）',
    category: 'education',
    availableAges: [],
    minAge: 28,
    maxAge: 50,
    areas: ['rural', 'urban'],
    annualCost: 60,   // 追加教育費 万円/年
    requires: ['child_1'],
    description: '私立教育費追加分 年60万円',
  },
  {
    id: 'university',
    label: '子どもの大学費用',
    category: 'education',
    availableAges: [],
    minAge: 40,
    maxAge: 65,
    areas: ['rural', 'urban'],
    annualCost: 96,   // 仕送り+学費 万円/年（4年間）
    requires: ['child_1'],
    description: '大学仕送り・学費 年96万円',
  },

  // ===== 保険 =====
  {
    id: 'life_insurance',
    label: '生命保険',
    category: 'insurance',
    availableAges: [],
    minAge: 20,
    areas: ['rural', 'urban'],
    annualCost: 24,   // 万円/年
    description: '生命保険料 年24万円',
  },

  // ===== その他 =====
  {
    id: 'parent_care',
    label: '親の介護費用',
    category: 'other',
    availableAges: [],
    minAge: 45,
    areas: ['rural', 'urban'],
    annualCost: 60,   // 万円/年
    description: '介護費用・施設費 年60万円',
  },
  {
    id: 'hobby',
    label: '趣味・旅行',
    category: 'other',
    availableAges: [],
    areas: ['rural', 'urban'],
    annualCost: 36,   // 万円/年
    description: '趣味・旅行費 年36万円',
  },
  {
    id: 'freelance_income',
    label: '副業・フリーランス収入',
    category: 'other',
    availableAges: [],
    minAge: 20,
    areas: ['rural', 'urban'],
    annualCost: -60,  // 負の値=収入増
    description: '副業収入 年60万円増',
  },
];

// デフォルト支出合計（毎年かかる基本生活費）
export const calcDefaultAnnualExpense = (): number => {
  return Object.values(DEFAULT_EXPENSES).reduce((sum, v) => sum + v, 0);
};
