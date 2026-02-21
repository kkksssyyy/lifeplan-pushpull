# ライフプランシミュレーター

ファイナンシャルプランナーへの入口となるWebアプリ。収入と支出の「ぷよ」がセンターラインを押し合うゲーム的UIが特徴。

## 技術スタック

| 項目 | 技術 |
|------|------|
| Framework | Next.js 16 (App Router) + TypeScript (strict) |
| スタイリング | Tailwind CSS v4 + shadcn/ui (new-york style) |
| アニメーション | Framer Motion（useSpring ベース）|
| 状態管理 | Zustand v5 + persist middleware |
| データ永続化 | LocalStorage（バックエンドなし）|
| フォーム | react-hook-form + zod v4 |
| ターゲット | PC主体（スマホ一応対応）|

## 主要コマンド

```bash
make dev    # 開発サーバー起動 (http://localhost:3000)
make build  # 本番ビルド
make init   # 依存関係インストール
make lint   # Lint実行
```

## 仕様書

- **画面定義書**: @SCREENS.md
- **データフロー仕様書**: @API_SPEC.md
- **テスト仕様書**: @TEST_SPEC.md
- **実装計画**: @TODO.md

## ER図（Mermaid）

```mermaid
erDiagram
    SetupParams {
        number startAge
        number endAge
        string area
        number annualIncome
    }
    GameState {
        string status
        number currentAge
        number consecutiveDeficitCount
    }
    YearState {
        number age
        number annualIncome
        string[] selectedEvents
        number workHardCount
        boolean isOverworked
        boolean isMarked
    }
    LifeEventDef {
        string id
        string label
        string category
        number[] availableAges
        string[] areas
        number annualCost
        boolean isRequired
    }
    GameState ||--|| SetupParams : has
    GameState ||--o{ YearState : contains
    YearState }o--o{ LifeEventDef : selects
```

## 主要な設計判断

- **ぷよのセンターライン計算**: `ratio = (income - expense) / income` → `centerLineY = 50 - clamp(ratio, -1, 1) * 30`（20〜80%の範囲）
- **ゲームオーバー条件**: 連続赤字3年 または 累積負債500万円超
- **YearState の計算値** (totalExpense, balance, cumulativeDebt) は都度導出（Zustand に冗長に持たない）
- **仕事頑張る上限**: 1年間に5回まで、超過で isOverworked=true → やつれキャラ表示
- **地方/都心差**: lifeEvents.ts のマスターデータで管理（コンポーネントにハードコードしない）
- **借金・親戚頼り等の逃げ道**: UI・説明文に一切出さない（仕様）

## ディレクトリ構成

```
src/
├── app/
│   ├── page.tsx              ← セットアップ画面
│   ├── game/page.tsx         ← メインゲーム画面
│   └── gameover/page.tsx     ← ゲームオーバー画面
├── components/
│   ├── setup/                ← SetupForm, AgeInput, AreaSelect等
│   ├── game/                 ← GameLayout, AgeTimeline, LeftPanel, RightPanel, WorkHardButton
│   ├── puyo/                 ← PuyoArea, IncomePuyo, ExpensePuyo, CenterLine, PuyoDetail
│   ├── events/               ← LifeEventPanel, EventCard, EventBadge
│   └── common/               ← MarkButton, RestartDialog
├── stores/
│   └── gameStore.ts          ← メイン状態管理（全ゲームロジック含む）
├── data/
│   ├── lifeEvents.ts         ← ライフイベントマスター + DEFAULT_EXPENSES + HOUSING_COSTS
│   ├── incomeGrowth.ts       ← 仕事頑張る成長率データ
│   └── stageImages.ts        ← 年齢→画像マッピング
├── types/
│   ├── game.ts               ← GameState, SetupParams, YearState, GameoverReason
│   ├── puyo.ts               ← IncomePuyo, ExpensePuyo, BalanceLayout
│   └── events.ts             ← LifeEventDef, EventCategory
├── lib/
│   ├── calculations.ts       ← 収支計算
│   ├── gameLogic.ts          ← ゲームオーバー判定
│   └── puyoLayout.ts         ← センターライン計算・ぷよサイズ計算
└── hooks/
    ├── useWorkHard.ts        ← 連打防止・クールダウン管理
    └── useGameState.ts       ← ゲーム状態便利フック
```
