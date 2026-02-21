# テスト仕様書

## テスト戦略

本プロジェクトはバックエンドなし（LocalStorage）のフロントエンド完結型アプリ。

| テストレベル | 対象 | ツール |
|-------------|------|--------|
| 単体テスト | 計算ロジック・ユーティリティ関数 | Jest / Vitest |
| 統合テスト | Zustand ストア・コンポーネント連携 | Testing Library |
| 手動テスト | UI操作・アニメーション・LocalStorage | ブラウザ |

---

## 単体テスト: 計算ロジック (`src/lib/calculations.ts`)

| No | テストケース | 入力 | 期待結果 |
|----|------------|------|---------|
| U-01 | 基本生活費の計算 | DEFAULT_EXPENSES | 食費60+光熱費24+通信12+衣類24 = 120万円 |
| U-02 | 黒字の収支計算 | 年収400万、支出280万 | balance=120, isDeficit=false |
| U-03 | 赤字の収支計算 | 年収200万、支出280万 | balance=-80, isDeficit=true |
| U-04 | 自然昇給（20代） | 年収300万、age=25 | 300 * 1.025 = 307.5 → 約308万円 |
| U-05 | 自然昇給（60代） | 年収500万、age=62 | 変化なし（rate=0%）|
| U-06 | 仕事頑張る（初回） | 年収300万、age=25 | 300 * 1.015 = 304.5 → 約305万円 |
| U-07 | 仕事頑張る上限チェック | 初期年収300万、現在600万、age=25 | cap=600万、増加なし |
| U-08 | 累積負債計算（赤字3年連続） | 各年-80万の赤字 | 240万円 |
| U-09 | 累積負債計算（黒字で回収） | 赤字-200万→黒字+100万 | 100万円 |

---

## 単体テスト: ゲームオーバー判定 (`src/lib/gameLogic.ts`)

| No | テストケース | 入力 | 期待結果 |
|----|------------|------|---------|
| G-01 | 連続赤字2年はゲームオーバーにならない | consecutiveDeficitCount=2 | isGameover=false |
| G-02 | 連続赤字3年でゲームオーバー | consecutiveDeficitCount=3 | isGameover=true, reason='consecutive_deficit' |
| G-03 | 累積負債499万はゲームオーバーにならない | cumulativeDebt=499 | isGameover=false |
| G-04 | 累積負債500万でゲームオーバー | cumulativeDebt=500 | isGameover=true, reason='debt_limit' |
| G-05 | 黒字年に連続赤字カウントがリセット | 赤字2年→黒字1年 | consecutiveDeficitCount=0 |

---

## 単体テスト: ぷよレイアウト計算 (`src/lib/puyoLayout.ts`)

| No | テストケース | 入力 | 期待結果 |
|----|------------|------|---------|
| P-01 | センターライン: 収支均衡 | income=300, expense=300 | centerLineY=50 |
| P-02 | センターライン: 大幅黒字 | income=400, expense=200 | ratio=0.5 → Y=35 |
| P-03 | センターライン: 大幅赤字 | income=200, expense=400 | ratio=-1.0 → Y=80 |
| P-04 | センターラインの上限 | income=100, expense=600 | Y≤80（clamp） |
| P-05 | センターラインの下限 | income=600, expense=0 | Y≥20（clamp） |
| P-06 | ぷよサイズ: 基準値 | amount=120 | size=80px |
| P-07 | ぷよサイズ: 最小値 | amount=12 | size=40px（最小クランプ） |
| P-08 | ぷよサイズ: 最大値 | amount=360 | size=160px（最大クランプ） |

---

## 統合テスト: Zustand ストア (`src/stores/gameStore.ts`)

| No | テストケース | 操作 | 期待結果 |
|----|------------|------|---------|
| S-01 | ゲーム初期化 | initGame({startAge:22, endAge:80, area:'urban', annualIncome:300}) | currentAge=22, status='playing', years[22]が存在 |
| S-02 | デフォルトイベント | initGame urban | years[22].selectedEvents に 'rent_urban', 'commute_urban' が含まれる |
| S-03 | デフォルトイベント | initGame rural | years[22].selectedEvents に 'rent_rural' が含まれ、commute_urbanは含まれない |
| S-04 | イベント選択 | selectEvent('marriage') | currentAgeのselectedEventsにmarraigeが追加される |
| S-05 | 排他イベント | rent_rural選択後にrent_urban選択 | rent_ruralが削除されrent_urbanが追加 |
| S-06 | 前提イベントなしでchild_1 | marriageなしでselectEvent('child_1') | 選択されない（前提条件未達） |
| S-07 | 年進行 | advanceYear() | currentAge+1、翌年のYearStateが生成 |
| S-08 | 翌年のリセット | advanceYear()後 | workHardCount=0, isOverworked=false |
| S-09 | 仕事頑張る | workHard() 1回 | annualIncome増加、workHardCount=1 |
| S-10 | 仕事頑張る上限 | workHard() 5回目 | isOverworked=true |
| S-11 | マーク機能 | markCurrentAge() | currentAgeのisMarked=true |
| S-12 | 巻き戻し | rewindToMark(25) | currentAge=25、26歳以降のデータ削除 |
| S-13 | 完全リスタート | fullRestart() | status='setup'、years={} |
| S-14 | LocalStorage永続化 | ページリロード | ゲーム状態が復元される |

---

## 統合テスト: セットアップフォーム (`src/components/setup/SetupForm.tsx`)

| No | テストケース | 入力 | 期待結果 |
|----|------------|------|---------|
| F-01 | 正常な入力 | startAge=22, endAge=80, area=urban, income=300 | `/game` へ遷移 |
| F-02 | 年齢下限エラー | startAge=14 | エラーメッセージ「15歳以上」表示 |
| F-03 | 年齢上限エラー | startAge=61 | エラーメッセージ「60歳以下」表示 |
| F-04 | 終了年齢不足 | startAge=22, endAge=26 | エラー「5歳以上大きくしてください」 |
| F-05 | 年収下限エラー | annualIncome=99 | エラーメッセージ「100万円以上」 |
| F-06 | 年収上限エラー | annualIncome=3001 | エラーメッセージ「3000万円以下」 |

---

## 手動テスト: UI操作シナリオ

### シナリオ1: 基本的なゲームプレイ（地方/黒字維持）
1. セットアップ: 地方, 22歳スタート, 80歳終了, 年収300万
2. ゲーム画面: 「車を持つ」に ★ 必須マークが表示されること
3. 「次の年へ」を数回押して、年齢が進むこと
4. 収支黒字状態でセンターラインが上寄りになること
5. 各ぷよをクリックして内訳ポップオーバーが表示されること

### シナリオ2: ゲームオーバー（連続赤字）
1. 都心, 22歳, 年収200万（低年収設定）
2. 住宅購入を選択して支出を増やす
3. 3年連続赤字でゲームオーバー画面へ遷移すること
4. 「3年連続の赤字」メッセージが表示されること

### シナリオ3: 巻き戻し機能
1. 25歳時点でマーク（★）を付ける
2. 年を進めてゲームオーバーになる
3. ゲームオーバー画面で「25歳★」ボタンが表示されること
4. クリックして25歳に巻き戻し、26歳以降のデータが消えること

### シナリオ4: 仕事頑張るボタン
1. ゲーム開始後、「仕事頑張る」を5回クリック
2. 5回目でキャラがやつれ顔に変わること
3. 残り回数ドットが5個から0個に減ること
4. 「次の年へ」後、ドットが5個に戻ること

### シナリオ5: LocalStorage永続化
1. ゲームを途中まで進める
2. ブラウザをリロード
3. `/` にアクセスすると `/game` へリダイレクトされること
4. 前回の状態が正確に復元されること

---

## テストデータ

### 最小構成（単体テスト用）
```typescript
const mockSetup: SetupParams = {
  startAge: 22,
  endAge: 80,
  area: 'urban',
  annualIncome: 300,
};

const mockYearState: YearState = {
  age: 22,
  annualIncome: 300,
  selectedEvents: ['rent_urban', 'commute_urban'],
  workHardCount: 0,
  isOverworked: false,
  isMarked: false,
};
```

### ゲームオーバー直前の状態
```typescript
const nearGameoverState = {
  consecutiveDeficitCount: 2,
  currentAge: 30,
  // years[30].annualIncome < totalExpense
};
```
