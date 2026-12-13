# DB 結合テスト（*.db.test.ts）

## 概要

RLS ポリシーや PostgreSQL の DB 関数（`create_family`、`approve_family_invite` など）は、**モックでは「本当に拒否されるか」を確かめられません**。  
そこで、ローカルの Supabase PostgreSQL に直接つないで本物の SQL の動きを検証するのが **DB 結合テスト（`*.db.test.ts`）** です。

![Vitest の 2 種類のテストの使い分け](./_asset/test-pyramid-and-deps.svg)

## なぜ単体テストとファイルを分けているのか

普段の単体テスト（`npm run test:run`）は、DB を起動していなくても数秒で終わってほしいものです。  
一方、DB 結合テストはローカルの Supabase が起動している必要があります。

そこで `vitest.config.ts` では、ファイル名の末尾（`.db.test.ts`）と環境変数 `VITEST_DB=1` を使って実行対象を自動で分けています。

| コマンド | 実行されるファイル | Supabase 起動が必要？ |
| --- | --- | --- |
| `npm run test:run` | `*.test.ts` / `*.test.tsx`（`*.db.test.ts` は自動除外） | 不要 |
| `npm run test:db` | `*.db.test.ts` のみ（内部で `VITEST_DB=1` を付与） | **必要** |

## どんなことを DB 結合テストで確かめるのか

TypeScript の単体テストでは見抜けない、データベース特有のセキュリティや整合性を確かめます。

- **RLS の閲覧ガード**: 別家族のユーザーや他人のセッションで `SELECT` したときに、本当に 0 件になること
- **直接書き込みの禁止**: `families` や `family_invites` へ直接 `INSERT` しようとしたときに確実に弾かれること
- **DB 関数のルール**: `create_family` を同じ人が 2 回呼んだときに 2 回目がエラーになること、途中で失敗したときにゴミデータが残らないこと
- **ゲストユーザーの制限**: ゲストアカウント（`is_anonymous = true`）では家族招待の発行・承認ができないこと

## 参考になる既存ファイル

新しく DB 結合テストを書くときは、次の 2 ファイルがよいお手本になります。

- `src/infrastructure/family/family-create.db.test.ts`（1 人 1 家族制限と `create_family` 関数のテスト）
- `src/infrastructure/family/family-invite.db.test.ts`（家族招待の発行・承認・取り消し・権限拒否のテスト）

## 関連ページ

- [単体テストとモック方針](./単体テストとモック方針.md)
- [RLS と RPC 関数](../03_Supabase/RLSとRPC関数.md)
- [障害記録: 家族作成 RLS 不整合](../../09_テスト/障害記録/家族作成RLS不整合.md)
