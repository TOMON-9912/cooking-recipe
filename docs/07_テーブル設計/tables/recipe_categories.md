---
aside: false
pageClass: table-doc-page
---

# recipe_categories テーブル

## 概要

レシピとカテゴリの中間テーブル（多対多）。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 説明 |
| --- | --- | --- | --- | --- |
| recipe_id | uuid | NO | - | レシピ ID |
| category_id | uuid | NO | - | カテゴリ ID |
| created_at | timestamptz | NO | now() | 紐付け日時 |

## 主キー

- `(recipe_id, category_id)`

## 外部キー

- `recipe_id` → `recipes(id)` ON DELETE CASCADE
- `category_id` → `categories(id)` ON DELETE CASCADE

## インデックス

- `category_id` — カテゴリからの逆引き

## 制約

- 同一レシピに同一カテゴリは 1 行のみ（複合 PK）

## RLS

<RlsTable>
<RlsRow operation="SELECT">
<template #condition>

- 閲覧可能なレシピの紐付け

</template>
<template #sql>

```sql
alter policy "users can select accessible recipe categories"
on "public"."recipe_categories"
to public
using (
  exists (
    select 1
    from accessible_recipe_ids
    where id = recipe_categories.recipe_id
  )
);
```

</template>
</RlsRow>
<RlsRow operation="INSERT">
<template #condition>

- 対象レシピの作成者本人

</template>
<template #sql>

```sql
alter policy "authors can insert recipe categories"
on "public"."recipe_categories"
to public
with check (
  exists (
    select 1
    from recipes r
    where r.id = recipe_categories.recipe_id
      and r.author_id = auth.uid()
  )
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

- 対象レシピの作成者本人

</template>
<template #sql>

```sql
alter policy "authors can delete own recipe categories"
on "public"."recipe_categories"
to public
using (
  exists (
    select 1
    from recipes r
    where r.id = recipe_categories.recipe_id
      and r.author_id = auth.uid()
  )
);
```

</template>
</RlsRow>
</RlsTable>

## 設計上の補足

更新は DELETE + INSERT または RPC 経由の一括置換で行う。
