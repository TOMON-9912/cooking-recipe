# LP 用画像素材・提供元管理

`docs/02_design/ui-design/images/` に保存している写真・イラスト素材の提供元サイトとライセンス確認用リンクを管理します。  
すべての素材は商用利用・加工が可能で、**サイト上へのクレジット（著作権・出典）表記は不要**です（写真素材は CC0 1.0、イラスト素材はソコスト利用規約に準拠）。

---

## 提供元サイト・ライセンス規約一覧

後からライセンス条件を確認する際は、以下の各サイト公式ライセンス規約ページを参照してください。

| 提供元サイト | サイトトップ / コレクション | ライセンス確認リンク | ライセンス概要・備考 |
| --- | --- | --- | --- |
| **Rawpixel**（Public Domain 枠） | [rawpixel.com/category/53/public-domain](https://www.rawpixel.com/category/53/public-domain) | [Rawpixel ライセンス規約](https://www.rawpixel.com/services/licenses) / [CC0 1.0 規約（日本語）](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) | 取得画像はすべて Public Domain（CC0 1.0）枠。商用利用可・クレジット表記不要（※Rawpixel 内の通常無料素材はクレジット必須のため、追加時は必ず CC0 / Public Domain 表記を確認すること） |
| **StockSnap** | [stocksnap.io](https://stocksnap.io/) | [StockSnap ライセンス規約](https://stocksnap.io/license) / [CC0 1.0 規約（日本語）](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) | 掲載画像はすべて CC0 1.0。商用利用可・改変可・クレジット表記不要 |
| **WordPress Photo Directory** | [wordpress.org/photos](https://wordpress.org/photos/) | [WordPress Photo Directory ライセンス](https://wordpress.org/photos/license/) / [ガイドライン](https://wordpress.org/photos/guidelines/) / [CC0 1.0 規約（日本語）](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) | 掲載画像はすべて CC0 1.0。商用利用可・改変可・クレジット表記不要 |
| **Wikimedia Commons**（CC0 枠） | [commons.wikimedia.org](https://commons.wikimedia.org/) | [Wikimedia Commons ライセンス案内](https://commons.wikimedia.org/wiki/Commons:Licensing) / [CC0 1.0 規約（日本語）](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) | 取得画像はすべて CC0 1.0 のみを選定。商用利用可・改変可・クレジット表記不要（※Wikimedia Commons には CC-BY 等の素材も混在するため、追加時は各ページの Licensing 欄で CC0 であることを確認すること） |
| **ぱくたそ（PAKUTASO）** | [pakutaso.com](https://www.pakutaso.com/) | [ぱくたそ ご利用規約](https://www.pakutaso.com/userpolicy.html) | 商用利用可・クレジット表記不要・会員登録不要・トリミングや色調補正などの加工可（※著作権は放棄されていない。Web サイトや LP での利用は可。素材自体の商品化・再配布は禁止） |
| **ソコスト（SOCOST）** | [soco-st.com](https://soco-st.com/) | [ソコスト 利用規約](https://soco-st.com/guide) | 商用利用可・クレジット表記不要・点数制限なし・色変更や加工可（※著作権は運営元に帰属。Web サイトの挿絵利用は可。素材自体のグッズ販売・再配布・AI 学習への利用は禁止） |

---

## 画像一覧（画像リンクとライセンス確認リンクを分離）

実装時に採用する画像だけ `public/images/` 等へコピーして使用します。

| 画像ファイル | 内容・想定用途 | 提供元サイト | 画像配布ページ | ライセンス確認リンク |
| --- | --- | --- | --- | --- |
| [japanese-home-table.webp](./japanese-home-table.webp) | ご飯・味噌汁・だし巻き卵・焼き魚の和食の食卓（ヒーロー向け） | Rawpixel | [画像ページ](https://www.rawpixel.com/image/5925641/photo-image-public-domain-food-free) | [Rawpixel 規約](https://www.rawpixel.com/services/licenses) / [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) / [Openverse](https://openverse.org/image/5af99f5a-0463-4a4e-9f15-2ef8207e5547) |
| [cooking-prep-hands.jpg](./cooking-prep-hands.jpg) | 木のまな板と包丁で野菜を切る手元（調理シーン向け） | StockSnap | [画像ページ](https://stocksnap.io/photo/chopping-board-VR140ZPYZT) | [StockSnap 規約](https://stocksnap.io/license) / [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) / [Openverse](https://openverse.org/image/941a4990-1310-44e9-9288-5a0edad9ac12) |
| [cooking-with-recipe.webp](./cooking-with-recipe.webp) | レシピを開きながら木のまな板で野菜を下ごしらえする手元 | Rawpixel | [画像ページ](https://www.rawpixel.com/image/5920231/photo-image-public-domain-free-vegetables) | [Rawpixel 規約](https://www.rawpixel.com/services/licenses) / [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) / [Openverse](https://openverse.org/image/4b77a1ee-ba35-48f1-ba0d-af9d29720e89) |
| [family-kitchen-note.jpg](./family-kitchen-note.jpg) | 明るいキッチンで親子がメモを書き留める日常風景 | StockSnap | [画像ページ](https://stocksnap.io/photo/mother-child-WY0F19KYW3) | [StockSnap 規約](https://stocksnap.io/license) / [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) / [Openverse](https://openverse.org/image/060d83c5-73c2-4888-8110-3cf15b5ff933) |
| [dining-room-table.jpg](./dining-room-table.jpg) | 木のダイニングテーブルと観葉植物のある食卓空間 | WordPress Photo Directory | [画像ページ](https://wordpress.org/photos/photo/5263ef2c3c/) | [WP Photo 規約](https://wordpress.org/photos/license/) / [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) / [Openverse](https://openverse.org/image/c78104da-70df-4792-88b3-2383bd61e314) |
| [pork-scallion-stirfry.webp](./pork-scallion-stirfry.webp) | ねぎたっぷりの豚肉炒め（レシピカード向け） | Rawpixel | [画像ページ](https://www.rawpixel.com/image/5970781/japanese-food) | [Rawpixel 規約](https://www.rawpixel.com/services/licenses) / [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) / [Openverse](https://openverse.org/image/8677cdcb-c660-4af1-8a3b-13d8c17497d5) |
| [katsu-curry.jpg](./katsu-curry.jpg) | 温玉のせカツカレー（レシピカード向け） | WordPress Photo Directory | [画像ページ](https://wordpress.org/photos/photo/46563faf4a/) | [WP Photo 規約](https://wordpress.org/photos/license/) / [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) / [Openverse](https://openverse.org/image/0540a91d-4afb-4980-9b2c-a0074338e0fe) |
| [vegetable-soup.webp](./vegetable-soup.webp) | 彩り野菜の具だくさんスープ（レシピカード向け） | Rawpixel | [画像ページ](https://www.rawpixel.com/image/5924545/photo-image-public-domain-food-water) | [Rawpixel 規約](https://www.rawpixel.com/services/licenses) / [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) / [Openverse](https://openverse.org/image/6495c5a0-6706-41a2-960a-f54fb72c85f5) |
| [seasoned-rice-bowl.jpg](./seasoned-rice-bowl.jpg) | 木の器に入った炊き込みご飯を両手で包む写真 | StockSnap | [画像ページ](https://stocksnap.io/photo/rice-bowl-CCBWIQCNEJ) | [StockSnap 規約](https://stocksnap.io/license) / [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) / [Openverse](https://openverse.org/image/9d03f9d4-b8d0-4ca5-b975-0d2b277202db) |
| [japanese-chabudai-table.jpg](./japanese-chabudai-table.jpg) | 畳の部屋と丸いちゃぶ台、4人分のご飯・味噌汁・中央の取り分けおかず（「わけあう」第一候補） | Wikimedia Commons | [画像ページ](https://commons.wikimedia.org/wiki/File:Chabudai_2024-12-22.jpg) | [Wikimedia ライセンス案内](https://commons.wikimedia.org/wiki/Commons:Licensing) / [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) |
| [japanese-donabe-share.jpg](./japanese-donabe-share.jpg) | 木のテーブルに土鍋と取り分け皿（とんすい・木のお玉）（「わけあう」鍋候補） | Wikimedia Commons | [画像ページ](https://commons.wikimedia.org/wiki/File:Hathomisonikomi-Udon-1.jpg) | [Wikimedia ライセンス案内](https://commons.wikimedia.org/wiki/Commons:Licensing) / [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) |
| [japanese-wood-tray-meal.webp](./japanese-wood-tray-meal.webp) | 濃い木目の食卓と木のトレーに並ぶ一汁三菜の和食（「わけあう」現代の食卓候補） | Rawpixel | [画像ページ](https://www.rawpixel.com/image/11189553/vegan-japanese-meal-nezunoya-tokyo-japan) | [Rawpixel 規約](https://www.rawpixel.com/services/licenses) / [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) / [Openverse](https://openverse.org/image/f9e7e3d4-6487-460b-93d8-70f237e6bd0f) |
| [japanese-washitsu-room.jpg](./japanese-washitsu-room.jpg) | 畳・障子・縁側のある古民家の和室（「わけあう」日本の原風景空間候補） | Wikimedia Commons | [画像ページ](https://commons.wikimedia.org/wiki/File:Washitsu_in_Toki-ke_house.jpg) | [Wikimedia ライセンス案内](https://commons.wikimedia.org/wiki/Commons:Licensing) / [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) |
| [sharing-chopsticks-table.webp](./sharing-chopsticks-table.webp) | 蒸篭や大皿から複数人で箸を伸ばして取り分ける手元（「わけあう」動き候補） | Rawpixel | [画像ページ](https://www.rawpixel.com/image/5928288/photo-image-public-domain-hands-person) | [Rawpixel 規約](https://www.rawpixel.com/services/licenses) / [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/deed.ja) / [Openverse](https://openverse.org/image/d8c74dda-03e4-4aae-90e5-dd42b83e91a4) |
| [family-recipe-tablet-couple.jpg](./family-recipe-tablet-couple.jpg) | 日本のキッチンでエプロン姿の夫婦が一緒にタブレットのレシピを見て話す風景（「わけあう」第一候補） | ぱくたそ | [画像ページ](https://www.pakutaso.com/20160655161post-8098.html) | [ぱくたそ ご利用規約](https://www.pakutaso.com/userpolicy.html) |
| [family-recipe-washitsu-senior.jpg](./family-recipe-washitsu-senior.jpg) | 和室・ちゃぶ台・急須のある空間で、おじいちゃんとエプロン姿の女性が一緒にスマホを見る風景（「わけあう」和室×全世代候補） | ぱくたそ | [画像ページ](https://www.pakutaso.com/20180928253post-17393.html) | [ぱくたそ ご利用規約](https://www.pakutaso.com/userpolicy.html) |
| [family-phone-parent-child.jpg](./family-phone-parent-child.jpg) | 明るいリビングで親子が一緒にスマホ画面を見る風景（案Fのファーストビュー） | ぱくたそ | [画像ページ](https://www.pakutaso.com/20230418095post-46283.html) | [ぱくたそ ご利用規約](https://www.pakutaso.com/userpolicy.html) |
| [kitchen-recipe-tablet-woman.jpg](./kitchen-recipe-tablet-woman.jpg) | 日本のキッチンでエプロン姿の女性が笑顔でタブレットのレシピを確認する風景（案Fの「わけあう」） | ぱくたそ | [画像ページ](https://www.pakutaso.com/20160617180post-8255.html) | [ぱくたそ ご利用規約](https://www.pakutaso.com/userpolicy.html) |
| [family-cooking-together-kitchen.jpg](./family-cooking-together-kitchen.jpg) | 日本のキッチンでエプロン姿の夫婦が並んで笑顔でお鍋を一緒に作る風景（「わけあう」候補） | ぱくたそ | [画像ページ](https://www.pakutaso.com/20160618159post-8073.html) | [ぱくたそ ご利用規約](https://www.pakutaso.com/userpolicy.html) |
| [family-cooking-sharing-ingredients.jpg](./family-cooking-sharing-ingredients.jpg) | 切った野菜を渡しながら夫婦で笑顔で調理する風景（「わけあう」候補） | ぱくたそ | [画像ページ](https://www.pakutaso.com/20160621159post-8074.html) | [ぱくたそ ご利用規約](https://www.pakutaso.com/userpolicy.html) |
| [family-table-gyoza-tasting.jpg](./family-table-gyoza-tasting.jpg) | 明るい木のテーブルでエプロン姿の夫婦が手作り餃子を仲良く味見する風景（「わけあう」候補） | ぱくたそ | [画像ページ](https://www.pakutaso.com/20160952259post-9033.html) | [ぱくたそ ご利用規約](https://www.pakutaso.com/userpolicy.html) |
| [family-table-itadakimasu.jpg](./family-table-itadakimasu.jpg) | 木のテーブルで夫婦が手を合わせて「いただきます」をする日本の食卓風景（「わけあう」候補） | ぱくたそ | [画像ページ](https://www.pakutaso.com/20160625159post-8085.html) | [ぱくたそ ご利用規約](https://www.pakutaso.com/userpolicy.html) |

---

## イラスト素材一覧（案F「世代ごとの困りごと」向け）

すべて同一タッチ（ソコスト）の透過 PNG（1080×1080）です。色違いや SVG が必要な場合は、各「画像配布ページ」から直接カラー変更してダウンロードできます。

| 画像ファイル | 内容・想定カード | 提供元サイト | 画像配布ページ | ライセンス確認リンク |
| --- | --- | --- | --- | --- |
| [illust-child-apron-worry.png](./illustrations/illust-child-apron-worry.png) | エプロン姿で腕を組んで悩む若い男性（子ども世代「実家の分量がわからない」第一候補） | ソコスト | [画像ページ](https://soco-st.com/16564) | [ソコスト 利用規約](https://soco-st.com/guide) |
| [illust-child-phone-girl.png](./illustrations/illust-child-phone-girl.png) | 困り顔でスマホで電話する女性（子ども世代・実家に電話して聞くイメージ） | ソコスト | [画像ページ](https://soco-st.com/19784) | [ソコスト 利用規約](https://soco-st.com/guide) |
| [illust-child-phone-boy.png](./illustrations/illust-child-phone-boy.png) | 困り顔でスマホで電話する男性（子ども世代・別案） | ソコスト | [画像ページ](https://soco-st.com/19769) | [ソコスト 利用規約](https://soco-st.com/guide) |
| [illust-parent-apron-think.png](./illustrations/illust-parent-apron-think.png) | エプロン姿であごに手を当てて考える女性（親世代「定番メモが見つからない」第一候補） | ソコスト | [画像ページ](https://soco-st.com/16586) | [ソコスト 利用規約](https://soco-st.com/guide) |
| [illust-parent-apron-worry.png](./illustrations/illust-parent-apron-worry.png) | エプロン姿で腕を組んで悩む女性（親世代・別案） | ソコスト | [画像ページ](https://soco-st.com/16600) | [ソコスト 利用規約](https://soco-st.com/guide) |
| [illust-parent-cooking.png](./illustrations/illust-parent-cooking.png) | エプロン姿でフライパンで料理する女性（親世代・料理シーン別案） | ソコスト | [画像ページ](https://soco-st.com/16515) | [ソコスト 利用規約](https://soco-st.com/guide) |
| [illust-senior-couple.png](./illustrations/illust-senior-couple.png) | 穏やかな笑顔の祖父母夫婦（祖父母世代「子や孫に残しておきたい」第一候補） | ソコスト | [画像ページ](https://soco-st.com/13686) | [ソコスト 利用規約](https://soco-st.com/guide) |
| [illust-senior-smartphone.png](./illustrations/illust-senior-smartphone.png) | 笑顔でスマホを操作するシニア女性（祖父母世代・別案／安心感訴求） | ソコスト | [画像ページ](https://soco-st.com/24460) | [ソコスト 利用規約](https://soco-st.com/guide) |
| [illust-family-three-gen.png](./illustrations/illust-family-three-gen.png) | 3世代家族のイラスト（セクション挿絵・他箇所向け） | ソコスト | [画像ページ](https://soco-st.com/13702) | [ソコスト 利用規約](https://soco-st.com/guide) |
