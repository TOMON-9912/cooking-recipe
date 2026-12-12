# 食卓手帖 — ドキュメント

番号は、文書の種類です。

| 場所 | 役割 |
| --- | --- |
| [01_システム構成](./01_システム構成/アーキテクチャ概要.md) | システムコンテキスト、層、データの流れ、ドメインの語彙 |
| [02_環境構築](./02_環境構築/ローカル環境構築.md) | ローカルと、Vercel への載せ方 |
| [03_開発規約](./03_開発規約/コーディング規約.md) | コーディング、Git、Issue、CI、依存の向き |
| [04_要件](./04_要件/README.md) | **何を作るか、なぜ作るか** |
| [05_UIデザイン](./05_UIデザイン/README.md) | 画面の見た目（HTML） |
| [06_テーブル設計](./06_テーブル設計/ER図.md) | ER 図とテーブル定義 |
| [07_外部サービス](./07_外部サービス/Storage画像セキュリティ設計.md) | Supabase Storage のセキュリティ |
| [08_テスト](./08_テスト/テスト戦略.md) | テストの方針と、操作ごとのテスト設計 |
| [09_ADR](./09_ADR/001_Nextjs_AppRouter採用.md) | **なぜその設計にしたか** |
| [97_ハーネス](./97_ハーネス/README.md) | AI 開発の手順と改善候補 |
| [98_リファレンス](./98_リファレンス/VitePress/使い方とコマンド.md) | 書き方、VitePress、個別の手順 |
| [99_workspace](./99_workspace/README.md) | 作業用（learning・QA・reviews・work） |

ローカルでの執筆確認は `npm run docs:dev`（http://localhost:5173/docs/）。アプリと Supabase とドキュメントをまとめて起動するときは `npm run dev:start`、終了は `npm run dev:stop` です。手順は [環境構築](./02_環境構築/ローカル環境構築.md) の「開発サーバーの開始と終了」にあります。アプリの `next dev` では `/docs` を制限しない。公開したサイトでは、開発者のアカウントだけで開く。`99_workspace` はサイトビルド対象外。

<script setup>
const showLocalUrls = import.meta.env.DEV;
</script>

<p v-if="showLocalUrls">
  <a href="./02_環境構築/ローカルURL一覧">ローカルで開く URL</a>は、この開発サーバーにだけあります。公開したサイトには含まれません。
</p>
