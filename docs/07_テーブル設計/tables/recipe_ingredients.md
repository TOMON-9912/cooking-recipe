---
aside: false
pageClass: table-doc-page
---

# recipe_ingredients テーブル

## 概要

レシピに紐づく材料行（分量・単位・表示順）。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 説明 |
| --- | --- | --- | --- | --- |
| id | uuid | NO | gen_random_uuid() | 行 ID |
| recipe_id | uuid | NO | - | レシピ ID |
| ingredient_id | uuid | YES | NULL | 材料マスター（任意） |
| name | text | NO | - | 表示用材料名 |
| quantity_display | text | NO | - | 分量の表示文字列 |
| quantity_value | numeric | YES | NULL | 数値分量（任意） |
| unit | text | NO | - | 単位 |
| note | text | YES | NULL | 補足 |
| order_position | integer | NO | - | 表示順（1 始まり） |
| created_at | timestamptz | NO | now() | 作成日時 |

## 主キー

- `id`

## 外部キー

- `recipe_id` → `recipes(id)` ON DELETE CASCADE
- `ingredient_id` → `ingredients(id)` ON DELETE SET NULL

## インデックス

- `(recipe_id, order_position)`
- `ingredient_id`

## 制約

- `order_position > 0`

## RLS

<RlsTable>
<RlsRow operation="SELECT">
<template #condition>

- 閲覧可能なレシピの材料

</template>
<template #sql>

```sql
alter policy "users can select accessible recipe ingredients"
on "public"."recipe_ingredients"
to public
using (
  exists (
    select 1
    from accessible_recipe_ids
    where id = recipe_ingredients.recipe_id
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
alter policy "authors can insert recipe ingredients"
on "public"."recipe_ingredients"
to public
with check (
  exists (
    select 1
    from recipes r
    where r.id = recipe_ingredients.recipe_id
      and r.author_id = auth.uid()
  )
);
```

</template>
</RlsRow>
<RlsRow operation="UPDATE">
<template #condition>

- 対象レシピの作成者本人

</template>
<template #sql>

```sql
alter policy "authors can update own recipe ingredients"
on "public"."recipe_ingredients"
to public
using (
  exists (
    select 1
    from recipes r
    where r.id = recipe_ingredients.recipe_id
      and r.author_id = auth.uid()
  )
);
```

</template>
</RlsRow>
<RlsRow operation="DELETE">
<template #condition>

- 対象レシピの作成者本人

</template>
<template #sql>

```sql
alter policy "authors can delete own recipe ingredients"
on "public"."recipe_ingredients"
to public
using (
  exists (
    select 1
    from recipes r
    where r.id = recipe_ingredients.recipe_id
      and r.author_id = auth.uid()
  )
);
```

</template>
</RlsRow>
</RlsTable>

## 設計上の補足

一覧・詳細の取得は RLS 付き SELECT。編集時は作者本人のみ DB 上も更新可能。
