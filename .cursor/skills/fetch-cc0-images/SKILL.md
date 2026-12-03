---
name: fetch-cc0-images
description: Searches, visually inspects, downloads, and records attribution-free CC0 stock photos via the Openverse API. Use when finding copyright-free, no-attribution-required photographs for UI designs, landing pages, or prototypes.
---

# 著作権フリー画像素材（CC0）の取得と管理

商用利用可・改変可・**サイト上へのクレジット表記不要**な写真素材だけを探して保存し、提供元サイトとライセンス確認リンクを管理ファイルに残す。

UI デザインの検討段階では `src/` や `public/` を変更せず、`docs/02_design/ui-design/images/` に保存する（本番実装時に採用する画像だけ `public/images/` 等へコピーする）。

## 原則と禁止事項

- **ライセンスは `CC0 1.0`（または `PDM`）に限定する。** CC-BY などクレジット表記が必須の画像は混ぜない
- **公式 API を使う。** 検索には [Openverse API](https://api.openverse.org/v1/images/) を使い、アンチボット画面（CAPTCHA・Anubis 等）があるサイトを回避しようとしない
- **目視確認せずに採用しない。** ダウンロードした候補は必ず画像として開いて確認する
- **通常無料枠と CC0 枠を混同しない。** Rawpixel などのサイトにはクレジット必須の通常無料素材も混在するため、必ず CC0 / Public Domain 枠であることを確認する
- **画像リンクとライセンス確認リンクを混ぜない。** 後から規約を確認しやすいよう、管理表で列とセクションを分ける

## 手順

### 1. 必要な画像を整理する

- 用途（ヒーロー `aspect-video` / カード `aspect-[4/3]` 等）、枚数、被写体・トーンを決める
- UI のトーンは `.cursor/rules/ui-design.mdc` に合わせる（生活感・食・家族など）

### 2. Openverse API で候補を検索する

- エンドポイント: `https://api.openverse.org/v1/images/`
- 推奨クエリパラメータ:
  - `license=cc0`（パブリックドメインマークも含める場合は `license=cc0,pdm`）
  - `category=photograph`（イラストやステッカーを除外）
  - `aspect_ratio=wide`（横長写真が必要な場合）
  - `page_size=10`〜`20`
- 検索のコツ:
  - スペース区切りは AND 条件になるため、1〜2 語の短い英語キーワードで複数クエリに分けて検索する（例: `japanese food`, `cooking kitchen`, `soup bowl`, `chopping vegetables`）
  - `width >= 800` 以上を目安に低解像度候補を除外する
- 後工程のため、候補ごとに `id`, `title`, `license`, `source`, `width`, `height`, `url`, `foreign_landing_url` を控えておく

### 3. 候補を一時保存して目視確認する

- 候補を一時ディレクトリにダウンロードし、画像閲覧ツールで 1 枚ずつ目視確認する
- 確認観点:
  - 透かし・不要な文字・ロゴの映り込みがないか
  - ピンボケや過度な加工がなく、画質が十分か
  - 画面の雰囲気と想定するアスペクト比に合うか

### 4. 保存し、実体と拡張子を揃える

- 採用した画像だけを保存先（既定: `docs/02_design/ui-design/images/`）へ、内容が分かる英小文字ケバブケース名で保存する（例: `japanese-home-table.webp`）
- `file` コマンド等で実際の画像形式（JPEG / WebP / PNG）を確認し、拡張子を実体と一致させる（URL の末尾が `.jpg` でも実体が WebP の場合がある）

### 5. 提供元・ライセンス管理ファイル（`images/README.md`）を更新する

保存先の `README.md` に、次の 2 つの表を分けて記載する。

1. **提供元サイト・ライセンス規約一覧**
   - 列: `提供元サイト` / `サイトトップ / コレクション` / `ライセンス確認リンク` / `ライセンス概要・備考`
   - ライセンス確認リンクには、各提供元サイトの公式ライセンス規約ページと CC0 1.0 日本語規約（`https://creativecommons.org/publicdomain/zero/1.0/deed.ja`）を載せる
   - 代表的な提供元の公式ライセンス規約:
     - Rawpixel: `https://www.rawpixel.com/services/licenses`（Public Domain 枠: `https://www.rawpixel.com/category/53/public-domain`）
     - StockSnap: `https://stocksnap.io/license`
     - WordPress Photo Directory: `https://wordpress.org/photos/license/`（ガイドライン: `https://wordpress.org/photos/guidelines/`）
2. **画像一覧**
   - 列: `画像ファイル` / `内容・想定用途` / `提供元サイト` / `画像配布ページ` / `ライセンス確認リンク`
   - `画像配布ページ` には `foreign_landing_url` を置く
   - `ライセンス確認リンク` には、提供元サイトの規約リンク・CC0 1.0 規約・Openverse の個別確認ページ（`https://openverse.org/image/{id}`）を置く

## 完了確認

- [ ] 採用した全画像が保存先にあり、拡張子と実際の画像形式が一致している
- [ ] 全画像を自分の目で確認し、透かし・崩れがない
- [ ] `images/README.md` に全画像が記載され、画像リンクとライセンス確認リンクが分かれている
- [ ] HTML 等で参照している場合、相対パス切れがない
