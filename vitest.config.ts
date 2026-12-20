import { defineConfig } from "vitest/config";
import path from "path";

const db = process.env.VITEST_DB === "1";

const coverageInclude = [
  "src/application/**/*.ts",
  "src/domain/**/*.ts",
  "src/infrastructure/**/*.ts",
  "src/presentation/**/*.ts",
  "src/app/**/*.ts",
];

export default defineConfig({
  test: {
    environment: "node",
    testTimeout: db ? 30_000 : 5_000,
    include: db
      ? ["src/**/*.db.test.ts"]
      : ["src/**/*.test.ts", "src/**/*.test.tsx"],
    exclude: db ? [] : ["src/**/*.db.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: coverageInclude,
      exclude: [
        "src/**/*.test.ts",
        "src/**/*.test.tsx",
        "src/test-utils/**",
      ],
      thresholds: {
        lines: 80,
        branches: 80,
        functions: 80,
        statements: 80,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
