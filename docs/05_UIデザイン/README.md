# 画面の見た目

確認用の画面です。実装の正本ではありません。

ランディングは、大きな文字で見せる画面を採用します。ファイルは `landing/landing-f.html` です。スマホとタブレットの幅でも、文字とボタンが画面内に収まるようにしています。ログイン以降の画面は、ページごとのディレクトリに同じ雰囲気の HTML を置いています。比較した画面は、下に残しています。

ファイルを直接開くときは <a href="./index.html" target="_self">index.html</a> です。

## 採用した画面

| 画面 | ファイル |
| --- | --- |
| <a href="./landing/landing-f.html" target="_self">ランディング</a> | landing/landing-f.html |
| <a href="./login/index.html" target="_self">ログイン</a> | login/index.html |
| <a href="./signup/index.html" target="_self">会員登録</a> | signup/index.html |
| <a href="./verify-email/index.html" target="_self">確認メール</a> | verify-email/index.html |
| <a href="./profile-new/index.html" target="_self">プロフィール</a> | profile-new/index.html |
| <a href="./top/index.html" target="_self">ホーム</a> | top/index.html |
| <a href="./recipe-search/index.html" target="_self">レシピ検索</a> | recipe-search/index.html |
| <a href="./recipe-detail/index.html" target="_self">レシピ詳細</a> | recipe-detail/index.html |
| <a href="./recipe-new/index.html" target="_self">レシピの登録</a> | recipe-new/index.html |
| <a href="./recipe-edit/index.html" target="_self">レシピの編集</a> | recipe-edit/index.html |
| <a href="./family/index.html" target="_self">家族管理</a> | family/index.html |
| <a href="./family-join/index.html" target="_self">家族への参加</a> | family-join/index.html |

## 比較した画面

| 画面 | ファイル |
| --- | --- |
| <a href="./landing/landing-a.html" target="_self">アプリの一覧を見せる（案A）</a> | landing/landing-a.html |
| <a href="./landing/landing-b.html" target="_self">3つの手順を見せる（案B）</a> | landing/landing-b.html |
| <a href="./landing/landing-c.html" target="_self">1枚のレシピを見せる（案C）</a> | landing/landing-c.html |
| <a href="./landing/landing-d.html" target="_self">食卓の写真で見せる（案D）</a> | landing/landing-d.html |
| <a href="./landing/landing-e.html" target="_self">レシピ帳の画面で見せる（案E）</a> | landing/landing-e.html |

写真の出典は [images/README.md](./images/README.md) です。

食卓の写真、レシピ帳の画面、大きな文字の3つは、文字と動きを Tailwind の theme で書いています。実装するときは `src/app/globals.css` に移します。
