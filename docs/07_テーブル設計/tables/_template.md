---
aside: false
pageClass: table-doc-page
---

# {table_or_view} テーブル

<!--
このファイルをコピーして `docs/07_テーブル設計/tables/{name}.md` を書く。
マイグレーションを正とする。業務ルールの正は `docs/06_ドメイン`。
-->

## 概要

このオブジェクトが表すものと、他テーブルとの関係を 1〜2 行で書く。

## カラム定義

| カラム名 | 型 | NULL | デフォルト | 説明 |
| --- | --- | --- | --- | --- |
| | | | | |

## 主キー

-

## 外部キー

-

## インデックス

-

## 制約

-

## RLS

<RlsTable>
<RlsRow operation="SELECT">
<template #condition>

- 誰がどの行を閲覧できるかを日本語で書く

</template>
<template #sql>

```sql
alter policy "policy name"
on "public"."table_name"
to public
using (
  ...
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

- 許可しない

</template>
</RlsRow>
</RlsTable>

## 設計上の補足

RLS とアプリの認可が食い違う場合は、どちらを正にするかをここに書く。
