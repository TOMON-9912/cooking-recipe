# App Router と Server / Client Component

## 概要

Next.js（App Router）では、**「サーバーで動く部品（Server Component）」**と**「ブラウザで動く部品（Client Component）」**の 2 種類を使い分けます。  
基本ルールはシンプルで、**「データ取得はサーバー側で行い、クリックや入力など動きのある部品だけ `'use client'` にする」**です。

![Server Component と Client Component の役割分担](./_asset/server-client-boundary.svg)

## なぜサーバー側を基本にするのか

ファイルの先頭に `'use client'` を書かなければ、そのコンポーネントは自動的に **Server Component** になります。

- **安全**: DB への接続や環境変数・Cookie の読み取りがブラウザに一切漏れない
- **軽い**: サーバーで HTML を組み立てて送るため、ブラウザが読み込む JavaScript が減る
- **書きやすい**: `useEffect` でローディング状態を管理しなくても、`async / await` で普通にデータを取得して画面を描画できる

反対に、`useState` や `onClick` のように「ユーザーの操作に反応する処理」はブラウザ上でしか動かないため、そこだけ小さな部品に切り出して先頭に `'use client'` を付けます。

::: tip つまずきやすいポイント
画面全体（`*-screen.tsx`）に `'use client'` を付けてしまうと、その中から DB 取得ができなくなってしまいます。「ページ全体はサーバー、中のフォームやボタンだけクライアント」という入れ子構造を意識すると迷わなくなります。
:::

## このアプリの `src/app/` フォルダの役割

Next.js では `src/app/` 配下のフォルダ構成がそのまま URL になります。このアプリでは次のように整理しています。

| フォルダ / ファイル | URL | 役割 |
| --- | --- | --- |
| `src/app/page.tsx` | `/` | 未ログインユーザー向けのランディングページ |
| `src/app/(auth)/login`・`signup` | `/login`・`/signup` | カッコ付きフォルダ `(auth)` は URL に現れず、認証系ページを整理するためだけに使う |
| `src/app/auth/callback/route.ts` | `/auth/callback` | 確認メールのリンクを踏んだときの着地先（セッションを確立する） |
| `src/app/top/`・`recipe/`・`family/`・`profile/` | `/top` など | ログイン後に使うアプリのメイン画面群 |
| `src/app/loading.tsx` | — | ページ切り替え中にローディングスピナーを自動表示する共通ファイル |
| `src/app/api/health/route.ts` | `/api/health` | アプリの生存確認（Supabase 無料枠の自動停止対策にも利用） |
| `src/app/docs/[[...path]]/route.ts` | `/docs/...` | VitePress でビルドしたこのドキュメントサイトを配信する窓口 |

## `next.config.ts` に入っている 2 つの設定

このアプリの `next.config.ts` には、運用上欠かせない 2 つの設定が入っています。

1. **`outputFileTracingIncludes`**: Vercel にデプロイするとき、VitePress のビルド成果物（`docs/.vitepress/dist`）が配信ファイルから抜け落ちないように明示的に含めています。
2. **`experimental.serverActions.bodySizeLimit: "16mb"`**: Next.js の標準ではフォーム送信の上限が 1MB しかないため、スマホで撮った高解像度のレシピ写真もアップロードできるよう 16MB に引き上げています。

## 関連ページ

- [Server Actions とフォーム送信](./ServerActionsとフォーム送信.md)
- [proxy.ts による認証ガード](./proxyによる認証ガード.md)
- [コードの配置ルールと責務分離](../01_アーキテクチャ/コードの配置ルール.md)
