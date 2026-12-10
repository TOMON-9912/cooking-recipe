import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// =============================================================================
// クリーンアーキテクチャ import 制限（保守性のため定義を一元化）
// 詳細: docs/05_development/eslint-clean-architecture.md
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

// 各層で禁止する import（重複を避けるためここで定義）
const FORBIDDEN = {
  domain: [
    pathGroup("@/app", "domain は app に依存できません"),
    pathGroup("@/features", "domain は features に依存できません"),
    pathGroup("@/application", "domain は application に依存できません"),
    pathGroup("@/infrastructure", "domain は infrastructure に依存できません"),
    pathGroup("@/lib", "domain は lib に依存できません"),
    pathGroup("@/types", "domain は types に依存できません。ドメインは自己完結させてください"),
    pathGroup("@/utils", "domain は utils に依存できません。ドメインは自己完結させてください"),
    pathGroup("@/constants", "domain は constants に依存できません。ドメインは自己完結させてください"),
    nextRuntime,
  ],
  application: [
    pathGroup("@/app", "application は app に依存できません"),
    pathGroup("@/features", "application は features に依存できません"),
    pathGroup("@/infrastructure", "application は infrastructure に依存できません。実装は deps で受け取ってください"),
    pathGroup("@/lib", "application は lib（Supabase 等）に直接依存できません"),
    nextRuntime,
  ],
  infrastructure: [
    pathGroup("@/app", "infrastructure は app に依存できません"),
    pathGroup("@/features", "infrastructure は features に依存できません"),
    nextRuntime,
  ],
  // components だけでなく、actions と *-screen / *-shell 以外の features もここ
  featureBoundary: [
    pathGroup("@/infrastructure", "画面部品は infrastructure を import できません。呼ぶのは actions か *-screen.tsx / *-shell.tsx だけです"),
    pathGroup("@/application", "画面部品は application を import できません。呼ぶのは actions か *-screen.tsx / *-shell.tsx だけです"),
    pathGroup("@/lib/supabase", "画面部品は Supabase（@/lib/supabase）を直接 import できません"),
    pathGroup("@/lib/get-signed-image-url", "画面部品は @/lib/get-signed-image-url を import できません"),
  ],
  // actions と画面入口は infrastructure を呼んでよい。app の route へは戻さない
  featureEntry: [
    pathGroup("@/app", "features は app の route を import できません"),
  ],
  appView: [
    pathGroup("@/infrastructure", "page と layout は infrastructure を import できません。features の画面入口を呼んでください"),
    pathGroup("@/application", "page と layout は application を import できません。features の画面入口を呼んでください"),
    pathGroup("@/lib/supabase", "page と layout は Supabase を import できません。features の画面入口を呼んでください"),
    pathGroup("@/lib/get-signed-image-url", "page と layout は @/lib/get-signed-image-url を import できません"),
  ],
};

/** no-restricted-imports ルールを生成。severity: "error" | "warn" */
const restrictedImportRule = (patterns, severity = "warn") => [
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
  // ---------- application: 複数段の操作だけ。infrastructure は deps
  {
    files: layer("src/application/**"),
    rules: {
      "no-restricted-imports": restrictedImportRule(FORBIDDEN.application, "error"),
    },
  },
  // ---------- infrastructure: domain と lib。application の deps 型は import してよい
  {
    files: layer("src/infrastructure/**"),
    rules: {
      "no-restricted-imports": restrictedImportRule(FORBIDDEN.infrastructure, "error"),
    },
  },
  // ---------- features: 画面部品からの Supabase / infrastructure 直呼びを止める
  {
    files: layer("src/features/**"),
    rules: {
      "no-restricted-imports": restrictedImportRule(FORBIDDEN.featureBoundary, "error"),
    },
  },
  // 後勝ち。actions と画面入口だけ infrastructure を組み立ててよい
  {
    files: [
      ...layer("src/features/*/actions/**"),
      "src/features/*/*-screen.ts",
      "src/features/*/*-screen.tsx",
      "src/features/*/*-shell.ts",
      "src/features/*/*-shell.tsx",
    ],
    rules: {
      "no-restricted-imports": restrictedImportRule(FORBIDDEN.featureEntry, "error"),
    },
  },
  // ---------- app の page / layout は features を呼ぶだけ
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
