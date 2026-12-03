import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/docs/[[...path]]": ["./docs/.vitepress/dist/**/*"],
  },
  experimental: {
    serverActions: {
      /** 入力上限 15MB + FormData 余白 */
      bodySizeLimit: "16mb",
    },
  },
};

export default nextConfig;
