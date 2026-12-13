---
aside: false
pageClass: table-doc-page
---

# profiles テーブル

## 概要

`public.profiles` は、Supabase Auth の **`auth.users`** に 1:1 で紐づく表示用プロフィール。`public` に **`users` テーブルは存在しない**（ドメイン上の「ユーザー」は Auth + 本テーブルの組み合わせ）。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 説明 |
| --- | --- | --- | --- | --- |
| id | uuid | NO | - | 主キー（= auth.users.id） |
| display_name | text | NO | - | 表示名（1〜30 文字） |
| avatar_icon | text | NO | - | アイコン識別子（許可リスト） |
| created_at | timestamptz | NO | now() | 作成日時 |
| updated_at | timestamptz | NO | now() | 更新日時 |

## 主キー

- `id`

## 外部キー

- `id` → `auth.users(id)` ON DELETE CASCADE

## インデックス

- なし（PK のみ）

## 制約

- `char_length(trim(display_name)) between 1 and 30`
- `avatar_icon` は `chef-hat`, `utensils`, `heart`, `home`, `smile`, `user`, `coffee`, `leaf` のいずれか

## RLS

<RlsTable>
<RlsRow operation="SELECT">
<template #condition>

- 本人のプロフィール
- 同じ家族メンバーのプロフィール

</template>
<template #sql>

```sql
alter policy "users can select own or same family profiles"
on "public"."profiles"
to public
using (
  (id = auth.uid()) or is_same_family(id)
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
alter policy "users can insert own profile"
on "public"."profiles"
to public
with check (
  (id = auth.uid())
);
```

</template>
</RlsRow>
<RlsRow operation="UPDATE">
<template #condition>

- 本人のみ

</template>
<template #sql>

```sql
alter policy "users can update own profile"
on "public"."profiles"
to public
using (
  (id = auth.uid())
);
```

</template>
</RlsRow>
<RlsRow operation="DELETE">
<template #condition>

- 許可しない

</template>
</RlsRow>
</RlsTable>

## 設計上の補足

- メールアドレス・パスワード・ゲスト判定などは **`auth.users`**（アプリからは Auth API）。家族内で見せる名前・アイコンだけを **`profiles`** に保持する
- DELETE ポリシーは置かず、Auth ユーザー削除時の `ON DELETE CASCADE` で削除する
