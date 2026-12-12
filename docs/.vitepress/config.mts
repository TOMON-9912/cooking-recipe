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
  : ["**/02_環境構築/local-urls.md"];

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
    "**/08_テスト/design/_template.md",
    "**/01_システム構成/domain/_template.md",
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
      { text: "システム構成", link: "/01_システム構成/overview" },
      { text: "要件", link: "/04_要件/README" },
      { text: "UIデザイン", link: "/05_UIデザイン/README" },
      { text: "テーブル設計", link: "/06_テーブル設計/er-diagram" },
      { text: "テスト", link: "/08_テスト/strategy" },
      { text: "ADR", link: "/09_ADR/001-architecture" },
      {
        text: "開発",
        items: [
          { text: "環境構築", link: "/02_環境構築/setup" },
          { text: "開発規約", link: "/03_開発規約/conventions" },
          { text: "リファレンス", link: "/98_リファレンス/vitepress" },
        ],
      },
      { text: "リポジトリ", link: repo },
    ],
    sidebar: {
      "/01_システム構成/": [
        {
          text: "システム構成",
          items: [
            { text: "概要", link: "/01_システム構成/overview" },
            { text: "データの流れ", link: "/01_システム構成/data-flow" },
            { text: "システムコンテキスト", link: "/01_システム構成/system-context" },
            { text: "境界", link: "/01_システム構成/api-boundary" },
            { text: "ドメイン", link: "/01_システム構成/domain/overview" },
            { text: "Recipe", link: "/01_システム構成/domain/recipe" },
            { text: "User", link: "/01_システム構成/domain/user" },
            { text: "Family", link: "/01_システム構成/domain/family" },
            { text: "Favorite", link: "/01_システム構成/domain/favorite" },
          ],
        },
      ],
      "/04_要件/": [
        {
          text: "要件",
          items: [
            { text: "書き方", link: "/04_要件/README" },
            { text: "家族へのメンバー追加", link: "/04_要件/family-member-join" },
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
            { text: "ER 図", link: "/06_テーブル設計/er-diagram" },
            { text: "PostgreSQL 型", link: "/06_テーブル設計/postgresql-types-and-settings" },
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
          items: [{ text: "Storage セキュリティ", link: "/07_外部サービス/storage-security" }],
        },
      ],
      "/08_テスト/": [
        {
          text: "テスト",
          items: [
            { text: "方針", link: "/08_テスト/strategy" },
            { text: "範囲", link: "/08_テスト/test-scope" },
            { text: "単体テスト観点表", link: "/08_テスト/viewpoints-unit" },
            { text: "結合テスト（E2E）観点表", link: "/08_テスト/viewpoints-e2e" },
            { text: "E2E Playwright", link: "/08_テスト/e2e-playwright" },
            { text: "Incident: 家族 RLS", link: "/08_テスト/incidents/family-create-rls-select" },
            { text: "テスト設計の一覧", link: "/08_テスト/design/README" },
          ],
        },
      ],
      "/02_環境構築/": [
        {
          text: "環境構築",
          items: [
            { text: "ローカル", link: "/02_環境構築/setup" },
            { text: "デプロイ", link: "/02_環境構築/deploy-vercel-supabase" },
          ],
        },
      ],
      "/03_開発規約/": [
        {
          text: "開発規約",
          items: [
            { text: "コーディング", link: "/03_開発規約/conventions" },
            { text: "Issue", link: "/03_開発規約/issue-workflow" },
            { text: "Git", link: "/03_開発規約/git-branch-workflow" },
            { text: "GitHub Actions", link: "/03_開発規約/github-actions-workflow" },
            { text: "依存の向き", link: "/03_開発規約/eslint-clean-architecture" },
          ],
        },
      ],
      "/98_リファレンス/": [
        {
          text: "リファレンス",
          items: [
            { text: "VitePress", link: "/98_リファレンス/vitepress" },
            { text: "deps パターンと層の役割", link: "/98_リファレンス/アーキテクチャ/depsパターンと層の役割" },
            { text: "ドメインの書き方", link: "/98_リファレンス/domain-writing-guide" },
            { text: "ゲスト削除", link: "/98_リファレンス/guest-cleanup-batch-operations" },
            { text: "メール確認", link: "/98_リファレンス/tips/email-confirmation-and-auth-callback" },
            { text: "画像アップロード", link: "/98_リファレンス/tips/image-upload-with-supabase-storage" },
          ],
        },
      ],
      "/09_ADR/": [
        {
          text: "ADR",
          items: [
            { text: "001 Next.js", link: "/09_ADR/001-architecture" },
            { text: "002 Supabase", link: "/09_ADR/002-supabase" },
            { text: "003 Vercel", link: "/09_ADR/003-vercel" },
            { text: "004 Playwright", link: "/09_ADR/004-playwright" },
            { text: "005 家族機能", link: "/09_ADR/005-family-feature" },
            { text: "006 RLS ヘルパー", link: "/09_ADR/006-rls-helper-functions" },
            { text: "007 ゲストログイン", link: "/09_ADR/007-guest-login" },
            { text: "008 画像保存先", link: "/09_ADR/008-image-storage" },
            { text: "009 AI 開発ハーネス", link: "/09_ADR/009-ai-dev-harness" },
            { text: "010 Issue 起点フロー", link: "/09_ADR/010-issue-centered-dev-flow" },
            { text: "011 家族への招待と承認", link: "/09_ADR/011-family-invite-link" },
            { text: "012 要件定義を設計の前に", link: "/09_ADR/012-requirements-before-design" },
            { text: "013 プロセスごとの Issue", link: "/09_ADR/013-issue-per-process" },
            { text: "014 設計とテストの成果物", link: "/09_ADR/014-narrow-design-and-test-artifacts" },
            { text: "015 実装開始チェックリスト", link: "/09_ADR/015-drop-implementation-start-checklist" },
            { text: "016 家族作成は本人の1件", link: "/09_ADR/016-family-create-single" },
            { text: "017 src のディレクトリ", link: "/09_ADR/017-src-directory-layout" },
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
