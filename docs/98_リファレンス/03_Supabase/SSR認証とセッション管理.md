# SSR 認証とセッション管理

## 概要

このアプリでは `@supabase/ssr` を使い、**ブラウザの Cookie に入れたログイン情報（セッション）を、Next.js のサーバー側でも安全に読み取る**仕組みにしています。  
少しややこしく見える `proxy.ts` と `server.ts` の 2 段構えには、「画面表示の途中で勝手にログアウトしないようにする」という明確な理由があります。

![Cookie ベース認証と React.cache() によるセッション保護](./_asset/ssr-auth-session.svg)

## 3 つの接続ファイルをどう使い分けるか

コードベースには Supabase へ接続するファイルが 3 箇所あります。

| ファイル | どこで動くか | いつ使うか |
| --- | --- | --- |
| `src/lib/supabase/server.ts` | Next.js サーバー側 | **基本はこれ**。Server Component や Server Action から DB・Auth を使うとき |
| `src/lib/supabase/client.ts` | ブラウザ側 | クライアント側でどうしても直接 Supabase を呼ぶ必要がある最小限の箇所 |
| `src/proxy.ts` | リクエストの入口 | 毎リクエストでトークンをリフレッシュし、未ログインユーザーを `/login` へ誘導する |

## なぜ `createAuthedClient` を `React.cache()` で包んでいるのか

`src/lib/supabase/server.ts` には、ログイン済みであることを確認してからクライアントを返す `createAuthedClient` があります。

```ts
export const createAuthedClient = cache(async () => {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();

  if (error || !user) {
    throw new Error("UNAUTHORIZED");
  }

  return { supabase, user };
});
```

ここで `cache(...)` を使っている理由は次のとおりです。

1. 1 つの画面を表示するとき、ヘッダーや本文など**複数の場所から「ログイン中ユーザーは誰？」と聞かれる**ことがある。
2. Server Component は画面描画の途中で Cookie を書き換えられないため、同じリクエスト内で `getUser()` を何度も呼ぶと、古いトークンと更新されたトークンが食い違ってセッションが切れることがある。
3. React の `cache()` で包んでおけば、**1 回のページ表示につき `getUser()` は最初の 1 回だけ**実行され、2 回目以降は同じ結果を使い回せる。

::: warning サーバー側で `getSession()` は使わない
`supabase.auth.getSession()` はブラウザから送られてきた Cookie を検証せずにそのまま返します。サーバー側で「本当に本人か」を確かめるときは、必ず Supabase Auth サーバーへ問い合わせる **`getUser()`**（つまり `createAuthedClient()`）を使います。
:::

## メール確認とゲストログイン

- **新規登録の確認メール**: 確認リンクを踏むと `/auth/callback` でセッションが確立されます。細かい仕組みは [メール確認と認証](./メール確認と認証.md) を参照してください。
- **ゲストでお試し利用**: Supabase Auth の匿名ログイン機能（JWT の `is_anonymous`）を使っています。放置されたゲストデータは定期バッチで自動削除しています（[ゲスト削除バッチ運用](./ゲスト削除バッチ運用.md) / [ADR 007](../../10_ADR/007_ゲストログイン.md)）。

## 関連ページ

- [proxy.ts による認証ガード](../02_Next.js/proxyによる認証ガード.md)
- [RLS と RPC 関数](./RLSとRPC関数.md)
