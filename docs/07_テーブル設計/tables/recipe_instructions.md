---
aside: false
pageClass: table-doc-page
---

# recipe_instructions テーブル

## 概要

レシピの調理手順（ステップ番号と説明）。`image_url` は将来の手順画像パス用に残し、現在は使わない。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 説明 |
| --- | --- | --- | --- | --- |
| id | uuid | NO | gen_random_uuid() | 手順 ID |
| recipe_id | uuid | NO | - | レシピ ID |
| step_number | integer | NO | - | ステップ番号（1 始まり） |
| description | text | NO | - | 手順本文 |
| image_url | text | YES | NULL | 手順画像の Storage パス。現在は保存しない |
| created_at | timestamptz | NO | now() | 作成日時 |

## 主キー

- `id`

## 外部キー

- `recipe_id` → `recipes(id)` ON DELETE CASCADE

## インデックス

- `(recipe_id, step_number)` UNIQUE（複合 UNIQUE によりインデックス自動作成）

## 制約

- `step_number > 0`
- 同一レシピ内で `step_number` は一意

## RLS

<RlsTable>
<RlsRow operation="SELECT">
<template #condition>

- 閲覧可能なレシピの調理手順

</template>
<template #sql>

```sql
alter policy "users can select accessible recipe instructions"
on "public"."recipe_instructions"
to public
using (
  exists (
    select 1
    from accessible_recipe_ids
    where id = recipe_instructions.recipe_id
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
alter policy "authors can insert recipe instructions"
on "public"."recipe_instructions"
to public
with check (
  exists (
    select 1
    from recipes r
    where r.id = recipe_instructions.recipe_id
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
alter policy "authors can update own recipe instructions"
on "public"."recipe_instructions"
to public
using (
  exists (
    select 1
    from recipes r
    where r.id = recipe_instructions.recipe_id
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
alter policy "authors can delete own recipe instructions"
on "public"."recipe_instructions"
to public
using (
  exists (
    select 1
    from recipes r
    where r.id = recipe_instructions.recipe_id
      and r.author_id = auth.uid()
  )
);
```

</template>
</RlsRow>
</RlsTable>

## 設計上の補足

`image_url` は削除しない（[レシピ手順の画像追加機能の削除](../../04_要件/手順画像UI削除.md) の R-02）。手順の画像ファイルは Storage に保存せず、作成・更新でもこの列へパスを書かない。レシピ本体のサムネイルは `recipes.thumbnail_url` であり、この列とは別である。
