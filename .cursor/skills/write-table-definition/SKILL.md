---
name: write-table-definition
description: Creates or updates a table definition under docs/07_テーブル設計/tables. Use when adding or editing a table definition, or when write-design changes one.
---

# テーブル定義を書く

`docs/07_テーブル設計/tables/{name}.md` は、できたあとの形だけを書く。削除する、これまで、今回変えない、といった経緯は書かない。

新規は `docs/07_テーブル設計/tables/_template.md` をコピーし、同ディレクトリの `README.md` の一覧に 1 行足す。章立ては README のフォーマット。

各テーブル定義書の先頭フロントマターには `aside: false` と `pageClass: table-doc-page` を付けてワイド表示にする。

RLS は `<RlsTable>` と `<RlsRow operation="SELECT|INSERT|UPDATE|DELETE">` を使い、3 列（種別 / 許可条件 / SQL）で書く。

- **`#condition` スロット**: 許可対象だけを簡潔な日本語の箇条書きで書く（ポリシーが無い・拒否する操作は「許可しない」のみ）。DB 関数経由の運用や CASCADE 削除などの補足はここには書かず、`## 設計上の補足` に書く
- **`#sql` スロット**: Supabase Studio 形式（`alter policy "..." on "public"."..." to public using (...)` / `with check (...)`）の SQL コードブロックを記載する（ポリシーが無い操作は `#sql` スロットを省略）。マイグレーションで RLS を変更したときは、対応する `tables/{name}.md` の SQL と許可条件も同時に最新化する

- 自明な前提は書かない（RLS が通常セッションに効くことは自明のため、「クライアントからの〜」「通常セッションからの〜」とは書かず、特権経路だけ「シード・マイグレーション・サービスロールのみで管理する」のように書く）

関数があるときは、テンプレートの章のあとに、名前・引数・戻り・内容だけを書く。
