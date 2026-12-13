# Server Actions とフォーム送信

## 概要

このアプリでは、レシピの保存・お気に入り登録・ログインなどのデータ更新に、自前の REST API（`fetch("/api/...")`）を作らず、Next.js の **Server Actions（`'use server'`）** を使っています。  
フォームの送信先に関数をそのまま渡すだけで、安全にサーバー側の処理を実行できます。

![Server Action と useActionState の 1 サイクル](./_asset/server-action-flow.svg)

## Server Action を置く場所とやること

機能ごとに `src/features/{機能名}/actions/` にまとめます（例: `src/features/recipe/actions/`）。  
Server Action の中身は長くせず、次の 4 ステップの「進行役」に徹します。

1. **入力を取り出す**: フォームから届いた `FormData` や引数を受け取る
2. **業務処理を呼ぶ**: `application/`（複雑な処理）または `infrastructure/`（単純な保存）を呼ぶ
3. **画面のキャッシュを更新する**: `revalidatePath("/top")` などを呼び、一覧や詳細が最新データで再描画されるようにする
4. **結果を返すか遷移する**: 入力ミスがあれば `{ error: "タイトルを入力してください" }` を返し、成功したら `redirect()` で別ページへ移る

## 画面側（Client Component）からの呼び方

React 19 / Next.js 16 では、**`useActionState`** を使うと「エラーメッセージの表示」と「送信中の二重クリック防止（`isPending`）」をまとめて書けます。

```tsx
"use client";

import { useActionState } from "react";
import { createRecipeAction } from "../actions/create-recipe";

export function RecipeForm() {
  // state: サーバーから返ったエラー等 / formAction: form に渡す関数 / isPending: 送信中フラグ
  const [state, formAction, isPending] = useActionState(createRecipeAction, null);

  return (
    <form action={formAction}>
      {state?.error && <p role="alert">{state.error}</p>}
      <button type="submit" disabled={isPending}>
        {isPending ? "保存中..." : "保存する"}
      </button>
    </form>
  );
}
```

## 初心者がよくハマる 2 つの落とし穴

### 1. `redirect()` を `try / catch` の中で呼んでしまう

Next.js の `redirect()` は、裏側で「遷移用の特殊な例外」を投げて動いています。  
そのため `try { ... redirect("/top"); } catch (e) { return { error: "失敗" }; }` と書くと、せっかくの画面遷移が `catch` に捕まってエラー扱いになってしまいます。`redirect()` は必ず `try / catch` の外で呼んでください。

### 2. 使わない第 1 引数で ESLint の警告が出る

`useActionState` に渡す Server Action は、必ず `(prevState, formData)` の 2 つの引数を受け取る形になります。  
`prevState` を関数内で使わないときは、先頭にアンダースコアを付けて `_prevState` と書けば ESLint の未使用変数警告が出ません。

## 関連ページ

- [App Router と Server / Client Component](./AppRouterとServerComponent.md)
- [ESLint による依存方向チェック](../05_ESLint/依存方向チェックルール.md)
