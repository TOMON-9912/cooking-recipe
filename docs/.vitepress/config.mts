import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type DefaultTheme } from "vitepress";
import { withMermaid } from "vitepress-plugin-mermaid";

const docsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const uiDesignDir = path.join(docsRoot, "05_UIデザイン");
const isDev = process.argv.includes("dev");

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

/** サブディレクトリ名の表示ラベル上書き（英語フォルダを自然な日本語にする） */
const SUBDIR_LABELS: Record<string, string> = {
  tables: "テーブル定義",
  images: "画像素材",
};

/** サイドバー上で先頭に固定したいファイル名（優先順） */
const PRIORITY_FILES = [
  "README.md",
  "概要.md",
  "アーキテクチャ概要.md",
  "ER図.md",
  "テスト方針.md",
  "単体テスト.md",
  "統合テスト.md",
  "E2Eテスト.md",
];

function formatFileLabel(fileName: string): string {
  if (fileName === "README.md") return "一覧・概要";
  const stem = fileName.replace(/\.md$/, "");
  // 番号プレフィックス（001_... や 20260927_...）を見やすくスペース区切りにする
  return stem.replace(/^(\d+)_/, "$1 ");
}

function compareEntries(a: string, b: string): number {
  const ia = PRIORITY_FILES.indexOf(a);
  const ib = PRIORITY_FILES.indexOf(b);
  if (ia !== -1 && ib !== -1) return ia - ib;
  if (ia !== -1) return -1;
  if (ib !== -1) return 1;
  return a.localeCompare(b, "ja", { numeric: true });
}

function shouldExcludeFile(relFromDocs: string, fileName: string): boolean {
  if (!fileName.endsWith(".md")) return true;
  if (fileName.startsWith("_")) return true;
  if (!isDev && relFromDocs === "02_環境構築/ローカルURL一覧.md") return true;
  return false;
}

/**
 * 指定ディレクトリ配下の Markdown ファイルを再帰的に走査し、
 * VitePress のサイドバー項目を自動生成する。
 */
function buildSidebarItems(dirAbs: string, relFromDocs: string): DefaultTheme.SidebarItem[] {
  const entries = fs.readdirSync(dirAbs, { withFileTypes: true });

  const mdFiles = entries
    .filter((e) => e.isFile() && !shouldExcludeFile(`${relFromDocs}/${e.name}`, e.name))
    .map((e) => e.name)
    .sort(compareEntries);

  const subDirs = entries
    .filter((e) => e.isDirectory() && !e.name.startsWith("."))
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b, "ja", { numeric: true }));

  const items: DefaultTheme.SidebarItem[] = mdFiles.map((fileName) => ({
    text: formatFileLabel(fileName),
    link: `/${relFromDocs}/${fileName.replace(/\.md$/, "")}`,
  }));

  for (const sub of subDirs) {
    const subRel = `${relFromDocs}/${sub}`;
    const subItems = buildSidebarItems(path.join(dirAbs, sub), subRel);
    if (subItems.length === 0) continue;
    items.push({
      text: SUBDIR_LABELS[sub] ?? sub.replace(/^\d+_/, ""),
      collapsed: false,
      items: subItems,
    });
  }

  return items;
}

/**
 * docs/ 直下の番号付きディレクトリ（99_workspace を除く）から
 * themeConfig.sidebar を自動生成する。
 */
function buildAutoSidebar(): DefaultTheme.SidebarMulti {
  const sidebar: DefaultTheme.SidebarMulti = {};
  const topDirs = fs
    .readdirSync(docsRoot, { withFileTypes: true })
    .filter(
      (e) =>
        e.isDirectory() &&
        !e.name.startsWith(".") &&
        e.name !== "99_workspace" &&
        /^\d+_/.test(e.name),
    )
    .map((e) => e.name)
    .sort((a, b) => a.localeCompare(b, "ja", { numeric: true }));

  for (const dirName of topDirs) {
    const items = buildSidebarItems(path.join(docsRoot, dirName), dirName);
    if (items.length === 0) continue;
    const sectionTitle = dirName.replace(/^\d+_/, "");
    sidebar[`/${dirName}/`] = [
      {
        text: sectionTitle,
        items,
      },
    ];
  }

  return sidebar;
}

const repo = "https://github.com/TOMON-9912/cooking-recipe";

// DB URL を含むローカル接続先は、vitepress dev のときだけページにする。
// build やそれ以外では除外し、デプロイした /docs に載せない。
const excludeLocalUrls = isDev ? [] : ["**/02_環境構築/ローカルURL一覧.md"];

/**
 * VitePress 設定。サイドバーは docs/ 配下の構成から自動生成する。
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
      "**/_template.md",
      "**/99_workspace/**",
      ...excludeLocalUrls,
    ],
    ignoreDeadLinks: true,
    transformPageData(pageData) {
      if (pageData.relativePath.startsWith("98_リファレンス/")) {
        pageData.frontmatter.aside = false;
        pageData.frontmatter.pageClass = "wide-doc-page";
      }
    },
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
        { text: "ドメイン", link: "/06_ドメイン/概要" },
        { text: "テーブル設計", link: "/07_テーブル設計/ER図" },
        { text: "テスト", link: "/09_テスト/テスト方針" },
        { text: "ADR", link: "/10_ADR/README" },
        {
          text: "開発",
          items: [
            { text: "環境構築", link: "/02_環境構築/ローカル環境" },
            { text: "開発規約", link: "/03_開発規約/コーディング規約" },
            { text: "外部サービス", link: "/08_外部サービス/Storageセキュリティ" },
            { text: "ハーネス", link: "/97_ハーネス/README" },
            { text: "リファレンス", link: "/98_リファレンス/01_アーキテクチャ/コードの配置ルール" },
          ],
        },
        { text: "リポジトリ", link: repo },
      ],
      sidebar: buildAutoSidebar(),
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
