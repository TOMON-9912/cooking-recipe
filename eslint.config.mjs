import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// =============================================================================
// クリーンアーキテクチャ 4 層 + Presentation (features / shared) import 制限
// 詳細: docs/03_開発規約/ESLint依存チェック.md
// =============================================================================

const LAYER_FILES = [
  "src/**/*.ts",
  "src/**/*.tsx",
  "src/**/*.js",
  "src/**/*.jsx",
  "src/**/*.mjs",
];

/** 層ごとの glob。path は src/ からの相対 */
const layer = (path) =>
  LAYER_FILES.map((f) => f.replace("src/**", path));

/** path と message の配列から no-restricted-imports の patterns を生成 */
const pathGroup = (pathSpec, message) => ({
  group: [pathSpec, `${pathSpec}/*`],
  message,
});

/** Next.js 本体。ネストしたサブパスも対象にする */
const nextRuntime = {
  group: ["next", "next/*", "next/**"],
  message: "この層は Next.js に依存できません",
};

/** Supabase SDK。domain / application への漏れ出しを禁止する */
const supabaseRuntime = {
  group: ["@supabase", "@supabase/*"],
  message: "この層は @supabase/* に依存できません",
};

const FEATURES = ["auth", "family", "landing", "profile", "recipe"];

const otherFeatureGroups = (selfFeature) =>
  FEATURES.filter((f) => f !== selfFeature).map((f) =>
    pathGroup(
      `@/presentation/features/${f}`,
      `feature 間（${selfFeature} → ${f}）の直接 import は禁止です。共通部品は @/presentation/shared に置いてください`,
    ),
  );

// 各層で禁止する import（重複を避けるためここで定義）
const FORBIDDEN = {
  domain: [
    pathGroup("@/app", "domain は app に依存できません"),
    pathGroup("@/presentation", "domain は presentation に依存できません"),
    pathGroup("@/application", "domain は application に依存できません"),
    pathGroup("@/infrastructure", "domain は infrastructure に依存できません"),
    nextRuntime,
    supabaseRuntime,
  ],
  application: [
    pathGroup("@/app", "application は app に依存できません"),
    pathGroup("@/presentation", "application は presentation に依存できません"),
    pathGroup("@/infrastructure", "application は infrastructure に依存できません。domain の Repository 契約を受け取ってください"),
    nextRuntime,
    supabaseRuntime,
  ],
  infrastructure: [
    pathGroup("@/app", "infrastructure は app に依存できません"),
    pathGroup("@/presentation", "infrastructure は presentation に依存できません"),
    pathGroup("@/application", "infrastructure は application に依存できません。domain の Repository 契約を実装してください"),
    nextRuntime,
  ],
  presentationShared: [
    pathGroup("@/app", "presentation/shared は app に依存できません"),
    pathGroup("@/presentation/features", "presentation/shared は features に依存できません"),
    pathGroup("@/application", "presentation/shared は application に依存できません"),
    pathGroup("@/infrastructure", "presentation/shared は infrastructure に依存できません"),
  ],
  // components 等は infrastructure / application を呼べない
  featureBoundary: [
    pathGroup("@/app", "features は app の route を import できません"),
    pathGroup("@/infrastructure", "UI コンポーネントは infrastructure を import できません。containers か actions 経由にしてください"),
    pathGroup("@/application", "UI コンポーネントは application を import できません。containers か actions 経由にしてください"),
  ],
  // containers と actions は infrastructure / application を呼んでよい
  featureEntry: [
    pathGroup("@/app", "features は app の route を import できません"),
  ],
  appView: [
    pathGroup("@/infrastructure", "page と layout は infrastructure を import できません。containers を呼んでください"),
    pathGroup("@/application", "page と layout は application を import できません。containers を呼んでください"),
  ],
};

/** no-restricted-imports ルールを生成。severity: "error" | "warn" */
const restrictedImportRule = (patterns, severity = "error") => [
  severity,
  { patterns },
];

// =============================================================================

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    "next-env.d.ts",
    // ドキュメント用サンプルコード（lintの対象外）
    "docs/**",
  ]),
  // ---------- domain: 最内層。Next.js も外側の層も import しない
  {
    files: layer("src/domain/**"),
    rules: {
      "no-restricted-imports": restrictedImportRule(FORBIDDEN.domain, "error"),
    },
  },
  // ---------- application: 複数段の操作だけ。infrastructure と @supabase/* は禁止
  {
    files: layer("src/application/**"),
    rules: {
      "no-restricted-imports": restrictedImportRule(FORBIDDEN.application, "error"),
    },
  },
  // 実 DB 統合テスト（*.db.test.ts）だけは Composition Root として実 Repository を組み立てるため infrastructure を許可
  {
    files: ["src/application/**/*.db.test.ts"],
    rules: {
      "no-restricted-imports": restrictedImportRule(
        [
          pathGroup("@/app", "application は app に依存できません"),
          pathGroup("@/presentation", "application は presentation に依存できません"),
          nextRuntime,
        ],
        "error",
      ),
    },
  },
  // ---------- infrastructure: domain と application の deps 型のみ
  {
    files: layer("src/infrastructure/**"),
    rules: {
      "no-restricted-imports": restrictedImportRule(FORBIDDEN.infrastructure, "error"),
    },
  },
  // Next.js の cookies() / headers() を使うサーバーアダプタのみ next/headers を許可
  {
    files: [
      "src/infrastructure/supabase/server.ts",
      "src/infrastructure/config/site-url.ts",
      "src/infrastructure/config/site-url.test.ts",
    ],
    rules: {
      "no-restricted-imports": restrictedImportRule(
        [
          pathGroup("@/app", "infrastructure は app に依存できません"),
          pathGroup("@/presentation", "infrastructure は presentation に依存できません"),
          pathGroup("@/application", "infrastructure は application に依存できません。domain の Repository 契約を実装してください"),
        ],
        "error",
      ),
    },
  },
  // ---------- presentation/shared: 横断 UI 基盤。features や infra へ逆流しない
  {
    files: layer("src/presentation/shared/**"),
    rules: {
      "no-restricted-imports": restrictedImportRule(FORBIDDEN.presentationShared, "error"),
    },
  },
  // RootShell だけはサーバー側で認証ユーザーを取得するため infrastructure/supabase を許可
  {
    files: ["src/presentation/shared/components/layout/RootShell.tsx"],
    rules: {
      "no-restricted-imports": restrictedImportRule(
        [
          pathGroup("@/app", "presentation/shared は app に依存できません"),
          pathGroup("@/presentation/features", "presentation/shared は features に依存できません"),
          pathGroup("@/application", "presentation/shared は application に依存できません"),
        ],
        "error",
      ),
    },
  },
  // ---------- presentation/features: デフォルトで UI コンポーネント扱い + feature 間横依存禁止
  ...FEATURES.map((f) => ({
    files: layer(`src/presentation/features/${f}/**`),
    rules: {
      "no-restricted-imports": restrictedImportRule(
        [...FORBIDDEN.featureBoundary, ...otherFeatureGroups(f)],
        "error",
      ),
    },
  })),
  // 後勝ち。containers と actions だけ infrastructure / application を組み立ててよい（feature 間横依存は引き続き禁止）
  ...FEATURES.map((f) => ({
    files: [
      ...layer(`src/presentation/features/${f}/containers/**`),
      ...layer(`src/presentation/features/${f}/actions/**`),
    ],
    rules: {
      "no-restricted-imports": restrictedImportRule(
        [...FORBIDDEN.featureEntry, ...otherFeatureGroups(f)],
        "error",
      ),
    },
  })),
  // ---------- app の page / layout は containers 等を呼ぶだけ
  {
    files: [
      "src/app/**/page.tsx",
      "src/app/**/page.ts",
      "src/app/**/layout.tsx",
      "src/app/**/layout.ts",
      "src/app/**/loading.tsx",
      "src/app/**/loading.ts",
      "src/app/**/template.tsx",
    ],
    rules: {
      "no-restricted-imports": restrictedImportRule(FORBIDDEN.appView, "error"),
    },
  },
  // useActionState の直前の結果など、シグネチャ上必要な未使用引数は _ で始める
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          args: "after-used",
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
    },
  },
]);

export default eslintConfig;
