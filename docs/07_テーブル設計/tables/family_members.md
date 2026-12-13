---
aside: false
pageClass: table-doc-page
---

# family_members テーブル

## 概要

ユーザーと家族の所属関係（多対多の中間テーブル）。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 説明 |
| --- | --- | --- | --- | --- |
| family_id | uuid | NO | - | 家族 ID |
| user_id | uuid | NO | - | ユーザー ID（auth.users.id） |
| joined_at | timestamptz | NO | now() | 参加日時 |

## 主キー

- `(family_id, user_id)`

## 外部キー

- `family_id` → `families(id)` ON DELETE CASCADE
- `user_id` → `auth.users(id)` ON DELETE CASCADE

## インデックス

- `user_id` — 一意

## 制約

- 同一ユーザーが同一家族に重複参加不可（複合 PK）
- `user_id` 一意

## RLS

<RlsTable>
<RlsRow operation="SELECT">
<template #condition>

- 自分が所属している家族のメンバー

</template>
<template #sql>

```sql
alter policy "members can select family members"
on "public"."family_members"
to public
using (
  (family_id in (select get_my_family_ids()))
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

- 許可しない

</template>
</RlsRow>
<RlsRow operation="DELETE">
<template #condition>

- 本人の所属レコードのみ

</template>
<template #sql>

```sql
alter policy "users can leave families"
on "public"."family_members"
to public
using (
  (user_id = auth.uid())
);
```

</template>
</RlsRow>
</RlsTable>

## 設計上の補足

- 承認時の人数上限は、`approve_family_invite` が家族行をロックして拒否する
- INSERT は直接許可せず、`create_family` / `approve_family_invite` 経由のみ。DELETE は家族からの脱退用
