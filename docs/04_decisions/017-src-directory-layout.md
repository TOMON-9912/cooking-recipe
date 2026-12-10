# ADR 017: `src` 配下のディレクトリ構成の見直し

## 背景・目的

新しいコードを置く場所が、ファイルを見ただけでは決まりません。依存は内側だけにし、Next.js を import するファイルはルート用の `app` と、機能ごとの `features` に限る。純粋な規則と複数回の調整は、その外に置く。

利用者から見た動き、データベース、`src/components/ui`（Next.js を import しない共通部品）は変えません。

単体テストは古典学派へ寄せます。見るのは戻り値、エラー、保存後の状態です。`domain` はモックなし、`application` はインメモリの入れ物、保存と RLS は `infrastructure` の実 DB テストです。Server Action は業務ルールのテストの置き場にしません。

## 現状

```text
src/
├── app/                          # ページ、Server Action
│   ├── (auth)/
│   ├── recipe/
│   └── family/
├── presentation/                 # 画面。next/image などもここ
├── usecase/                      # 規則も、1回渡すだけもここ
├── domain/                       # 型
├── infrastructure/               # Supabase、Storage
└── components/
    └── ui/
```

## 決定内容

次の形で進める。

```text
src/
├── app/                              # ルーティング専用。page.tsx / layout.tsx / route.ts のみ
│   ├── (auth)/login/page.tsx         #   features/auth を呼ぶだけ
│   ├── family/page.tsx               #   features/family を呼ぶだけ
│   ├── recipe/[id]/page.tsx          #   features/recipe を呼ぶだけ
│   └── top/page.tsx
│
├── features/                         # Next.js に触る機能単位。UI と Server Action
│   ├── recipe/
│   │   ├── actions/                  #   'use server'。FormData、revalidatePath、redirect
│   │   │   ├── create-recipe.action.ts
│   │   │   └── get-recipe.action.ts  #   分岐も複数回の保存もない操作は、ここから infrastructure を直接呼ぶ
│   │   ├── components/
│   │   │   ├── RecipeDetailView.tsx  #   Server Component。'use client' なし
│   │   │   └── RecipeForm.client.tsx #   Client Component。先頭の 'use client' は残す
│   │   └── form-mapping.ts           #   フォームの値と domain の入力の変換、画面向けの文言
│   ├── family/
│   │   ├── actions/
│   │   ├── components/
│   │   └── messages.ts
│   ├── auth/
│   └── profile/
│
├── domain/                           # 最内層。Next.js も Supabase も import しない
│   ├── recipe/                       #   models/ と repositories/ には分けない
│   │   ├── recipe.ts                 #   型と純粋な規則
│   │   └── recipe.test.ts            #   モックなし
│   ├── family/
│   │   ├── family.ts
│   │   ├── family-invite.ts          #   メールの正規化、期限、人数上限
│   │   └── family-invite.test.ts
│   └── profile/
│
├── application/                      # 複数ステップの調整だけ。旧 usecase の一部
│   ├── recipe/
│   │   ├── create-recipe.ts          #   複数テーブルの保存。deps を受け取る
│   │   ├── create-recipe.test.ts     #   インメモリの入れ物で、保存後の状態を見る
│   │   ├── update-recipe.ts
│   │   └── toggle-favorite.ts        #   取得のあと追加か削除。1回の保存ではない
│   └── family/
│       ├── create-family-invite.ts   #   オーナー確認と招待の発行
│       └── get-family-overview.ts    #   家族とメンバーの組み立て
│
├── infrastructure/                   # Supabase と Storage
│   ├── recipe/                       #   *.db.test.ts を隣に置く
│   ├── family/
│   └── auth/
│
├── components/ui/                    # shadcn/ui。現行のまま
└── lib/                              # cn。Supabase クライアントは infrastructure だけが import する
```

`application` に置かないのは、レシピ1件の取得や検索のように、渡して返すだけの操作です。家族名が空なら拒否する、といった規則そのものは `domain` に置き、Server Action はそれを呼んでから1回保存します。

依存の向きは次だけにします。

```text
app → features → application → domain
                 features → infrastructure → domain
```

`domain` と `application` は `next` も `features` も import しません。`features/components` は `infrastructure` を import しません。Supabase を呼ぶのは `features/*/actions` だけです。呼び出す関数の型は `application` の deps に置きます。`infrastructure` はその型を実装するので、`application` に依存してよいです。`domain` にはリポジトリのディレクトリを作りません。

## トレードオフ

この形で払う代償は、次のとおりです。

- **1つの機能が複数の木に分かれる。** レシピの画面と Action は `features/recipe`、規則は `domain/recipe`、複数回の保存は `application/recipe`、Supabase は `infrastructure/recipe`、URL は `app` です。画面から保存までを1つのディレクトリでは追えません。
- **URL と画面が隣り合わない。** `page.tsx` は `features` を呼ぶだけなので、表示の中身は import 先を開きます。ルートを開いただけでは、その画面の部品は出てきません。
- **1回か複数回かの判断が残る。** お気に入りの切り替えは、見た目は1操作でも取得のあと追加か削除です。ここを Action に落とすと、分岐が Server Action に入り、古典学派のテストから外れます。基準を誤るたびに、同じ迷いが起きます。
- **保存の契約が `domain` の外に出る。** リポジトリのディレクトリを作らないため、deps の型は `application` に置きます。`infrastructure` は `domain` ではなく `application` に依存します。`domain` は純粋に保てますが、保存の形を変えるときは `application` の型も直します。
- **画面と Supabase の距離が近い。** `features/recipe/components` と `actions` が同じ機能ディレクトリにあります。画面から `infrastructure` や Supabase クライアントを import する抜け道が短いです。上の依存を lint で止めない限り、境界は崩れます。
- **組み立て忘れは単体テストに出ない。** 空の名前を拒否する規則は `domain` のテストで守れます。Server Action がその関数を呼ばずに保存しても、`domain` のテストは通ります。配線の抜けは、Action を見るか、画面を通すテストまで下りないと分かりません。
- **クライアント境界の印が二重になる。** `.client.tsx` は木の上の印です。Next.js が境界とみなすのは、ファイル先頭の `'use client'` です。接尾辞だけではクライアントコンポーネントになりません。
- **移行の差分が大きい。** `presentation` と `usecase` の import がほぼ全部変わります。利用者から見た動きは変わりませんが、レビューで追う行数は多くなります。

## 関連

- [#86](https://github.com/TOMON-9912/cooking-recipe/issues/86)
- [ADR 001](./001-architecture.md)
- [architecture/overview.md](../02_design/architecture/overview.md)
- [architecture/data-flow.md](../02_design/architecture/data-flow.md)
- [Project structure and organization](https://nextjs.org/docs/app/getting-started/project-structure)
