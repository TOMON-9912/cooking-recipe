import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitepress";
import { withMermaid } from "vitepress-plugin-mermaid";

const uiDesignDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "05_UIデザイン",
);

/**
 * docs 配下の確認用 HTML は Markdown ルートにならない。
 * 開発サーバーとビルド成果物の両方で、同じパスから返す。
 */
function serveUiDesignHtml() {
  const prefix = "/05_UIデザイン/";
  const types: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".webp": "image/webp",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
  };

  const serve = (
    req: { url?: string },
    res: { setHeader: (name: string, value: string) => void },
    next: () => void,
  ) => {
    const raw = (req.url ?? "").split("?")[0];
    const withoutBase = raw.startsWith("/docs/") ? raw.slice("/docs".length) : raw;
    const url = decodeURIComponent(withoutBase);
    if (!url.startsWith(prefix)) return next();
    const rel = url.slice(prefix.length);
    if (rel.includes("..")) return next();
    const file = path.resolve(uiDesignDir, rel);
    if (!file.startsWith(`${uiDesignDir}${path.sep}`)) return next();
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) return next();
    const ext = path.extname(file).toLowerCase();
    if (!types[ext]) return next();
    res.setHeader("Content-Type", types[ext]);
    fs.createReadStream(file).pipe(res as unknown as NodeJS.WritableStream);
  };

  const walk = (
    emit: (name: string, source: Buffer) => void,
    dir: string,
    base: string,
  ) => {
    for (const name of fs.readdirSync(dir)) {
      const full = path.join(dir, name);
      const rel = base ? `${base}/${name}` : name;
      if (fs.statSync(full).isDirectory()) {
        walk(emit, full, rel);
        continue;
      }
      const ext = path.extname(name).toLowerCase();
      if (!types[ext]) continue;
      emit(`05_UIデザイン/${rel}`, fs.readFileSync(full));
    }
  };

  return {
    name: "serve-ui-design-html",
    configureServer(server: { middlewares: { use: (fn: typeof serve) => void } }) {
      server.middlewares.use(serve);
    },
    configurePreviewServer(server: { middlewares: { use: (fn: typeof serve) => void } }) {
      server.middlewares.use(serve);
    },
    generateBundle(this: {
      emitFile: (file: { type: "asset"; fileName: string; source: Buffer }) => void;
    }) {
      walk(
        (fileName, source) => {
          this.emitFile({ type: "asset", fileName, source });
        },
        uiDesignDir,
        "",
      );
    },
  };
}

const repo = "https://github.com/TOMON-9912/cooking-recipe";

// DB URL を含むローカル接続先は、vitepress dev のときだけページにする。
// build やそれ以外では除外し、デプロイした /docs に載せない。
const excludeLocalUrls = process.argv.includes("dev")
  ? []
  : ["**/02_環境構築/ローカルURL一覧.md"];

/**
 * VitePress 設定。docs/ の新ディレクトリ構成に合わせたナビ・サイドバー。
 * ```mermaid フェンスは withMermaid が描画する。ER 図は <ErDiagram> のまま。
 */
export default withMermaid(
  defineConfig({
  title: "食卓手帖 Docs",
  description: "食卓手帖（cooking-recipe）の設計・実装・運用ドキュメント",
  lang: "ja-JP",
  // アプリの /docs から出す。ローカルの docs:dev も同じパスになる。
  base: "/docs/",
  lastUpdated: true,
  cleanUrls: true,
  srcExclude: [
    "**/04_要件/_template.md",
    "**/08_テスト/テスト設計/_template.md",
    "**/01_システム構成/ドメイン/_template.md",
    "**/06_テーブル設計/tables/_template.md",
    "**/09_ADR/_template.md",
    "**/99_workspace/**",
    ...excludeLocalUrls,
  ],
  ignoreDeadLinks: true,
  markdown: {
    lineNumbers: true,
  },
  mermaid: {},
  vite: {
    plugins: [serveUiDesignHtml()],
    optimizeDeps: {
      include: ["mermaid"],
    },
    ssr: {
      noExternal: ["mermaid"],
    },
  },
  themeConfig: {
    siteTitle: "食卓手帖",
    nav: [
      { text: "システム構成", link: "/01_システム構成/アーキテクチャ概要" },
      { text: "要件", link: "/04_要件/README" },
      { text: "UIデザイン", link: "/05_UIデザイン/README" },
      { text: "テーブル設計", link: "/06_テーブル設計/ER図" },
      { text: "テスト", link: "/08_テスト/テスト戦略" },
      { text: "ADR", link: "/09_ADR/001_Nextjs_AppRouter採用" },
      {
        text: "開発",
        items: [
          { text: "環境構築", link: "/02_環境構築/ローカル環境構築" },
          { text: "開発規約", link: "/03_開発規約/コーディング規約" },
          { text: "ハーネス", link: "/97_ハーネス/README" },
          { text: "リファレンス", link: "/98_リファレンス/VitePress/使い方とコマンド" },
        ],
      },
      { text: "リポジトリ", link: repo },
    ],
    sidebar: {
      "/01_システム構成/": [
        {
          text: "システム構成",
          items: [
            { text: "概要", link: "/01_システム構成/アーキテクチャ概要" },
            { text: "データの流れ", link: "/01_システム構成/データの流れ" },
            { text: "システムコンテキスト", link: "/01_システム構成/システムコンテキスト" },
            { text: "境界", link: "/01_システム構成/API境界" },
            { text: "ドメイン", link: "/01_システム構成/ドメイン/ドメイン概要" },
            { text: "Recipe", link: "/01_システム構成/ドメイン/レシピ" },
            { text: "User", link: "/01_システム構成/ドメイン/ユーザーと認証" },
            { text: "Family", link: "/01_システム構成/ドメイン/家族" },
            { text: "Favorite", link: "/01_システム構成/ドメイン/お気に入り" },
          ],
        },
      ],
      "/04_要件/": [
        {
          text: "要件",
          items: [
            { text: "書き方", link: "/04_要件/README" },
            { text: "家族へのメンバー追加", link: "/04_要件/家族グループへのメンバー追加" },
          ],
        },
      ],
      "/05_UIデザイン/": [
        {
          text: "UIデザイン",
          items: [{ text: "一覧", link: "/05_UIデザイン/README" }],
        },
      ],
      "/06_テーブル設計/": [
        {
          text: "テーブル設計",
          items: [
            { text: "ER 図", link: "/06_テーブル設計/ER図" },
            { text: "PostgreSQL 型", link: "/06_テーブル設計/PostgreSQL型と設定" },
            { text: "Tables 一覧", link: "/06_テーブル設計/tables/README" },
            { text: "profiles", link: "/06_テーブル設計/tables/profiles" },
            { text: "families", link: "/06_テーブル設計/tables/families" },
            { text: "family_members", link: "/06_テーブル設計/tables/family_members" },
            { text: "family_invites", link: "/06_テーブル設計/tables/family_invites" },
            { text: "recipes", link: "/06_テーブル設計/tables/recipes" },
            { text: "categories", link: "/06_テーブル設計/tables/categories" },
            { text: "ingredients", link: "/06_テーブル設計/tables/ingredients" },
            { text: "recipe_categories", link: "/06_テーブル設計/tables/recipe_categories" },
            { text: "recipe_ingredients", link: "/06_テーブル設計/tables/recipe_ingredients" },
            { text: "recipe_instructions", link: "/06_テーブル設計/tables/recipe_instructions" },
            { text: "recipe_favorites", link: "/06_テーブル設計/tables/recipe_favorites" },
            { text: "accessible_recipe_ids", link: "/06_テーブル設計/tables/accessible_recipe_ids" },
            { text: "recipe_summaries", link: "/06_テーブル設計/tables/recipe_summaries" },
          ],
        },
      ],
      "/07_外部サービス/": [
        {
          text: "外部サービス",
          items: [{ text: "Storage セキュリティ", link: "/07_外部サービス/Storage画像セキュリティ設計" }],
        },
      ],
      "/08_テスト/": [
        {
          text: "テスト",
          items: [
            { text: "方針", link: "/08_テスト/テスト戦略" },
            { text: "範囲", link: "/08_テスト/テストスコープ" },
            { text: "単体テスト観点表", link: "/08_テスト/単体テスト観点表" },
            { text: "結合テスト（E2E）観点表", link: "/08_テスト/結合テスト観点表" },
            { text: "E2E Playwright", link: "/08_テスト/E2EテストPlaywright" },
            { text: "Incident: 家族 RLS", link: "/08_テスト/障害記録/家族作成RLS不整合" },
            { text: "テスト設計の一覧", link: "/08_テスト/テスト設計/README" },
          ],
        },
      ],
      "/02_環境構築/": [
        {
          text: "環境構築",
          items: [
            { text: "ローカル", link: "/02_環境構築/ローカル環境構築" },
            { text: "デプロイ", link: "/02_環境構築/本番デプロイ手順" },
          ],
        },
      ],
      "/03_開発規約/": [
        {
          text: "開発規約",
          items: [
            { text: "コーディング", link: "/03_開発規約/コーディング規約" },
            { text: "Issue", link: "/03_開発規約/Issue起点の開発フロー" },
            { text: "Git", link: "/03_開発規約/Gitブランチ運用" },
            { text: "GitHub Actions", link: "/03_開発規約/GitHubActionsワークフロー" },
            { text: "依存の向き", link: "/03_開発規約/ESLint依存方向チェック" },
          ],
        },
      ],
      "/97_ハーネス/": [
        {
          text: "ハーネス",
          items: [
            { text: "運用", link: "/97_ハーネス/README" },
            { text: "配置", link: "/97_ハーネス/placement-criteria" },
            { text: "採否", link: "/97_ハーネス/adoption-criteria" },
            { text: "候補のひな形", link: "/97_ハーネス/candidate-template" },
          ],
        },
      ],
      "/98_リファレンス/": [
        {
          text: "VitePress",
          items: [
            { text: "使い方とコマンド", link: "/98_リファレンス/VitePress/使い方とコマンド" },
            { text: "ページの追加と構成", link: "/98_リファレンス/VitePress/ページの追加と構成" },
            { text: "図表の書き方", link: "/98_リファレンス/VitePress/図表の書き方" },
            { text: "ビルドと公開", link: "/98_リファレンス/VitePress/ビルドと公開" },
          ],
        },
        {
          text: "アーキテクチャ・設計",
          items: [
            { text: "deps パターンと層の役割", link: "/98_リファレンス/アーキテクチャ/depsパターンと層の役割" },
            { text: "ドメイン設計書の書き方", link: "/98_リファレンス/ドメイン設計書の書き方" },
          ],
        },
        {
          text: "運用・技術メモ",
          items: [
            { text: "ゲスト削除バッチ運用手順", link: "/98_リファレンス/ゲスト削除バッチ運用手順" },
            { text: "メール確認と認証コールバック", link: "/98_リファレンス/技術メモ/メール確認と認証コールバック" },
            { text: "画像アップロードとSupabaseStorage", link: "/98_リファレンス/技術メモ/画像アップロードとSupabaseStorage" },
          ],
        },
      ],
      "/09_ADR/": [
        {
          text: "ADR",
          items: [
            { text: "001 Next.js", link: "/09_ADR/001_Nextjs_AppRouter採用" },
            { text: "002 Supabase", link: "/09_ADR/002_Supabase採用" },
            { text: "003 Vercel", link: "/09_ADR/003_Vercel採用" },
            { text: "004 Playwright", link: "/09_ADR/004_Playwright採用" },
            { text: "005 家族機能", link: "/09_ADR/005_家族機能設計" },
            { text: "006 RLS ヘルパー", link: "/09_ADR/006_RLSヘルパー関数採用" },
            { text: "007 ゲストログイン", link: "/09_ADR/007_ゲストログイン" },
            { text: "008 画像保存先", link: "/09_ADR/008_レシピ画像の保存先" },
            { text: "009 AI 開発ハーネス", link: "/09_ADR/009_AI開発ハーネス" },
            { text: "010 Issue 起点フロー", link: "/09_ADR/010_Issue起点の開発フロー" },
            { text: "011 家族への招待と承認", link: "/09_ADR/011_家族への招待と承認" },
            { text: "012 要件定義を設計の前に", link: "/09_ADR/012_要件定義を設計の前に置く" },
            { text: "013 プロセスごとの Issue", link: "/09_ADR/013_プロセスごとのIssue分割" },
            { text: "014 設計とテストの成果物", link: "/09_ADR/014_設計とテストの成果物を絞る" },
            { text: "015 実装開始チェックリスト", link: "/09_ADR/015_実装開始チェックリスト廃止" },
            { text: "016 家族作成は本人の1件", link: "/09_ADR/016_家族作成は本人1件に制限" },
            { text: "017 src のディレクトリ", link: "/09_ADR/017_srcディレクトリ構成見直し" },
          ],
        },
      ],
    },
    socialLinks: [{ icon: "github", link: repo }],
    footer: {
      message: "食卓手帖 — ドキュメント",
      copyright: "MIT",
    },
    search: {
      provider: "local",
    },
  },
}),
);
