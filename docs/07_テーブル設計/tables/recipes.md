---
aside: false
pageClass: table-doc-page
---

# recipes テーブル

## 概要

レシピの基本情報（タイトル・説明・サムネイル参照・人数・調理時間・公開状態）を管理する。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 説明 |
| --- | --- | --- | --- | --- |
| id | uuid | NO | gen_random_uuid() | レシピ ID |
| title | text | NO | - | レシピ名 |
| description | text | YES | NULL | 説明 |
| thumbnail_url | text | YES | NULL | サムネイル（Supabase Storage パス） |
| serving_count | integer | NO | - | 何人前 |
| preparation_time_minutes | integer | NO | - | 調理時間（分） |
| is_draft | boolean | NO | true | 下書きなら true（作者のみ操作） |
| author_id | uuid | NO | - | 作成者（auth.users.id） |
| created_at | timestamptz | NO | now() | 作成日時 |
| updated_at | timestamptz | NO | now() | 更新日時（トリガーで自動更新） |

## 主キー

- `id`

## 外部キー

- `author_id` → `auth.users(id)` ON DELETE CASCADE

## インデックス

- `(author_id, is_draft)` — 自分のレシピ・下書き一覧

## 制約

- `serving_count > 0`
- `preparation_time_minutes > 0`

## RLS

<RlsTable>
<RlsRow operation="SELECT">
<template #condition>

- 自分が作成したレシピ（下書き含む）
- 同じ家族メンバーが作成した公開レシピ

</template>
<template #sql>

```sql
alter policy "authors can select own recipes"
on "public"."recipes"
to public
using (
  (author_id = auth.uid())
);

alter policy "family members can select published recipes"
on "public"."recipes"
to public
using (
  (is_draft = false)
  and exists (
    select 1
    from family_members fm_self
    join family_members fm_a on fm_self.family_id = fm_a.family_id
    where fm_self.user_id = auth.uid()
      and fm_a.user_id = recipes.author_id
  )
);
```

</template>
</RlsRow>
<RlsRow operation="INSERT">
<template #condition>

- 作成者が本人のレシピ

</template>
<template #sql>

```sql
alter policy "authenticated users can insert recipes"
on "public"."recipes"
to public
with check (
  (author_id = auth.uid())
);
```

</template>
</RlsRow>
<RlsRow operation="UPDATE">
<template #condition>

- 作成者本人

</template>
<template #sql>

```sql
alter policy "authors can update own recipes"
on "public"."recipes"
to public
using (
  (author_id = auth.uid())
);
```

</template>
</RlsRow>
<RlsRow operation="DELETE">
<template #condition>

- 作成者本人

</template>
<template #sql>

```sql
alter policy "authors can delete own recipes"
on "public"."recipes"
to public
using (
  (author_id = auth.uid())
);
```

</template>
</RlsRow>
</RlsTable>

## 設計上の補足

材料・手順・カテゴリは子テーブルで管理し、更新時は RPC `update_recipe_with_relations` で本体とまとめて置き換える。画像本体は Storage に保存し、本テーブルにはパスのみ保持する。
