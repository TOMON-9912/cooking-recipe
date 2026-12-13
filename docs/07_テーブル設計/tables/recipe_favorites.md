---
aside: false
pageClass: table-doc-page
---

# recipe_favorites テーブル

## 概要

ユーザーごとのお気に入りレシピ。閲覧権のあるレシピのみ UI でお気に入り可能（参照時は recipes RLS に依存）。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 説明 |
| --- | --- | --- | --- | --- |
| user_id | uuid | NO | - | ユーザー ID |
| recipe_id | uuid | NO | - | レシピ ID |
| created_at | timestamptz | NO | now() | お気に入り登録日時 |

## 主キー

- `(user_id, recipe_id)`

## 外部キー

- `user_id` → `auth.users(id)` ON DELETE CASCADE
- `recipe_id` → `recipes(id)` ON DELETE CASCADE

## インデックス

- `recipe_id` — レシピ単位の集計・逆引き

## 制約

- 同一ユーザーが同一レシピを重複登録不可（複合 PK）

## RLS

<RlsTable>
<RlsRow operation="SELECT">
<template #condition>

- 本人のお気に入りのみ

</template>
<template #sql>

```sql
alter policy "users can select own favorites"
on "public"."recipe_favorites"
to public
using (
  (user_id = auth.uid())
);
```

</template>
</RlsRow>
<RlsRow operation="INSERT">
<template #condition>

- 本人の行のみ

</template>
<template #sql>

```sql
alter policy "users can insert own favorites"
on "public"."recipe_favorites"
to public
with check (
  (user_id = auth.uid())
);
```

</template>
</RlsRow>
<RlsRow operation="UPDATE">
<template #condition>

- 許可しない

</template>
</RlsRow>
<RlsRow operation="DELETE">
<template #condition>

- 本人のお気に入りのみ

</template>
<template #sql>

```sql
alter policy "users can delete own favorites"
on "public"."recipe_favorites"
to public
using (
  (user_id = auth.uid())
);
```

</template>
</RlsRow>
</RlsTable>

## 設計上の補足

- お気に入り一覧取得時は `recipes` と JOIN し、削除済み・権限外レシピは結果から除外する
- お気に入りの ON/OFF は INSERT と DELETE で表現するため UPDATE ポリシーは置かない
