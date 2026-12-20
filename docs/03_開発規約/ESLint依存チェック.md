# ESLint とクリーンアーキテクチャ（import 制限）

`no-restricted-imports` で、依存の向きに反する import を **error** にします。警告のまま残すと、UI コンポーネントから Supabase を直接呼べてしまいます。

配置と層連携の決定は [ADR 017](../10_ADR/017_srcディレクトリ構成.md)・[ADR 018](../10_ADR/018_古典学派実DBテストとRepository注入.md)。

## 禁止する import

| 対象 | 禁止 | 許すもの |
| --- | --- | --- |
| `src/domain/**` | `app`, `presentation`, `application`, `infrastructure`, `next/*`, `@supabase/*` | `domain` 自身のみ |
| `src/application/**` | `app`, `presentation`, `infrastructure`, `next/*`, `@supabase/*` | `domain`（型・純粋関数・`Repository` 契約） |
| `src/infrastructure/**` | `app`, `presentation`, `application`, `next/*`（※境界アダプタのみ `next/headers` 例外許可） | `domain`, `@supabase/*`, `infrastructure` 内部 |
| `src/presentation/shared/**` | `app`, `presentation/features`, `application`, `infrastructure` | `presentation/shared` 自身, `domain` の型 |
| `src/presentation/features/*/components/**` | `app`, `application`, `infrastructure`, 他 feature | `presentation/shared`, 同じ機能の `actions`, `domain` の型 |
| `src/presentation/features/*/containers/**`・`actions/**` | `app`, 他 feature | `presentation/shared`, `application`, `infrastructure`, `domain` |
| `src/app/**/page.tsx`、`layout.tsx`、`loading.tsx` | `application`, `infrastructure`, `presentation/features/*/components`, `actions` | `presentation/features/*/containers`, `presentation/shared`, `next/*` |

`route.ts` と `src/proxy.ts` は HTTP の境界なので、page / layout の制限には入れていません。

## 抜け道を塞いだ理由

- **UI 部品と Server Action が同じ機能ディレクトリにある**: 制限が無いと、`components/` から `infrastructure/` や Supabase を直接 import できてしまいます。
- **feature 同士の横依存・`shared` からの逆流**: 共通 UI は必ず `presentation/shared/` へ切り出し、`features/A` が `features/B` に依存するスパゲッティ化を防ぎます。
- **`page.tsx` の肥大化防止**: `page.tsx` から `infrastructure` / `application` を禁止し、データ取得を `presentation/features/*/containers/` へ集約します。
- **フレームワーク・DB 技術の完全隔離**: `domain` と `application` から `next/*` と `@supabase/*` の両方を禁止することで、純粋な業務ルールと業務フローに Next.js の都合や生クエリが漏れ出すのを防ぎます。

## Server / Client ファイル命名規約との併用

import 制限に加えて、`presentation` 層では `'use client'` を持つファイルをすべて **`*.client.tsx`** と命名します（[ADR 018](../10_ADR/018_古典学派実DBテストとRepository注入.md)）。これにより、`containers/`（Server Component）・`actions/`（Server Action）・`*.tsx`（Server Component）・`*.client.tsx`（Client Component）の実行境界をファイル名だけで判別できます。

## ESLint では見えないこと

- `actions/` や `containers/` が正しい認証セッションの `SupabaseClient` で `Repository` を組み立てているか
- `domain` の型を `import type` ではなく値として参照していないか（`components/` 内）
- 3 段階以上の間接的な循環依存

## 設定

`eslint.config.mjs` の `FORBIDDEN`。Flat Config は同じルールが複数の `files` に当たるとき、**後ろに書いた設定が先の設定を上書き（後勝ち）**します。`containers/**` と `actions/**` の例外許可は、`presentation/features/**` 全体の禁止ルールより後ろに配置します。
