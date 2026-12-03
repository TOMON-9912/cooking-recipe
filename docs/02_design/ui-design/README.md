# 画面の見た目

確認用の画面です。実装の正本ではありません。

ランディングは、大きな文字で見せる画面を採用します。ファイルは `landing-f.html`（案F）です。比較した画面は、下に残しています。

ファイルを直接開くときは <a href="/02_design/ui-design/index.html" target="_self">index.html</a> です。

## 採用した画面

| 画面 | ファイル |
| --- | --- |
| <a href="/02_design/ui-design/landing-f.html" target="_self">大きな文字で見せる（案F）</a> | landing-f.html |

## 比較した画面

| 画面 | ファイル |
| --- | --- |
| <a href="/02_design/ui-design/landing-a.html" target="_self">アプリの一覧を見せる（案A）</a> | landing-a.html |
| <a href="/02_design/ui-design/landing-b.html" target="_self">3つの手順を見せる（案B）</a> | landing-b.html |
| <a href="/02_design/ui-design/landing-c.html" target="_self">1枚のレシピを見せる（案C）</a> | landing-c.html |
| <a href="/02_design/ui-design/landing-d.html" target="_self">食卓の写真で見せる（案D）</a> | landing-d.html |
| <a href="/02_design/ui-design/landing-e.html" target="_self">レシピ帳の画面で見せる（案E）</a> | landing-e.html |

写真の出典は [images/README.md](./images/README.md) です。

食卓の写真、レシピ帳の画面、大きな文字の3つは、文字と動きを Tailwind の theme で書いています。実装するときは `src/app/globals.css` に移します。
