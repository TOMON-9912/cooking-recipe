---
aside: false
pageClass: table-doc-page
---

# families テーブル

## 概要

家族グループ。レシピ共有の単位（同一家族の公開レシピを相互閲覧）。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 説明 |
| --- | --- | --- | --- | --- |
| id | uuid | NO | gen_random_uuid() | 家族 ID |
| name | text | NO | - | 家族名 |
| owner_id | uuid | NO | - | オーナー（auth.users.id） |
| created_at | timestamptz | NO | now() | 作成日時 |

## 主キー

- `id`

## 外部キー

- `owner_id` → `auth.users(id)` ON DELETE CASCADE（`20260726000001`）

## インデックス

- `owner_id`

## 制約

- なし（名称の長さ等はアプリ側バリデーション）

## RLS

<RlsTable>
<RlsRow operation="SELECT">
<template #condition>

- 所属している家族
- 自分がオーナーの家族

</template>
<template #sql>

```sql
alter policy "members can select own families"
on "public"."families"
to public
using (
  (id in (select get_my_family_ids()))
  or (owner_id = auth.uid())
);
```

</template>
</RlsRow>
<RlsRow operation="INSERT">
<template #condition>

- 許可しない

</template>
</RlsRow>
<RlsRow operation="UPDATE">
<template #condition>

- 家族のオーナー本人

</template>
<template #sql>

```sql
alter policy "owner can update family"
on "public"."families"
to public
using (
  (owner_id = auth.uid())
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

## DB 関数

`security definer`、`set search_path = public, pg_temp`。`EXECUTE` は `authenticated` のみ（[ADR 016](../../10_ADR/016_家族作成1件制限.md)）。

| 関数 | 引数 | 戻り | 内容 |
| --- | --- | --- | --- |
| `create_family` | `p_name text` | 家族 ID | `owner_id` は `auth.uid()`。本人の `family_members` を同じトランザクションで入れる。所属があれば入れない |

## 設計上の補足

- メンバー所属は `family_members`。RLS ヘルパー `get_my_family_ids()` / `is_same_family()` は [ADR 006](../../10_ADR/006_RLSヘルパー関数.md) を参照
- SELECT に `owner_id = auth.uid()` を含めるのは、作成直後でメンバー未登録の瞬間でも閲覧できるようにするため
- INSERT は直接許可せず、DB 関数 `create_family` 経由のみ。DELETE も直接許可せず、オーナー削除時の `ON DELETE CASCADE` 等で削除する
