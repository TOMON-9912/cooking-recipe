# Rule / Skill / Documentation の配置

迷ったらこの順で聞く。

1. いつでも守り、破ったら実装として不正か → **Rule**
2. 特定作業の手順・チェックか → **Skill**
3. このアプリで何が正しいか（仕様・判断理由）か → **Documentation（`01_requirements`〜`04_decisions`）**
4. まだ採否していない学びか → **Candidate**
5. 今回限りで、次に知識として残す必要がないか → 候補の Target を **Judgment**
6. 人間が次に練習することか → **Learning**（`docs/90_workspace/learning/`）。Candidate にも Issue にもしない
7. 何を作るか（Goal / Scope / AC）か → **GitHub Issue**。設計本文は置かない

## Rule にしない

手順、長い説明、テーブル定義、画面文言、ユースケースの詳細、改善候補のテンプレート。

## Skill にしない

クリーンアーキの依存方向など、既に Rule にある文の再掲（「`.cursor/rules/clean-architecture.mdc` に従う」と指す）。

仕様の全文（「更新時は材料も RPC で置き換える」は `docs/02_design/application` / ドメイン設計書）。

## Documentation にしない

「コミットするな」「絵文字を使うな」など、プロダクトではなく開発制約であるもの。

ペアプロ中の学習用メモは `docs/90_workspace/work/`。閉じた Issue の代わりにしない。確定した正本は人間が `docs/01_requirements`〜`04_decisions` へ置く。

## Specification / Design / Test Design

| 種類 | 意味 | 主な置き場 |
| --- | --- | --- |
| Specification | 何を実現するか | `docs/02_design/domain`。受け入れの一文は Issue の AC |
| Design | 内部でどう実現するか | 変更する層だけ（`01` / `03` / `04` / `05` / `06`）。判断は `09` |
| Test Design | 何をどう検証するか | 操作メモ（`04` / `06`）の検証節。戦略の変更だけ `07` |

仕様に Repository 名や手順を書かない。Test Design を AC のコピーにしない。

## 実装を始める条件

設計 Issue が閉じていること。設計を作らないと決まっていて設計 Issue が無いときは、要件定義 Issue が閉じていること。実装開始のチェックリストと、チャットでの追加承認は置かない（[ADR 015](../../04_decisions/015-drop-implementation-start-checklist.md)）。Project 列は正本にしない。

## 正本の対応

| 内容 | 正本 |
| --- | --- |
| 層と依存 | `docs/02_design/architecture` と `clean-architecture.mdc` |
| 業務ルール | `docs/02_design/domain` |
| テーブル・RLS | `docs/02_design/database` |
| 操作の実装メモ | `docs/02_design/application` |
| 画面の説明（既存） | `docs/02_design/ui`。新規の Markdown は足さない（ADR 014） |
| 画面の大まかな見た目 | `docs/02_design/ui-design` の HTML。見た目だけの変更では ADR を書かない |
| テスト方針 | `docs/03_test` |
| 開発手順 | `docs/05_development` |
| なぜそうしたか | `docs/04_decisions` |
