# ADR 018: 古典学派の実 DB テスト移行と Repository 契約注入・Client 命名必須化

## 背景・目的

これまで `application` 層・`infrastructure` 層・Server Action の単体テストでは、ユースケースごとに関数を束ねた `XXXDeps`（関数バッグ）や `supabase-mock.ts` を用いてデータベースアクセスをモック化してきた。  
しかし、本アプリケーションは RLS（行レベルセキュリティ）・`security definer` 関数（RPC）・テーブル制約に業務上の不変条件を閉じ込めているため、モック越しのテストが通っても実際の SQL や RLS の不整合を検出できない。また、内部関数の呼び出し有無を検査するモックテストはリファクタリング耐性が低く、`*-deps-for-test.ts` の配線記述も肥大化していた。  
さらに、`infrastructure` 層のリポジトリ実装が内部で直接 `createAuthedClient()`（`next/headers` の `cookies()` に依存）を呼び出していたことで Next.js の実行コンテキストが下位層まで侵食しており、加えて UI 側でも Server Component と Client Component がファイル名から判別できず、サーバー／クライアント境界の認識負荷が高くなっていた。  
そのため、テスト方針を**テスト専用実 Supabase を用いる古典学派（デトロイト学派）**へ転換するとともに、**集約単位の `Repository` インターフェースによる依存性逆転（DIP）**と **`*.client.tsx` 命名必須化**を導入し、Next.js および Supabase の技術都合と純粋な業務ロジックの分離を徹底する。

## 決定内容

### 1. 古典学派（デトロイト学派）とテスト専用実 DB 環境の採用

- 自前コード（`domain`・`application`・`infrastructure`）および管理下のデータベース（PostgreSQL・PostgREST・RLS・RPC・Auth・Storage）に対するモック（`vi.fn()`・`supabase-mock.ts`・`*-deps-for-test.ts`）を廃止し、戻り値と永続化後の DB 状態を検証する（詳細は [テスト方針](../09_テスト/テスト方針.md)）。
- 手動動作確認用のローカル Supabase（`supabase/`、標準ポート `54321` / `54322`）とは別に、同じ `supabase/migrations/` を共有する自動テスト専用インスタンス（`supabase-test/`、別ポート帯）を分離して稼働させる。
- 自動テストは **Domain 単体テスト**（外部 I/O なしの純粋関数）・**実 DB 統合テスト**（`application` + `infrastructure` + テスト専用 Supabase）・**E2E テスト**（Playwright）の 3 層で構成する。

### 2. 集約単位の `Repository` 契約と境界での `SupabaseClient` 注入（関数バッグ `deps` の廃止）

ユースケースごとに個別定義していた関数バッグ `XXXDeps`、および `infrastructure` リポジトリ内部での直接の `createAuthedClient()` 呼び出しを廃止し、以下の構造に統一する。

```text
[本番: presentation (containers / actions)]      [テスト: Vitest テストヘルパー]
   createAuthedClient() ※Next.js cookies()         テスト専用 Supabase に実ログイン
          │                                               │
          └──────────────┬────────────────────────────────┘
                         ▼
     createSupabase*Repository(supabase)   [infrastructure: SupabaseClient を束縛]
                         │
                         ▼  (domain の Repository 契約を満たす実オブジェクトを渡す)
                 *Usecase(repo, ...)       [application: Next.js も Supabase も非依存]
                         │
                         ▼
             純粋な業務ルール + Repo 契約  [domain: 外部依存ゼロ]
```

- **`domain` 層**: 純粋な業務ルール・型に加え、集約単位の `Repository` インターフェース（契約）を定義する。`@supabase/*` や `next/*` の型は一切持ち込まない。
- **`application` 層**: `domain` 層の `Repository` インターフェースのみを受け取って複数ステップの業務フローを指揮する。ESLint で `next/*`・`infrastructure` に加え **`@supabase/*` の import も禁止**し、`application` 層に生クエリや接続都合が漏れ出すのを機械的に防ぐ。
- **`infrastructure` 層**: `createAuthedClient()`（`cookies()` 依存）は最外層向けアダプタ（`infrastructure/supabase/server.ts`）に限定し、各リポジトリ実装は外から `SupabaseClient` を受け取って `domain` の `Repository` 実装を返すファクトリ（またはクラス）とする。これにより、`infrastructure` のリポジトリ実装自体も Next.js 非依存となる。
- **`presentation` 層（`containers/`・`actions/`）**: リクエスト境界で `createAuthedClient()` を呼び、取得した `supabase` から実 Repository を組み立てて `application`（単発 CRUD の場合は直接実 Repository）を実行する。

### 3. Client Component の `*.client.tsx` ファイル名必須化

[ADR 017](./017_srcディレクトリ構成.md) で「任意」としていた `.client.tsx` サフィックスを**必須ルール**に引き上げる。

- 先頭に `'use client'` ディレクティブを持つコンポーネントファイルは、すべて **`*.client.tsx`** と命名する（例: `RecipeForm.client.tsx`、`FavoriteButton.client.tsx`）。
- `'use client'` を持たないコンポーネントは通常の `*.tsx` とし、Server Component として扱う。
- これにより、ファイルツリーを見るだけでリポジトリ全体の実行境界が以下のとおり即座に判別できる状態にする。
  - `domain/`・`application/`・`infrastructure/*-repository`：**100% サーバー（Next.js 非依存の純粋 TypeScript）**
  - `app/`・`presentation/**/containers/`・`actions/`：**100% Next.js サーバー専用入口**
  - `presentation/**/components/*.tsx`：**Server Component（UI 描画のみ）**
  - `presentation/**/components/*.client.tsx`：**Client Component（ブラウザ対話 UI）**

## 検討した代替案

| 案 | 採否 | 理由 |
| --- | --- | --- |
| **集約単位の `Repository` 契約 + 実 Repository 注入（採用）** | **採用** | ユースケースごとの `XXXDeps` 定義とモック配線をなくしつつ、`application` 層から `@supabase/*` と Next.js 都合を完全に遮断でき、責務分離と実 DB テストが最も綺麗に両立するため |
| `deps` を全廃し、`application` から `infrastructure` を直接 import して `SupabaseClient` を引き回す | 不採用 | ファイル数は最小になるが、`application` 層が `@supabase/supabase-js` に直接依存し、`application` 内に生クエリや接続管理の関心が侵食するのを防げないため |
| 現状の関数バッグ `XXXDeps` + `vi.fn()` モックを継続する | 不採用 | モックでは SQL・RLS・RPC の不整合を検出できず、リファクタリングのたびにモック配線が壊れるため |

## トレードオフ

- **クエリ追加時に `domain` の契約と `infrastructure` の実装の双方を更新する**: 直接参照に比べると `Repository` インターフェースへのメソッド追加が 1 箇所増えるが、`XXXDeps` や `*-deps-for-test.ts` が不要になるため現状より記述量は減り、層境界の安全性が高く保たれる。
- **実 DB 統合テストの実行時間**: インメモリモックより実行時間が伸びるため、細かい入力検証・条件分岐の網羅は高速な `domain` 単体テストへ寄せ、実 DB 統合テストはユースケースの成立・認可（RLS）・制約・ロールバックの検証に集中させる。
- **既存コンポーネントのリネーム**: `'use client'` を持つ既存ファイルを `*.client.tsx` へ揃え、import パスを更新する移行作業が発生する。

## 関連

- [#112](https://github.com/TOMON-9912/cooking-recipe/issues/112)
- [#113](https://github.com/TOMON-9912/cooking-recipe/issues/113)
- [テスト方針](../09_テスト/テスト方針.md)
- [ADR 014](./014_成果物の絞り込み.md)
- [ADR 017](./017_srcディレクトリ構成.md)
- [ESLint 依存チェック](../03_開発規約/ESLint依存チェック.md)
