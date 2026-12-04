# ESLint とクリーンアーキテクチャ（import 制限）

`no-restricted-imports` で、依存の向きに反する import を **error** にします。警告のまま残すと、画面部品から Supabase を呼べてしまいます。

配置の決定は [ADR 017](../04_decisions/017-src-directory-layout.md)。

## 禁止する import

| 対象 | 禁止 | 許すもの |
| --- | --- | --- |
| `src/domain/**` | app、features、application、infrastructure、lib、types、utils、constants、`next` | domain 自身 |
| `src/application/**` | app、features、infrastructure、lib、`next` | domain、types、utils、constants |
| `src/infrastructure/**` | app、features、`next` | domain、lib、application の deps 型 |
| `src/features/**`（下の例外を除く） | infrastructure、application、`@/lib/supabase`、`@/lib/get-signed-image-url` | domain の型、同じ機能の actions、`@/lib/utils` |
| `src/features/*/actions/**` と、機能ディレクトリ直下の `*-screen.tsx` / `*-shell.tsx` | `@/app` | infrastructure、application、lib、domain |
| `src/app/**/page.tsx`、`layout.tsx`、`loading.tsx` | infrastructure、application、`@/lib/supabase`、`@/lib/get-signed-image-url` | features、next、constants、`components/ui` |

`route.ts` は HTTP の端なので、この page / layout の制限には入れていません。

## 抜け道を塞いだ理由

画面部品と Server Action は同じ機能ディレクトリに並びます。制限が無いと、部品から `@/lib/supabase` を import できます。

page と layout を制限しないと、取得処理が `app` に戻り、features へ移した意味がなくなります。

domain と application から `next` を禁止するのは、純粋な規則と複数段の操作を Next.js の外でテストするためです。

## ESLint では見えないこと

- action が deps を渡しているか
- 機能ディレクトリ直下以外で、ファイル名を `*-screen.tsx` にして infrastructure を呼んでいないか。`components/` の中はこの例外に入らない
- 間接的な依存（A が B を import し、B が C を import する）

ファイル名の例外は、画面入口と actions だけです。

## 設定

`eslint.config.mjs` の `FORBIDDEN`。同じルールが複数の `files` に当たるときは、後に書いた設定が先の設定を置き換えます。actions と画面入口の許可は、features 全体の禁止より後ろに置いてあります。
