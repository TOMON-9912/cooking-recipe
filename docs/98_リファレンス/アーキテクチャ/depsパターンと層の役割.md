# `deps` パターンと層の役割

このプロジェクトの `src/application/` 配下には、`CreateRecipeDeps` や `CreateFamilyInviteDeps` のように **`deps`（依存）を引数で受け取る実装** が複数あります。  
このページでは、なぜこのような書き方をしているのかを、アプリの「層（レイヤー）」の考え方とあわせて解説します。

---

## 結論：`deps` とは何か・なぜ使うのか

`deps`（dependencies の略）は、**「`application` 層の関数が使う外部処理（DB や Storage の操作）を、外から引数として渡すための入れ物」** です。設計用語では **依存性注入（Dependency Injection / DI）** と呼びます。

わざわざ引数で渡している理由は、大きく 2 つあります。

1. **層の依存ルールを守るため**  
   内側の層（`application`）から外側の層（`infrastructure` / Supabase）を直接 `import` しないようにするためです。
2. **DB なしで単体テストを書きやすくするため**  
   本番では Supabase を呼ぶ関数を渡し、テストではメモリ上で動く仮の関数へ差し替えることで、高速かつ安全にテストできます。

---

## 前提：このアプリの 5 つの層と依存の向き

食卓手帖では、変更やテストに強い構成にするため、`src/` を役割ごとの 5 つの層に分けています（詳細は [アーキテクチャ概要](../../01_システム構成/overview.md) および [ADR 017](../../09_ADR/017-src-directory-layout.md)）。

| 層 | ディレクトリ | 役割 | Next.js / Supabase への依存 |
| --- | --- | --- | --- |
| **app** | `src/app/` | ルーティング専用（`page.tsx` / `layout.tsx` / `route.ts`）。`features` を呼ぶだけ | Next.js のみ |
| **features** | `src/features/` | 機能ごとの画面部品、Server Actions、画面入口（`*-screen.tsx`） | Next.js あり（Action / 画面入口から `infrastructure` を呼ぶ） |
| **application** | `src/application/` | 複数の保存や権限確認などを組み合わせる手順の調整（ユースケース） | **どちらも禁止** |
| **domain** | `src/domain/` | 型定義と外部に依存しない純粋な業務ルール（入力検証など） | **どちらも禁止** |
| **infrastructure** | `src/infrastructure/` | Supabase や Storage との実際のやりとり | Supabase あり |

依存（`import`）の向きは **「外側から内側へ」** の一方向だけに制限しています（ESLint で自動チェックされます）。

```mermaid
flowchart LR
    app["app（ルート）"] --> features["features（画面・Action）"]
    features --> application["application（複数手順の調整）"]
    features --> infrastructure["infrastructure（Supabase / Storage）"]
    application --> domain["domain（型・純粋な業務ルール）"]
    infrastructure --> domain
```

ここで重要なのが、**`application` から `infrastructure` への矢印がない** ことです。  
`application` は「レシピを保存して、続けて材料と手順も保存する」という **手順** を担当しますが、「どうやって Supabase に保存するか」という **手段** は知りません。

---

## もし `deps` を使わずに直接 `import` したら何が困るか

たとえばレシピの新規作成（`createRecipeUsecase`）を例に比較してみます。

### 直接 `import` した場合（`deps` なし）

```ts
// ❌ application 層が infrastructure（Supabase 実装）を直接 import している
import { createRecipe } from "@/infrastructure/recipe/recipe-repository-impl";
import { saveIngredients } from "@/infrastructure/recipe/ingredient-repository-impl";

export async function createRecipeUsecase(input: RecipeInput) {
  const { title } = validateRecipeContent(input);
  const recipe = await createRecipe({ ...input, title });
  await saveIngredients(recipe.id, input.ingredients);
  return recipe;
}
```

この書き方には次の問題が起きます。

- **テストのたびに本物の Supabase が動く**（または `vi.mock()` でファイルパスを指定してモジュール全体を書き換える必要があり、リファクタリングでファイル名を変えただけでテストが壊れる）。
- **処理の手順と DB 実装が密結合する**ため、後から保存先や実装を変えにくくなる。

### `deps` で外から渡した場合（現在の実装）

実際の [src/application/recipe/create-recipe-usecase.ts](../../../src/application/recipe/create-recipe-usecase.ts) では、必要な操作を **関数の型（契約）** として `CreateRecipeDeps` に定義し、第 2 引数で受け取っています。

```ts
// ⭕ application 層は「こういう関数を渡してください」という型だけを知る
export type CreateRecipeDeps = {
  createRecipe: (input: RecipeInput) => Promise<Recipe>;
  saveIngredients: (recipeId: string, ingredients: RecipeInput["ingredients"]) => Promise<void>;
  saveInstructions: (recipeId: string, instructions: RecipeInput["instructions"]) => Promise<void>;
  saveCategories: (recipeId: string, categories: RecipeInput["categories"]) => Promise<void>;
};

export const createRecipeUsecase = async (
  input: RecipeInput,
  deps: CreateRecipeDeps
): Promise<Recipe> => {
  const { title } = validateRecipeContent(input);

  const recipe = await deps.createRecipe({ ...input, title });
  await Promise.all([
    deps.saveIngredients(recipe.id, input.ingredients),
    deps.saveInstructions(recipe.id, input.instructions),
    deps.saveCategories(recipe.id, input.categories),
  ]);
  return recipe;
};
```

こうしておくと、呼び出し元（`features` 層の Server Action や画面入口）が本番用の Supabase 実装を差し込み、テストコードはテスト用の仮実装を差し込むだけで済みます。

```mermaid
flowchart LR
    subgraph prod["本番実行時"]
        action["features（Action / Screen）"] -->|"Supabase 実装を deps で渡す"| uc1["application（usecase）"]
        uc1 --> db["Supabase / Storage"]
    end

    subgraph test["単体テスト実行時"]
        spec["*.test.ts"] -->|"仮関数 / インメモリ実装を deps で渡す"| uc2["application（usecase）"]
        uc2 --> mem["メモリ上の仮データ"]
    end
```

たとえば [src/features/family/family-join-screen.tsx](../../../src/features/family/family-join-screen.tsx) でも、次のように `infrastructure` から読み込んだ実関数を `listMyFamilyInvitesUsecase` の `deps` として渡しています。

```ts
const invites = await listMyFamilyInvitesUsecase({
  isPermanentUser,
  listMyFamilyInvites,
});
```

---

## なぜ `deps` が複数存在するのか

実装を見ると、`CreateRecipeDeps`、`UpdateRecipeDeps`、`CreateFamilyInviteDeps` のように **ユースケースごとに別々の `Deps` 型が定義されています**。さらに `*-deps-for-test.ts` というファイルもあります。

これらを 1 つにまとめず複数に分けているのには、明確な理由があります。

### 1. ユースケースごとに必要な依存だけを明示するため

もし全機能共通の巨大な `AppDeps`（全リポジトリ 15 個入り）を作ると、次のような不都合が起きます。

- 関数シグネチャを見ても「このユースケースがどのテーブルを触るのか」が分からない。
- 1 つだけ関数を使うテストを書くのに、関係ない 14 個のダミー関数まで用意する羽目になる。

ユースケースごとに「自分が本当に呼ぶ関数だけ」を `CreateRecipeDeps` 等として切り出すことで、**影響範囲が一目で分かり、テストも最小限の準備で書ける** ようになります（インターフェース分離の原則）。

### 2. `*-deps-for-test.ts` はテストの記述量を減らすためのヘルパー

たとえば `CreateRecipeDeps` は 4 つの関数を必要とします。テストケースが 10 個あると、毎回 4 つの仮関数を並べるのは冗長です。  
そこで [src/application/recipe/create-recipe-deps-for-test.ts](../../../src/application/recipe/create-recipe-deps-for-test.ts) のようなファクトリ関数を用意し、「デフォルトの仮実装をベースに、そのテストで検証したい関数だけ `overrides` で差し替える」形にしています。

```ts
// デフォルトの仮 deps を作り、失敗させたい箇所だけ差し替える例
const deps = createRecipeDepsForTest({
  saveIngredients: vi.fn().mockRejectedValue(new Error("DB error")),
});
```

---

## `deps`（`application` 層）が必要なケース・不要なケース

すべての処理に `usecase` と `deps` を作ると、ただ DB を 1 回呼ぶだけの薄いラッパーが増えてかえって読みにくくなります。  
[ADR 017](../../09_ADR/017-src-directory-layout.md) では、次のように使い分ける方針としています。

| 処理の種類 | 置き場所 | `deps` の有無 | 例 |
| --- | --- | --- | --- |
| **外部に依存しない純粋な業務ルール** | `src/domain/` | **不要**（普通の関数） | タイトルの空文字チェック、招待メールの正規化 |
| **複数ステップの調整がある操作** | `src/application/` | **必要**（`deps` で注入） | レシピ作成（本体＋材料＋手順＋カテゴリ）、オーナー確認＋招待発行 |
| **DB / Storage を 1 回呼んで返すだけの操作** | `src/features/` から `src/infrastructure/` を直接呼ぶ | **不要** | レシピ 1 件の取得、単純な一覧検索 |

※ 移行途中の既存コードには、過去の方針で作成された「1 回呼ぶだけの usecase + deps」が一部残っていますが、新規・改修時は上記の基準で判断します。

---

## 関連ドキュメント

- [アーキテクチャ概要（層の役割）](../../01_システム構成/overview.md)
- [データの流れ（クリーンアーキテクチャと依存関係）](../../01_システム構成/data-flow.md)
- [ADR 017: `src` 配下のディレクトリ構成の見直し](../../09_ADR/017-src-directory-layout.md)
- [ESLint による依存の向きチェック](../../03_開発規約/eslint-clean-architecture.md)
- [テスト方針](../../08_テスト/strategy.md)
