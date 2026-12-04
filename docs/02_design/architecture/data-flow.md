# クリーンアーキテクチャとディレクトリ構成

このドキュメントでは、本プロジェクトが採用しているクリーンアーキテクチャの考え方と、`src/` 以下のディレクトリ構成・**何をどこで呼ぶか**を図で整理する。

---

## 0. このドキュメントを読む前に（はじめてクリーンアーキテクチャを触る方へ）

### クリーンアーキテクチャって何？

一言でいうと「**変更に強いコードの設計パターン**」です。

アプリを作っていると、こんな問題が起きがちです。

- DB を Supabase から別のものに変えたら、画面のコードも直さないといけなかった
- ちょっとした機能を直そうとしたら、関係ないファイルまで変更が広がった
- テストを書こうとしたら、DB や外部 API なしでは動かないコードになっていた

これらの問題の根っこは「**どの層からどの層を呼んでもよい**」という暗黙のルールがないことです。  
クリーンアーキテクチャは「誰が誰を呼んでよいか（依存してよいか）」のルールを決めることで、この問題を防ぎます。

### 基本ルールは 1 つだけ

> **内側の層は外側の層を知ってはいけない。**

```
[外側] app → features → application → domain [内側]
              features → infrastructure → domain
              依存の向き（外→内のみ）
```

- **内側**（`domain`）… ビジネスのルール（「レシピには必ず材料が必要」など）。変わりにくい
- **外側**（`app`, `infrastructure`）… DB・UI・フレームワークなどの「道具」。取り替えることがある

道具は取り替えることがありますが、ビジネスのルールは変わりにくい。  
だから**ルール（内側）は道具（外側）を知らないでおく**と、道具を取り替えてもルール側を触らなくて済みます。

### 各層を料理に例えると（このアプリはレシピアプリなので！）

| 層 | 料理の例え | このプロジェクト |
|---|----------|--------------|
| `domain` | メニューの定義と、仕入れの書式 | 型、契約、純粋な規則 |
| `infrastructure` | 実際の仕入れ先（Supabase） | 契約の実装 |
| `application` | 複数の工程をまとめた調理手順 | 複数段の操作だけ |
| `features` | フロアと、注文を厨房に通す人 | 画面部品と Server Actions |
| `app` | 席案内 | page / layout / route だけ |

### よく出てくる言葉の補足

| 言葉 | 意味 |
|-----|-----|
| **インターフェース（契約）** | 「こういうことができる何かを用意してください」という TypeScript の型定義。実装は持たない |
| **依存する（依存している）** | `import` していること。`import { X } from '...'` と書いたら依存している状態 |
| **依存性の逆転** | application は infrastructure を import せず、契約だけを知る。実装は features の actions か画面入口が deps で渡す |
| **オーケストレーション** | 複数の処理を組み合わせて 1 つの機能にすること（application の役割） |
| **deps（依存）** | application が必要とする操作をオブジェクトにまとめたもの。features の actions か `*-screen.tsx` で組み立てて渡す |

---

## 1. クリーンアーキテクチャの前提

### 1.1 依存の向き（依存性のルール）

**依存は常に内側向き**である。

- 外側の層は内側の層を「呼ぶ」「import する」ことができる。
- **内側の層は外側の層を import してはいけない。**

```
    外側 ──────────────────────────────────────────
           │
           │  依存してよい（外→内）
           ▼
    内側 ──────────────────────────────────────────
```

内側ほど「ビジネスルールやドメイン」に近く、外側ほど「DB・API・UI」に近い。  
内側が外側に依存すると、技術の差し替えやテストがしづらくなるため、このルールを守る。

### 1.2 本プロジェクトでの層の対応（外側 → 内側）

| 層（外側→内側） | 役割 | 本プロジェクトのディレクトリ |
|------------------|------|-----------------------------|
| フレームワーク・ドライバ | UI、HTTP、DB クライアント | Next.js（App Router）、`src/lib/`（Supabase 等） |
| 入口 | page / layout / route。中身は features に渡す | `src/app/` |
| インターフェースアダプタ | 画面、Server Actions、永続化の実装 | `src/features/`、`src/infrastructure/` |
| アプリケーション | 複数段の操作だけ | `src/application/` |
| エンティティ・ドメイン | 型、契約、純粋な規則 | `src/domain/{recipe,family,profile,auth}/` |

- **domain** … 最内層。Next.js も Supabase も import しない。  
- **application** … domain に依存する。infrastructure は import せず、deps で受け取る。  
- **infrastructure** … domain の契約を実装する。application の deps 型は import してよい。features と app は import しない。  
- **features** … 画面部品は infrastructure と Supabase を import しない。組み立てるのは `actions/` と `*-screen.tsx` / `*-shell.tsx` だけ。  
- **app** … page と layout は features を呼ぶ。infrastructure も application も import しない。route（`route.ts`）は HTTP の端なので Supabase を呼んでよい。

---

## 2. ディレクトリ構成と「何をどこで呼ぶか」

### 2.1 ディレクトリ一覧と責務

```
src/
├── app/                    # page / layout / route だけ
├── features/               # 画面部品、Server Actions、画面入口
│   └── {recipe,family,auth,profile,landing,shell}/
├── application/            # 複数段の操作
├── domain/                 # 型、契約、純粋な規則（関心事ごと）
│   └── {recipe,family,profile,auth}/
├── infrastructure/         # Supabase・Storage の実装
├── components/ui/          # shadcn/ui
├── lib/                    # Supabase クライアントと cn
├── types/
├── utils/
└── constants/
```

決定の全文とトレードオフは [ADR 017](../../04_decisions/017-src-directory-layout.md)。

### 2.2 依存関係の図（誰が誰を import してよいか）

```mermaid
flowchart TB
    subgraph outer["外側"]
        app["app/"]
        features["features/"]
        infrastructure["infrastructure/"]
    end

    subgraph middle["中間"]
        application["application/"]
    end

    subgraph inner["内側"]
        domain["domain/"]
    end

    subgraph shared["共有"]
        lib["lib/"]
    end

    app --> features
    features --> application
    features --> infrastructure
    features --> domain
    application --> domain
    infrastructure --> domain
    infrastructure --> lib
    infrastructure --> application

    style inner fill:#e8f5e9
    style middle fill:#e3f2fd
    style outer fill:#fff3e0
```

- **domain** … 他層も Next.js も import しない。  
- **application** … domain と types / utils / constants に依存する。infrastructure と Next.js は import しない。  
- **infrastructure** … domain と lib に依存する。deps の型は application から import してよい。features と app は import しない。  
- **features の components** … domain の型と、同じ機能の actions と、`@/lib/utils` を import してよい。infrastructure と Supabase は import しない。  
- **features の actions と画面入口** … infrastructure を組み立て、application に deps として渡す。  
- **app の page / layout** … features を呼ぶ。infrastructure と application は import しない。

## 3. 処理の流れ（何をどこで呼ぶか）

図の中の古い呼び方は、次のディレクトリに読み替える。

| 図の名前 | 今の置き場所 |
| --- | --- |
| presentation | `src/features/*/components` |
| app の Action | `src/features/*/actions` |
| usecase | `src/application` |
| domain/models と domain/repositories | `src/domain/{関心事}` |

### 3.1 認証フロー（サインアップ）— app 層で impl を渡すパターン

usecase はリポジトリの**インターフェース**だけに依存し、**実装は app 層で組み立てて渡す**。

```mermaid
sequenceDiagram
    participant User
    participant Page as app/(auth)/signup/page
    participant Form as presentation/signup-form
    participant Action as app/(auth)/signup/signup.action
    participant UseCase as usecase/auth/signup-usecase
    participant RepoInterface as domain/repositories
    participant RepoImpl as infrastructure/auth-repository-impl
    participant Lib as lib/supabase

    User->>Page: アクセス
    Page->>Form: フォーム表示
    User->>Form: 入力・送信
    Form->>Action: signupAction(formData)

    Note over Action: infrastructure の signup を deps にまとめる
    Action->>UseCase: signupUsecase({ email, password }, { signup })
    UseCase->>UseCase: バリデーション(utils/validation)
    UseCase->>RepoInterface: deps.signup(input)
    Note over UseCase,RepoImpl: 実体は Action が deps として渡した RepoImpl の関数
    RepoImpl->>Lib: supabase.auth.signUp(...)
    Lib-->>RepoImpl: 結果
    RepoImpl-->>UseCase: User
    UseCase-->>Action: SignupResult

    Action->>Action: redirect or エラー整形(infrastructure/utils)
    Action-->>Form: SignupResult
```

- **app（Action）** … Action 内で infrastructure の `signup` を import し、`deps` にまとめて `signupUsecase` に渡す。usecase は「契約」だけを知っている。  
- **usecase** … `SignupDeps` の**型（契約）**だけを知っており、`deps.signup(input)` を呼ぶ。infra を import していない。  
- **infrastructure** … `AuthRepository` の契約に沿った関数を実装し、`lib/supabase` を呼ぶ。

### 3.2 レシピ作成フロー — deps パターンの呼び出し関係

`create-recipe-usecase.ts` は**関数の引数で deps を受け取る**形で実装されており、usecase は infrastructure を直接 import しない。  
app 層が各リポジトリの実装を deps オブジェクトにまとめて usecase に渡す。

```mermaid
sequenceDiagram
    participant Action as app/recipe/new/action
    participant UseCase as usecase/recipe/create-recipe-usecase
    participant RepoInterface as domain/repositories（契約）
    participant RecipeImpl as infrastructure/recipe-repository-impl
    participant IngredientImpl as infrastructure/ingredient-repository-impl
    participant InstructionImpl as infrastructure/instruction-repository-impl
    participant DB as lib/supabase

    Note over Action: deps で各 impl を組み立て usecase に渡す
    Action->>UseCase: createRecipeUsecase(input, deps)
    UseCase->>RepoInterface: deps.createRecipe(input)
    Note over UseCase,RecipeImpl: 実体は Action が deps として渡した impl
    RecipeImpl->>DB: recipes INSERT
    DB-->>RecipeImpl: recipe
    RecipeImpl-->>UseCase: Recipe
    UseCase->>RepoInterface: deps.saveIngredients(recipe.id, input.ingredients)
    IngredientImpl->>DB: ingredients INSERT
    DB-->>IngredientImpl: ok
    IngredientImpl-->>UseCase: void
    UseCase->>RepoInterface: deps.saveInstructions(recipe.id, input.instructions)
    InstructionImpl->>DB: instructions INSERT
    DB-->>InstructionImpl: ok
    InstructionImpl-->>UseCase: void
    UseCase-->>Action: Recipe
```

- **app（Action）** … 各リポジトリの実装（`createRecipe`, `saveIngredients`, `saveInstructions`）を deps にまとめて `createRecipeUsecase` に渡す。  
- **usecase** … `deps.createRecipe` / `deps.saveIngredients` / `deps.saveInstructions` という**関数の型（契約）**だけを知っており、infra を import しない。  
- **infrastructure** … 各リポジトリ実装関数が INSERT を実行。これらは action が deps として渡している。

### 3.3 一覧：どこから何を呼ぶか

| 呼び出す側 | 呼んでもよいもの | 呼んではいけないもの |
|------------|------------------|------------------------|
| **app/** | usecase, infrastructure, lib, types, utils | （最外層のため制限は主に「ビジネスロジックを書かない」など） |
| **presentation/** | app（Action 等）, types, **`@/lib/utils`**（`cn` 等） | usecase, infrastructure、その他の **`@/lib`**、domain の**値 import**（**`import type` のみ可**） |
| **usecase/** | domain/models, domain/repositories（インターフェースのみ）, types, utils, constants | infrastructure（実装）, app, presentation |
| **infrastructure/** | domain/models, domain/repositories, lib | usecase, app, presentation |
| **domain/repositories/** | domain/models, 同ディレクトリ内の型 | 上記以外のすべて（infra, usecase, app, lib 等） |
| **domain/models/** | 同ディレクトリ内の型のみ | 上記以外のすべて |

---

## 4. CRUD サンプルケース

CRUD の呼び出しは **参照（Read）** と **作成・更新・削除（CUD）** でパターンが分かれる。

- **参照** … 1 本の流れで「リポジトリの get/find を呼んで返す」だけ。副作用がない。
- **作成・更新・削除** … リポジトリの create / update / save / delete を呼び、データを変更する。作成は複数リポジトリを順に呼ぶケースがある。

**図について（依存関係の補足）**  
以下のシーケンス図では、usecase から「Repo」を呼ぶように描いているが、**usecase が依存しているのはリポジトリのインターフェース（契約）だけ**である。**impl（infrastructure の実装）は action が組み立てて usecase に渡す**ため、usecase は impl を import しない。図中で「実体は impl」と書いているのは「実行時に動くコードは infrastructure の実装」という意味で、**依存の向き**は usecase → domain の契約のみである。

以下はすべて **action → usecase → リポジトリ（インターフェース経由。実体は action が deps として渡した impl）** の形で、action は usecase だけを呼び出す前提で描いている。

### 4.1 参照（Read）— レシピ 1 件取得

**流れ**: presentation が action を呼ぶ → action が usecase を呼ぶ → usecase がリポジトリの `getRecipeById` を 1 回呼んで結果を返す。

```mermaid
sequenceDiagram
    participant Form as presentation
    participant Action as app/recipe/[id]/action
    participant UseCase as usecase/get-recipe-usecase
    participant Repo as リポジトリ（契約）<br/>実体は action が deps として渡した impl
    participant DB as lib/supabase

    Form->>Action: getRecipeAction(recipeId)
    Note over Action: usecase に deps を渡す
    Action->>UseCase: getRecipeById(recipeId)
    UseCase->>Repo: getRecipeById(recipeId)
    Note over UseCase,Repo: usecase は契約にのみ依存
    Repo->>DB: from('recipes').select()...
    DB-->>Repo: data
    Repo-->>UseCase: Recipe
    UseCase-->>Action: Recipe
    Action-->>Form: Recipe or error
```

- **action** … usecase を呼ぶ前に、リポジトリの**実装（impl）**を deps として組み立てて usecase に渡す。usecase は「契約」だけを知っている。
- **usecase** … `getRecipeById(recipeId)` を**リポジトリのインターフェース**に委譲する。impl は import しない。
- **infra** … リポジトリの**実装**が `getRecipeById` で Supabase から SELECT する。action がこの実装を deps として usecase に渡している。

一覧取得（`findRecipesByAuthorId` など）も同じパターンで、usecase がリポジトリの find 系を 1 回呼んで返す。

---

### 4.2 作成（Create）— レシピ作成

**流れ**: 親エンティティ（レシピ）を作成したあと、子（材料・手順）を保存するなど、**複数リポジトリを順に呼ぶ**。

```mermaid
sequenceDiagram
    participant Form as presentation
    participant Action as app/recipe/new/action
    participant UseCase as usecase/create-recipe-usecase
    participant RecipeRepo as レシピリポジトリ（契約）<br/>実体は impl
    participant IngredientRepo as 材料リポジトリ（契約）<br/>実体は impl
    participant InstructionRepo as 手順リポジトリ（契約）<br/>実体は impl
    participant DB as lib/supabase

    Form->>Action: createRecipeAction(formData)
    Note over Action: deps で各 repo の impl を組み立て
    Action->>UseCase: createRecipe(input)
    UseCase->>RecipeRepo: createRecipe(input)
    Note over UseCase,RecipeRepo: usecase は契約にのみ依存
    RecipeRepo->>DB: recipes INSERT
    DB-->>RecipeRepo: recipe
    RecipeRepo-->>UseCase: Recipe

    UseCase->>IngredientRepo: saveIngredients(recipe.id, input.ingredients)
    IngredientRepo->>DB: ingredients INSERT
    DB-->>IngredientRepo: ok
    IngredientRepo-->>UseCase: void

    UseCase->>InstructionRepo: saveInstructions(recipe.id, input.instructions)
    InstructionRepo->>DB: instructions INSERT
    DB-->>InstructionRepo: ok
    InstructionRepo-->>UseCase: void

    UseCase-->>Action: Recipe
    Action-->>Form: Recipe or redirect
```

- **action** … usecase に「createRecipe 用の deps」（各リポジトリの**実装**）を渡してから `createRecipe(input)` を呼ぶ。usecase は契約だけに依存する。
- **usecase** … 1) createRecipe、2) saveIngredients、3) saveInstructions の順で**リポジトリのインターフェース**を呼ぶ。impl は import しない。
- **infra** … 各リポジトリの実装が INSERT を実行。これらは action が deps として usecase に渡している。

---

### 4.3 更新（Update）— レシピ更新

**流れ**: リポジトリの `updateRecipe` を 1 回呼ぶ。子（材料・手順）を「全削除してから再挿入」する場合は、usecase 内で `saveIngredients` / `saveInstructions` を追加で呼ぶパターンになる。

```mermaid
sequenceDiagram
    participant Form as presentation
    participant Action as app/recipe/[id]/edit/action
    participant UseCase as usecase/update-recipe-usecase
    participant Repo as リポジトリ（契約）<br/>実体は action が deps として渡した impl
    participant DB as lib/supabase

    Form->>Action: updateRecipeAction(recipeId, formData)
    Note over Action: usecase に deps を渡す
    Action->>UseCase: updateRecipe(recipeId, input)
    UseCase->>UseCase: バリデーション等
    UseCase->>Repo: updateRecipe(recipeId, input)
    Note over UseCase,Repo: usecase は契約にのみ依存
    Repo->>DB: recipes UPDATE
    DB-->>Repo: recipe
    Repo-->>UseCase: Recipe
    UseCase-->>Action: Recipe
    Action-->>Form: Recipe or error
```

- **action** … usecase に deps としてリポジトリの**実装**を渡してから `updateRecipe` を呼ぶ。
- **usecase** … 必要ならバリデーションをしたあと、**リポジトリのインターフェース**の `updateRecipe` に委譲。impl には依存しない。
- **infra** … `updateRecipe` の実装で UPDATE を実行。

---

### 4.4 削除（Delete）— レシピ削除

**流れ**: リポジトリの `deleteRecipe`（または `deleteRecipeById`）を 1 回呼ぶ。関連データを先に消す必要がある場合は、usecase 内で子用の delete を先に呼ぶ。

```mermaid
sequenceDiagram
    participant Form as presentation
    participant Action as app/recipe/[id]/action
    participant UseCase as usecase/delete-recipe-usecase
    participant Repo as リポジトリ（契約）<br/>実体は action が deps として渡した impl
    participant DB as lib/supabase

    Form->>Action: deleteRecipeAction(recipeId)
    Note over Action: usecase に deps を渡す
    Action->>UseCase: deleteRecipe(recipeId)
    UseCase->>UseCase: 権限チェック等
    UseCase->>Repo: deleteRecipe(recipeId)
    Note over UseCase,Repo: usecase は契約にのみ依存
    Repo->>DB: recipes DELETE (または CASCADE)
    DB-->>Repo: ok
    Repo-->>UseCase: void
    UseCase-->>Action: void
    Action-->>Form: redirect or error
```

- **action** … usecase に deps としてリポジトリの**実装**を渡してから `deleteRecipe` を呼ぶ。
- **usecase** … 権限や削除可能条件を確認したあと、**リポジトリのインターフェース**の `deleteRecipe` に委譲。impl には依存しない。
- **infra** … `deleteRecipe` の実装で DELETE を実行（関連テーブルは CASCADE または usecase で明示的に delete を呼ぶ）。

---

### 4.5 CRUD 別の整理

| 操作 | 呼び出しの特徴 | リポジトリの例 |
|------|----------------|----------------|
| **参照（R）** | usecase が get/find を 1 回呼んで返す | `getRecipeById`, `findRecipesByAuthorId` |
| **作成（C）** | usecase が create のあと save 系を順に呼ぶことがある | `createRecipe` → `saveIngredients` → `saveInstructions` |
| **更新（U）** | usecase が update を 1 回（必要なら save を追加） | `updateRecipe`, 必要に応じて `saveIngredients` 等 |
| **削除（D）** | usecase が delete を 1 回（関連があれば先に子を delete） | `deleteRecipe`, `deleteIngredientsByRecipeId` 等 |

---

## 5. まとめ

- **依存の向き** … 内側（domain）は外側に依存しない。application は domain と契約にだけ依存し、infrastructure は import しない。実装は features の actions か画面入口が deps として渡す。  
- **何をどこで呼ぶか** … 上記の図と表を基準にする。3 節の古い図は、節の先頭の読み替え表で今のディレクトリに対応する。  
- **認証とレシピ作成** … application が deps の型を引数で受け取り、features の action が各実装を渡す。

各ディレクトリの README:

- `src/domain/_README.md`
- `src/domain/repository-contracts.md`
- `src/application/_README.md`
- `src/infrastructure/_README.md`
