---
aside: false
pageClass: table-doc-page
---

# ingredients テーブル

## 概要

材料マスター。`recipe_ingredients.ingredient_id` と任意で紐づけ、将来の材料検索・表記ゆれ統合に使う。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 説明 |
| --- | --- | --- | --- | --- |
| id | uuid | NO | gen_random_uuid() | 材料 ID |
| name | text | NO | - | 表示名 |
| normalized_name | text | NO | - | 検索・突合用（正規化済み文字列） |
| created_at | timestamptz | NO | now() | 作成日時 |

## 主キー

- `id`

## 外部キー

- なし

## インデックス

- `normalized_name` UNIQUE

## 制約

- 同一 `normalized_name` の重複登録不可

## RLS

<RlsTable>
<RlsRow operation="SELECT">
<template #condition>

- ログイン済みユーザー

</template>
<template #sql>

```sql
alter policy "authenticated users can select ingredients"
on "public"."ingredients"
to public
using (
  (auth.uid() IS NOT NULL)
);
```

</template>
</RlsRow>
<RlsRow operation="INSERT">
<template #condition>

- 許可しない

</template>
<template #sql>

```sql
alter policy "no direct insert on ingredients"
on "public"."ingredients"
to public
with check (
  false
);
```

</template>
</RlsRow>
<RlsRow operation="UPDATE">
<template #condition>

- 許可しない

</template>
<template #sql>

```sql
alter policy "no direct update on ingredients"
on "public"."ingredients"
to public
using (
  false
);
```

</template>
</RlsRow>
<RlsRow operation="DELETE">
<template #condition>

- 許可しない

</template>
<template #sql>

```sql
alter policy "no direct delete on ingredients"
on "public"."ingredients"
to public
using (
  false
);
```

</template>
</RlsRow>
</RlsTable>

## 設計上の補足

- レシピ上の表示名は `recipe_ingredients.name` に保持し、マスター未紐づけでもレシピ登録できる
- INSERT / UPDATE / DELETE はサービスロール（サーバー側での正規化登録）・マイグレーションのみで管理する
