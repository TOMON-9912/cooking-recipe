---
layout: home

hero:
  name: 食卓手帖
  text: ドキュメント
  tagline: 要件、テーブル、テスト、なぜそうしたか（ADR）
  actions:
    - theme: brand
      text: ドキュメント一覧
      link: /README
    - theme: alt
      text: 開発セットアップ
      link: /02_環境構築/ローカル環境

features:
  - title: 要件
    details: 何を作るか、なぜ作るか
    link: /04_要件/README
  - title: システム構成
    details: 層構造とデータの流れ
    link: /01_システム構成/アーキテクチャ概要
  - title: ドメイン
    details: レシピと家族
    link: /06_ドメイン/概要
  - title: テーブル設計
    details: ER 図とテーブル定義
    link: /07_テーブル設計/ER図
  - title: ADR
    details: なぜその設計にしたか
    link: /10_ADR/001_Nextjs採用
---

<script setup>
const showLocalUrls = import.meta.env.DEV;
</script>

<section v-if="showLocalUrls" class="local-env-section">
  <div class="local-env-header">
    <h2>ローカル環境</h2>
    <span class="local-env-badge">開発サーバー（docs:dev）限定表示</span>
  </div>
<div class="local-env-commands">
<div class="local-env-command">
<p class="local-env-command-label">起動</p>

```sh
npm run dev:start
```

</div>
<div class="local-env-command">
<p class="local-env-command-label">終了</p>

```sh
npm run dev:stop
```

</div>
</div>
  <div class="local-env-grid">
    <div class="local-env-group">
      <h3>Next.js</h3>
      <ul>
        <li>
          <a href="http://localhost:3000" target="_blank" rel="noopener noreferrer">
            <strong>食卓手帖を開く</strong>
            <span>http://localhost:3000</span>
          </a>
        </li>
      </ul>
    </div>
    <div class="local-env-group">
      <h3>Supabase</h3>
      <ul>
        <li>
          <a href="http://127.0.0.1:54323" target="_blank" rel="noopener noreferrer">
            <strong>Supabase Studio を開く</strong>
            <span>http://127.0.0.1:54323</span>
          </a>
        </li>
        <li>
          <a href="http://127.0.0.1:54324" target="_blank" rel="noopener noreferrer">
            <strong>Mailpit を開く</strong>
            <span>http://127.0.0.1:54324</span>
          </a>
        </li>
        <li>
          <a href="http://127.0.0.1:54321" target="_blank" rel="noopener noreferrer">
            <strong>Supabase API を開く</strong>
            <span>http://127.0.0.1:54321</span>
          </a>
        </li>
      </ul>
    </div>
  </div>
</section>

ディレクトリの役割は [README](./README.md) の表を参照してください。

<style scoped>
.local-env-section {
  margin: 2rem 0 2.5rem;
  padding: 1.5rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background-color: var(--vp-c-bg-soft);
}

.local-env-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 0.5rem;
}

.local-env-header h2 {
  margin: 0;
  padding: 0;
  border: none;
  font-size: 1.25rem;
  font-weight: 700;
}

.local-env-badge {
  font-size: 0.75rem;
  font-weight: 600;
  padding: 0.15rem 0.6rem;
  border-radius: 999px;
  color: var(--vp-c-brand-1);
  background-color: var(--vp-c-brand-soft);
}

.local-env-commands {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 1rem;
  margin: 1rem 0 1.25rem;
}

.local-env-command-label {
  margin: 0 0 0.35rem;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--vp-c-text-2);
}

.local-env-command :deep(div[class*="language-"]) {
  margin: 0;
}

.local-env-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.25rem;
}

.local-env-group h3 {
  margin: 0 0 0.75rem;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--vp-c-text-2);
}

.local-env-group ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.local-env-group li a {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 0.75rem 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background-color: var(--vp-c-bg);
  text-decoration: none;
  transition: border-color 0.2s, transform 0.15s;
}

.local-env-group li a:hover {
  border-color: var(--vp-c-brand-1);
  transform: translateY(-1px);
}

.local-env-group li a strong {
  font-size: 0.95rem;
  color: var(--vp-c-text-1);
}

.local-env-group li a span {
  font-size: 0.8rem;
  font-family: var(--vp-font-family-mono);
  color: var(--vp-c-text-2);
}
</style>
