---
aside: false
pageClass: table-doc-page
---

# categories テーブル

## 概要

レシピ分類用のマスターデータ（和食・洋食など）。シード・マイグレーション・サービスロールのみで管理する。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 説明 |
| --- | --- | --- | --- | --- |
| id | uuid | NO | gen_random_uuid() | カテゴリ ID |
| name | text | NO | - | 表示名 |
| slug | text | NO | - | URL 用スラッグ（kebab-case） |
| created_at | timestamptz | NO | now() | 作成日時 |

## 主キー

- `id`

## 外部キー

- なし

## インデックス

- `slug` UNIQUE

## 制約

- `slug` は `^[a-z0-9]+(-[a-z0-9]+)*$` に一致

## RLS

<RlsTable>
<RlsRow operation="SELECT">
<template #condition>

- ログイン済みユーザー

</template>
<template #sql>

```sql
alter policy "authenticated users can select categories"
on "public"."categories"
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
alter policy "no direct insert on categories"
on "public"."categories"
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
alter policy "no direct update on categories"
on "public"."categories"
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
alter policy "no direct delete on categories"
on "public"."categories"
to public
using (
  false
);
```

</template>
</RlsRow>
</RlsTable>

## 設計上の補足

- レシピとの多対多は `recipe_categories` で表現する
- INSERT / UPDATE / DELETE はシード・マイグレーション・サービスロールのみで管理する
