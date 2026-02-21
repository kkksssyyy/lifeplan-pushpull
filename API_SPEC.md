# データフロー仕様書

> 本プロジェクトはバックエンドAPIを持たない。すべてのデータは **Zustand ストア + LocalStorage** で完結する。
> 本書ではストアのアクション仕様・データ構造・バリデーションルール・状態遷移を定義する。

---

## LocalStorage

| キー | 型 | 説明 |
|-----|-----|------|
| `lifeplan-game-state` | JSON (GameState) | Zustand persist middleware が自動管理 |

---

## データ構造

### SetupParams（セットアップ入力値）

```typescript
interface SetupParams {
  startAge: number;       // 15〜60
  endAge: number;         // 60〜100、startAge+5 以上
  area: 'rural' | 'urban';
  annualIncome: number;   // 100〜3000（万円）
}
```

### YearState（年ごとの状態）

```typescript
interface YearState {
  age: number;
  annualIncome: number;       // 万円/年（初期値=SetupParams.annualIncome）
  selectedEvents: string[];   // LifeEventDef.id[]
  workHardCount: number;      // 0〜5
  isOverworked: boolean;      // workHardCount >= 5
  isMarked: boolean;          // 巻き戻しマーク
}
```

### GameState（全体状態）

```typescript
interface GameState {
  setup: SetupParams | null;
  currentAge: number;
  years: Record<number, YearState>;  // age → YearState
  status: 'setup' | 'playing' | 'gameover';
  consecutiveDeficitCount: number;   // 連続赤字カウント（黒字年でリセット）
  gameoverReason: 'consecutive_deficit' | 'debt_limit' | null;
}
```

### LifeEventDef（ライフイベント定義）

```typescript
interface LifeEventDef {
  id: string;
  label: string;
  category: 'housing' | 'car' | 'family' | 'education' | 'transport' | 'insurance' | 'living' | 'other';
  areas: ('rural' | 'urban')[];  // 空=全エリア
  annualCost: number;            // 万円/年（負=収入増）
  isRequired?: boolean;          // 必須強調（地方の車など）
  isDefault?: boolean;           // デフォルト選択
  excludes?: string[];           // 排他イベントID
  requires?: string[];           // 前提イベントID
  minAge?: number;               // 選択可能最小年齢
  maxAge?: number;               // 選択可能最大年齢
}
```

---

## ストアアクション仕様

### `initGame(params: SetupParams): void`

**処理内容:**
1. `params` を `setup` にセット
2. `currentAge = params.startAge`
3. `years[startAge]` を生成（エリアに応じたデフォルトイベントを自動選択）
4. `status = 'playing'`
5. `consecutiveDeficitCount = 0`

**バリデーション（フォーム側で実施済み）:**
- `startAge`: 15〜60
- `endAge`: 60〜100、`startAge + 5` 以上
- `annualIncome`: 100〜3000万円

**デフォルト選択イベント:**
- rural: `rent_rural`
- urban: `rent_urban`, `commute_urban`

---

### `advanceYear(): void`

**処理内容:**
1. 当年の収支を計算（`calcTotalExpense`）
2. 赤字なら `consecutiveDeficitCount++`、黒字なら `= 0`
3. ゲームオーバー判定（`checkGameover`）
   - 連続赤字 ≥ 3 → `status = 'gameover'`, `reason = 'consecutive_deficit'`
   - 累積負債 ≥ 500万 → `status = 'gameover'`, `reason = 'debt_limit'`
4. ゲームオーバーでなければ翌年YearStateを生成
5. 自然昇給を適用（`applyNaturalGrowth`）
6. イベント引き継ぎ（`maxAge` 超過分を除外、デフォルトイベントは維持）
7. `workHardCount = 0`, `isOverworked = false` にリセット
8. `currentAge++`

**ガード条件:**
- `status !== 'playing'` → 何もしない
- `currentAge >= setup.endAge` → 何もしない（終了年齢到達）

---

### `selectEvent(eventId: string): void`

**処理内容:**
1. イベント定義を取得
2. 前提イベントチェック（`requires`が全て選択済みか）
3. 排他イベントを `selectedEvents` から除外
4. `eventId` を追加

**ガード条件:**
- 前提イベント未選択 → 何もしない

---

### `deselectEvent(eventId: string): void`

**処理内容:**
1. デフォルトイベント（`isDefault=true`）は解除不可
2. `eventId` を `selectedEvents` から除外
3. このイベントを `requires` とする選択済みイベントも連鎖解除

---

### `workHard(): void`

**処理内容:**
1. `workHardCount >= WORK_HARD_MAX_PER_YEAR(5)` なら `isOverworked = true` のみセット
2. 上限未満なら `applyWorkHardGrowth` で年収増加
3. `workHardCount++`
4. `workHardCount >= 5` になったら `isOverworked = true`

**年収上限:** `setup.annualIncome * 2`（初期年収の2倍）

**成長率（年齢帯別・1回あたり）:**
| 年齢帯 | 成長率 |
|--------|--------|
| 15-24 | 2.0% |
| 25-34 | 1.5% |
| 35-44 | 1.0% |
| 45-54 | 0.8% |
| 55-64 | 0.5% |
| 65+ | 0.3% |

---

### `markCurrentAge(): void`

**処理内容:**
- `years[currentAge].isMarked` をトグル（true/false）

---

### `rewindToMark(age: number): void`

**処理内容:**
1. `years[age].isMarked === true` の確認
2. `age` より後のデータを `years` から削除
3. `currentAge = age`
4. `status = 'playing'`
5. `consecutiveDeficitCount = 0`

---

### `fullRestart(): void`

**処理内容:**
- `status = 'setup'`, `setup = null`, `years = {}`, その他初期化

---

## 計算ロジック仕様

### 収支計算

```
totalExpense = DEFAULT_EXPENSE(120万) + Σ selectedEvents[i].annualCost（正の値のみ）
totalIncome  = annualIncome + Σ selectedEvents[i].annualCost（負の値のみ）の絶対値
balance      = annualIncome - totalExpense
```

### 累積負債計算

```
過去全年を順に処理:
  balance < 0 → debt += |balance|
  balance >= 0 → debt = max(0, debt - balance)  // 黒字で返済
```

### センターライン計算

```
ratio       = (totalIncome - totalExpense) / totalIncome  // -1〜+1
centerLineY = 50 - clamp(ratio, -1, 1) * 30              // 20〜80 (%)
```

黒字 → `centerLineY < 50`（上方向）
赤字 → `centerLineY > 50`（下方向）

### 自然昇給率

| 年齢帯 | 昇給率（年率） |
|--------|----------------|
| 15-24 | 3.0% |
| 25-34 | 2.5% |
| 35-44 | 1.5% |
| 45-54 | 0.5% |
| 55-64 | 0.0% |
| 65+ | -1.0% |

---

## ゲームオーバー条件

| 条件 | 定数 | reason |
|------|------|--------|
| 連続赤字 | `GAMEOVER_DEFICIT_CONSECUTIVE = 3` | `'consecutive_deficit'` |
| 累積負債 | `GAMEOVER_DEBT_LIMIT = 500` 万円 | `'debt_limit'` |

---

## 状態遷移図

```
[setup] --initGame()--> [playing] --advanceYear()×N--> [gameover]
                            |                               |
                            | <-- rewindToMark(age) -----  |
                            |
                        fullRestart()
                            |
                            v
                         [setup]
```

---

## デフォルト支出（毎年固定）

| 項目 | 金額 |
|------|------|
| 食費 | 60万円/年 |
| 光熱費 | 24万円/年 |
| 通信費 | 12万円/年 |
| 衣類・雑費 | 24万円/年 |
| **合計** | **120万円/年** |

---

## 地方・都心の主要コスト差

| イベント | 地方 | 都心 |
|---------|------|------|
| 家賃 | 48万円/年 | 144万円/年 |
| 住宅ローン | 84万円/年 | 156万円/年 |
| 交通費 | なし | 24万円/年 |
| 車（維持費込） | 60万円/年 ★必須 | 60万円/年 |
