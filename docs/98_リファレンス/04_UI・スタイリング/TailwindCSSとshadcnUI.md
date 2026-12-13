# Tailwind CSS v4 と shadcn/ui

## 概要

このアプリの見た目は **Tailwind CSS v4**（スタイル付け）と **shadcn/ui**（ボタンやダイアログなどの汎用部品）を組み合わせて作っています。  
ポイントは、**「どのアプリでも使える汎用パーツ」**と**「食卓手帖ならではの画面部品」**をフォルダで明確に分けていることです。

![UI コンポーネントの 3 階層構成](./_asset/ui-component-layers.svg)

## 使っているツールとファイルの場所

| 場所 / ライブラリ | 役割 |
| --- | --- |
| `src/app/globals.css` | Tailwind CSS v4 の設定本体。色・角丸などのデザイン変数を定義する |
| `components.json` | shadcn/ui の設定ファイル（スタイル: `new-york`、アイコン: `lucide`） |
| `src/components/ui/` | shadcn/ui で追加した汎用部品（Button、Input、Card、Dialog 等） |
| `src/lib/utils.ts` | 条件付きで Tailwind クラスを安全に合体させる `cn()` 関数 |
| `lucide-react` | 画面内で使うアイコン集（保存・検索・家族など） |
| `sonner` | 画面端に出るトースト通知（「保存しました」などのフィードバック） |

## Tailwind CSS v4 の特徴（v3 との違い）

以前の Tailwind CSS v3 では `tailwind.config.ts` という設定ファイルがありましたが、**v4 では設定ファイルが無くなり、`src/app/globals.css` に直接 CSS として書く**仕組みに変わっています。

- 先頭に `@import "tailwindcss";` を書くだけで有効になる
- ブランドカラーや余白などの共通ルールは `globals.css` の CSS 変数で管理している

### クラスの組み合わせには `cn()` を使う

部品に外から追加のスタイル（`className`）を渡したいとき、単純に文字列連結すると Tailwind のクラス同士（例: `p-4` と `p-2`）が衝突して意図どおり上書きされないことがあります。  
`src/lib/utils.ts` の `cn()` を使うと、後から渡したクラスが優先されるよう自動で整理してくれます。

```tsx
import { cn } from "@/lib/utils";

export function RecipeBox({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("rounded-xl border bg-card p-4", className)}>{children}</div>;
}
```

## 部品をどこに置くかの判断基準

| 置き場所 | 置くものの目安 |
| --- | --- |
| `src/components/ui/` | 別のアプリにコピーしてもそのまま使える汎用パーツ（Button、Dialog 等）。業務ルールやアプリの文言は書かない |
| `src/features/{機能}/components/` | 「レシピカード」「家族招待フォーム」など、食卓手帖の言葉や仕様が入る画面部品 |
| `src/features/shell/components/` | ヘッダーやナビゲーションなど、複数画面で共通する外枠 |

## 関連ページ

- [コードの配置ルールと責務分離](../01_アーキテクチャ/コードの配置ルール.md)
- [UI デザイン一覧](../../05_UIデザイン/README.md)
