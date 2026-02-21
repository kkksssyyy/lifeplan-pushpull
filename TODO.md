# ライフプランシミュレーター 実装計画

## 仕様書

- [x] SCREENS.md（画面定義書）作成
- [x] TEST_SPEC.md（テスト仕様書）作成
- [x] CLAUDE.md に @インポート追加

## Phase 0: プロジェクト初期化

- [x] `npx create-next-app@latest . --typescript --tailwind --app --src-dir --import-alias "@/*"`
- [x] `npm install framer-motion zustand zod react-hook-form @hookform/resolvers`
- [x] shadcn/ui セットアップ + button, input, select, dialog, badge, card 追加
- [x] Makefile 作成（make init / make dev / make build / make test）
- [x] CLAUDE.md 作成（技術スタック・Mermaid ER図・仕様書リンク）
- [x] `make dev` で起動確認 → ✅ 動作確認済み

## Phase 1: 型定義・データ設計

- [x] `src/types/game.ts` - SetupParams, YearState, GameState, GameoverReason
- [x] `src/types/puyo.ts` - IncomePuyo, ExpensePuyo, BalanceLayout, PuyoBreakdown
- [x] `src/types/events.ts` - LifeEventDef, EventCategory
- [x] `src/data/lifeEvents.ts` - LIFE_EVENTS配列・DEFAULT_EXPENSES・HOUSING_COSTS
- [x] `src/data/incomeGrowth.ts` - WORK_HARD_GROWTH_RATE・getAgeKey・NATURAL_GROWTH_RATE
- [x] `src/data/stageImages.ts` - 年齢→画像マッピング

## Phase 2: Zustand状態管理・計算ロジック

- [x] `src/lib/calculations.ts` - 収支計算・自然昇給・仕事頑張る計算
- [x] `src/lib/gameLogic.ts` - ゲームオーバー判定
- [x] `src/lib/puyoLayout.ts` - センターライン計算・ぷよサイズ計算
- [x] `src/stores/gameStore.ts` - 全ゲーム状態 + persist middleware
- [x] `src/hooks/useGameState.ts` - ゲーム状態便利フック
- [x] `src/hooks/useWorkHard.ts` - 連打防止・クールダウン管理

## Phase 3: セットアップ画面

- [x] `src/app/page.tsx`
- [x] `src/components/setup/SetupForm.tsx`

## Phase 4 & 5: メインゲーム画面 + ぷよビジュアライゼーション

- [x] `src/components/puyo/CenterLine.tsx`
- [x] `src/components/puyo/PuyoArea.tsx`
- [x] `src/components/puyo/IncomePuyo.tsx`
- [x] `src/components/puyo/ExpensePuyo.tsx`
- [x] `src/components/puyo/PuyoDetail.tsx`
- [x] `src/components/game/AgeTimeline.tsx`
- [x] `src/components/game/LeftPanel.tsx`
- [x] `src/components/game/RightPanel.tsx`
- [x] `src/components/game/GameLayout.tsx`
- [x] `src/app/game/page.tsx`

## Phase 6: ライフイベント選択

- [x] `src/components/events/LifeEventPanel.tsx`
- [x] `src/components/events/EventCard.tsx`

## Phase 7: 仕事頑張るボタン

- [x] `src/components/game/WorkHardButton.tsx`
- [x] `public/images/character/normal.svg` + `tired.svg` 作成
- [x] ステージ画像（SVGプレースホルダー）作成

## Phase 8: ゲームオーバー・リスタート

- [x] `src/app/gameover/page.tsx`
- [x] `src/components/common/MarkButton.tsx`

## Phase 9: ポーランド・仕上げ

- [x] セットアップ画面: 既存データがある場合 `/game` へリダイレクト
- [x] OGP・メタタグ設定（layout.tsx 更新）
- [x] `make build` で本番ビルド確認 → ✅ エラーなし
- [ ] スマホ対応: `md:` breakpoint で左右パネルを縦積みに（後回し可）

## バグ修正・全体チェック（完了）

- [x] `puyoLayout.ts`: 収入イベントが totalExpense を誤減算していたバグ修正
- [x] `gameStore.ts`: endAge 境界値 `>=` → `>` 修正（最終年もプレイ可能に）
- [x] `gameStore.ts` + `types/game.ts`: 'completed' ステータス追加
- [x] `src/app/complete/page.tsx`: ゲームクリア画面を新規作成
- [x] `GameLayout.tsx`: completed 時に /complete へリダイレクト追加
- [x] 未使用インポート削除（CenterLine, RightPanel, LeftPanel, puyoLayout）
- [x] `API_SPEC.md` 作成（データフロー仕様書）
- [x] ビルド最終確認 → ✅ TypeScriptエラーなし・全ルート静的生成成功
