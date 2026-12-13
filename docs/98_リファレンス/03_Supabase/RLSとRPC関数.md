# RLS と RPC 関数（security definer）

## 概要

「家族以外の人にレシピを見せない」「他人のレシピを勝手に書き換えさせない」といった大切なルールは、アプリ側の `if` 文だけでなく、**データベース自身（PostgreSQL の RLS と DB 関数）でも必ず守る**設計にしています。

![RLS と security definer 関数の使い分け](./_asset/rls-and-rpc-guard.svg)

## 誤解しやすいポイント：サーバーから呼んでも RLS は効く

「RLS はブラウザから直接呼ぶときの仕組みでしょ？」と誤解されがちですが、**Next.js のサーバー側から呼んだときも RLS はそのまま効きます**。

RLS が効くかどうかを決めるのは「ブラウザかサーバーか」ではなく、**「どのキー（権限）で Supabase に接続したか」**です。

| 接続方法 | RLS は効く？ | このアプリでの使われ方 |
| --- | --- | --- |
| **Publishable Key（旧 anon key）＋ユーザーセッション** | **効く**（サーバーからでも同じ） | 通常の画面表示・Server Action すべて |
| **Secret Key（旧 service_role key）** | 効かない（特権でバイパス） | ゲスト削除バッチなど、管理用の裏方処理だけ |
| **マイグレーション / シード / `security definer` 関数** | 効かない（所有者権限で実行） | テーブル作成、検証付き RPC 関数 |

## 無限ループを避けるためのヘルパー関数・ビュー

たとえば「同じ家族のメンバーを見られる」という RLS を `family_members` テーブル自身の中に素直に書くと、PostgreSQL が「`family_members` を見るために `family_members` を見て…」と無限ループを起こしてエラーになります。

これを防ぐため、次の 3 つの共通部品を用意しています（詳細: [ADR 006](../../10_ADR/006_RLSヘルパー関数.md)）。

| 名前 | 何をしてくれるか |
| --- | --- |
| `get_my_family_ids()` | 自分が所属している家族 ID の一覧を安全に返す関数 |
| `is_same_family(相手ID)` | 相手が自分と同じ家族に所属しているかを `true / false` で返す関数 |
| `accessible_recipe_ids`（ビュー） | 「自分が見てよいレシピ ID」だけを返すビュー。材料・手順・カテゴリなど子テーブルの RLS から使い回す |

## なぜ直接 INSERT できず、DB 関数（RPC）を通すテーブルがあるのか

`families`（家族グループ）や `family_invites`（家族招待）では、あえて `INSERT` の RLS ポリシーを置いていません。つまり通常セッションからの直接 `INSERT` は常に拒否されます。

### 理由：単発の INSERT チェックでは同時実行や複合ルールを守れないから

- **家族作成**: 「1 人 1 家族まで」をチェックしながら、`families` と `family_members` の 2 テーブルを同時に登録する必要がある
- **招待承認**: 2 人が同時に承認ボタンを押しても「定員 6 人」を超えないよう、家族の行を `FOR UPDATE` でロックしながら登録する必要がある

こうした処理は、検証とロックを 1 つのトランザクションにまとめた **`security definer` 関数**（`create_family`、`create_family_invite`、`approve_family_invite` 等）を唯一の窓口にしています。

::: warning `security definer` 関数を書くときの 3 つの約束
1. `set search_path = public, pg_temp` を必ず付ける（別スキーマの偽関数を呼ばせない）
2. 誰からでも呼べる `PUBLIC` 権限を外し、`authenticated`（ログイン済み）だけに実行許可を与える
3. 関数の先頭で `auth.uid()` や `is_permanent_user()`（本登録チェック）を必ず検証する
:::

## 関連ページ

- [テーブル定義一覧](../../07_テーブル設計/tables/README.md)（各テーブルで実際に動いている RLS の SQL と許可条件を確認できます）
- [ER 図](../../07_テーブル設計/ER図.md)
- [DB 結合テスト](../06_Vitest/DB結合テスト.md)
