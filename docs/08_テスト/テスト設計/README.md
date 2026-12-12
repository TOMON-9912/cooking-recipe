# テスト設計

何をどう検証するかを、操作ごとに書く。新規の操作メモは作らない。既存は [_template.md](./_template.md) の章立てに揃っている。

テスト戦略（方針・範囲）は [strategy.md](../テスト戦略.md) と [test-scope.md](../テストスコープ.md)。観点の正本は [単体テスト観点表](../単体テスト観点表.md) と [結合テスト（E2E）観点表](../結合テスト観点表.md)。ここには、操作ごとのケースだけを置く。

## 書かないこと

- 受け入れ条件（要件定義・Issue の完了条件）のコピー
- 完成したテストコード

## 一覧

| 関心事 | 操作 | ファイル |
| --- | --- | --- |
| auth | ログイン | [auth/login.md](./認証/ログイン.md) |
| auth | サインアップ | [auth/signup.md](./認証/サインアップ.md) |
| auth | ログアウト | [auth/logout.md](./認証/ログアウト.md) |
| recipes | レシピ作成 | [recipes/create-recipe.md](./レシピ/レシピ作成.md) |
| recipes | 詳細取得 | [recipes/get-recipe-detail.md](./レシピ/レシピ詳細取得.md) |
| recipes | 一覧取得 | [recipes/get-recipe-summaries.md](./レシピ/レシピ一覧取得.md) |
| recipes | 検索 | [recipes/search-recipe-summaries.md](./レシピ/レシピ検索.md) |
| recipes | お気に入り切替 | [recipes/toggle-favorite.md](./レシピ/お気に入り切替.md) |
| recipes | サムネイルアップロード | [recipes/upload-recipe-thumbnail.md](./レシピ/サムネイルアップロード.md) |

既存のうち、テスト設計がまだ無い操作（レシピ更新、家族作成、ゲストなど）は、改定するときに追加する。
