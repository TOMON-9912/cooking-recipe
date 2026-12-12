# ドメイン概要

このアプリの中心は **レシピ** と **家族（共有単位）** です。ユーザーは Supabase Auth 上の **profiles** と紐づき、1 ユーザーが 1 家族に所属するモデルを前提にしています。

## ドキュメント

| トピック | 説明 |
| --- | --- |
| [設計書の書き方](../../98_リファレンス/domain-writing-guide.md) | 章立ての意図。新規は `docs/01_システム構成/domain/_template.md` をコピーする |
| [recipe.md](./recipe.md) | レシピ（現行は概要のみ。テンプレートに合わせて拡充する） |
| [user.md](./user.md) | ユーザー（同上） |
| [family.md](./family.md) | 家族グループと所属 |
| [favorite.md](./favorite.md) | お気に入り |

永続化の詳細は [テーブル定義](../../06_テーブル設計/tables/README.md)、画面の見た目は [UIデザイン](../../05_UIデザイン/README.md) を参照してください。
