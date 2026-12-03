# VitePress ドキュメントサイト

リポジトリ内の `docs/` を [VitePress](https://vitepress.dev/) で閲覧するための設定です。

## コマンド

| コマンド | 用途 |
| --- | --- |
| `npm run docs:dev` | 開発サーバー（通常 http://localhost:5173/docs/） |
| `npm run docs:build` | 静的サイトを `docs/.vitepress/dist` に出力 |
| `npm run docs:preview` | ビルド結果のプレビュー（http://localhost:4173/docs/） |

## 公開

アプリと同じオリジンの `/docs` で、ビルドしたサイトを出します。公開した環境で読めるのは、環境変数 `DEVELOPER_USER_ID` に入れたアカウントだけです。未設定の公開環境では誰にも出しません。値はソースコードに書きません。手元の `next dev` では、この制限はしません。

`npm run build` は、Next.js のビルドの前に `docs:build` を実行します。ローカルの `next dev` で `/docs` を見るときも、先に `npm run docs:build` が必要です。`90_workspace` はビルドに含まれません。

## ディレクトリ構成

役割の一覧は [docs/README.md](../README.md) を参照してください。

| ディレクトリ | 役割 |
| --- | --- |
| `02_design/architecture/` | アプリ全体の構造 |
| `02_design/domain/` | ドメイン設計 |
| `02_design/database/` | DB 設計（`tables/`、`images/`） |
| `02_design/application/` | ユースケース・実装メモ |
| `02_design/api/` | Server Actions 等 |
| `02_design/ui/` | 画面設計 |
| `03_test/` | テスト設計 |
| `05_development/` | 開発者向け手順 |
| `04_decisions/` | ADR |
| `90_workspace/` | 作業用・ハーネス・学習ログ（VitePress・公開対象外） |

設定は `docs/.vitepress/config.mts`。新規ページをサイドバーに載せるときは `themeConfig.sidebar` を更新します。

## 図表

### Mermaid（フロー・コンテキスト図）

`mermaid` フェンスは `vitepress-plugin-mermaid` が描画する（`withMermaid`）。対象は [data-flow.md](../02_design/architecture/data-flow.md) と [system-context.md](../02_design/architecture/system-context.md) など。**ER 図には使わない**（`<ErDiagram>`）。

````md
```mermaid
flowchart TD
  A --> B
```
````

### ER 図（DBML から自動生成）

`docs/02_design/database/cooking-recipe.dbml` を `docs/02_design/database/er.data.mts`（VitePress データローダー、`@dbml/core` でパース）が読み込み、`<ErDiagram>` と `<ErRelationTable>` が描画する。画像のエクスポートは不要。

```md
<ErDiagram :columns="[['profiles'], ['auth.users'], ['families', 'family_members']]" />
<ErRelationTable />
```

`columns` は列ごとのテーブル配置（上から順に積む）。リレーションは隣の列どうし、または同じ列の中で結ぶように並べる。手順は [er-diagram.md](../02_design/database/er-diagram.md) を参照。

### DiagramViewer（画像の図）

画面遷移図のような静的画像は、Markdown の `![](...)` だと本文幅に押し潰されるため `<DiagramViewer>`（`docs/.vitepress/theme/components/DiagramViewer.vue`）を使う。スクロール・ズーム・全画面・原ファイル直開きに対応。

```md
<DiagramViewer src="/02_design/ui/images/screen-flow.svg" title="Screen flow" :base-width="1100" />
```

`base-width` は画像の幅（px）に合わせる。

## 執筆時の注意

- 見出し内でバッククォートを二重に使わない
- 二重中括弧は Vue 插値と解釈される（Actions の secrets 参照はコードブロック内など）
- `*_template.md`（domain / tables / application / screens / decisions / source-index）はビルド対象外（`srcExclude`）
