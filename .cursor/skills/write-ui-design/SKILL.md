---
name: write-ui-design
description: Writes a rough per-screen UI mock as one HTML file with embedded CSS. Use when designing a screen's look, running /ui-design, or when the user asks for an HTML and CSS UI design under docs.
---

# 画面の見た目を書く

実装しない。`src/` は変えない。画面の大まかな見た目を、1 画面 1 つの HTML に書く。クラスは Tailwind だけを使い、`<style>` で独自の CSS を書かない。遷移図は SVG のまま（`docs/02_design/ui/images/`）。画面のレイアウトを SVG の座標で描かない。

`docs/02_design/ui` の Markdown は足さない（[ADR 014](../../docs/04_decisions/014-narrow-design-and-test-artifacts.md)）。Architecture、database、ADR が要るときは `/design`。このスキルでは書かない。

正本の置き場は `docs/02_design/ui-design/{画面}.html`。画面の見た目だけの変更では ADR を書かない。

## 始める前

要件定義を待たずに始めてよいのは、次のどちらかのときだけ。

- 利用者のできることが変わらない見た目である
- 人間が、このスライスは要件定義不要だと言っている

それ以外で要件定義が無い、または要件定義 Issue が開いているときは、HTML を書かずに止まり、`/requirements` へ戻す。

## 始め方

`docs/05_development/issue-workflow.md` の「各プロセスの始め方」に従う。

1. `git fetch origin` のあと、`develop` にいて、作業ツリーに無関係な変更が無いことを確かめる。違えば止まって聞く
2. 要件定義をスキップしないスライスでは、要件定義 Issue が閉じていることを確かめる。開いていれば止まって聞く
3. 画面の見た目の Issue が無ければ、`.cursor/skills/create-issue/SKILL.md` に従って作る。親があるときは `--parent` を付ける。タイトルは `docs(design):` と名詞句。本文は下の骨格
4. `git switch -c docs/{Issue}-ui-design-{slug} origin/develop` で作業ブランチを切る。push しない。`{Issue}` はこのプロセスの Issue 番号

```markdown
親: #{親}

## 目的
この HTML で、どの画面の見た目を決めるか（1〜2 文）

## 成果物
- docs/02_design/ui-design/{画面}.html

## 完了条件
- [ ] ファーストビューに、その画面の主目的が分かる
- [ ] 主ボタンがその画面に 1 つである
- [ ] 案内が、実装済みの機能と確定した要件の範囲を超えていない
```

## HTML

- 見た目は Tailwind のクラスだけにする。`.cursor/rules/ui-design.mdc` のクラスを使う
- `<style>` や、色の値・px による独自 CSS は書かない
- ファイルを単体で開いて見るときだけ、Tailwind を読む script を `head` に置いてよい。クラス以外のスタイルは足さない
- shadcn/ui にある部品（ボタン、入力、バッジなど）は、`src/components/ui/` のそのコンポーネントと同じ役割のクラスにする。実装時はコンポーネントを使う
- HTML に `file://` やホームディレクトリを含む絶対パスを書かない。コメントは置かない
- `<title>` に案名（案A など）を入れない
- `lang="ja"`、charset、viewport を付ける
- 見出しは 1 画面に `h1` が 1 つ。主ボタンの見た目は 1 つ。補助は枠線か文字とする
- 画面に出す日本語は `.cursor/skills/write-japanese-ui-copy/SKILL.md` と `.cursor/skills/write-japanese-punctuation/SKILL.md` に従う。実装済みの機能と、確定した要件にあることだけを書く。機能を足したくなったら止まって聞く
- 確認用の入り口 `docs/02_design/ui-design/index.html` と、VitePress の一覧 `docs/02_design/ui-design/README.md` に、画面名とファイルへの 1 行を足す。画面の中には案の名前を書かない

## 完了

書いたパス、Issue、ブランチを示す。まだ人間が決めることがあればそれだけ書く。PR は依頼があるときだけ（本文に `Closes #{この Issue}`）。このスキルでは実装しない。Issue は閉じない。チェックも付けない。
