import fs from "node:fs";
import path from "node:path";

/** VitePress のビルド成果物 */
export const DOCS_DIST_DIR = path.join(
    process.cwd(),
    "docs",
    ".vitepress",
    "dist",
);

const CONTENT_TYPES: Record<string, string> = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".json": "application/json",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".ico": "image/x-icon",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".txt": "text/plain; charset=utf-8",
    ".xml": "application/xml",
    ".webmanifest": "application/manifest+json",
};

/**
 * 成果物のトップページがあるかを見る。
 * ビルド前は false になり、ドキュメントは出さない。
 *
 * @param distRoot 成果物ディレクトリ
 * @returns index.html があるとき true
 */
export function docsDistReady(distRoot: string): boolean {
    try {
        return fs.statSync(path.join(distRoot, "index.html")).isFile();
    } catch {
        return false;
    }
}

/**
 * 拡張子から Content-Type を返す。許可していない種類は null。
 *
 * @param filePath 成果物内のファイルパス
 * @returns Content-Type。不明な拡張子は null
 */
export function contentTypeFor(filePath: string): string | null {
    const ext = path.extname(filePath).toLowerCase();
    return CONTENT_TYPES[ext] ?? null;
}

/**
 * /docs 以降のパスを、成果物ディレクトリ内のファイルに解決する。
 * ディレクトリの外へ出る指定と、ファイルでないものは拒否する。
 *
 * @param distRoot 成果物ディレクトリ
 * @param segments URL の /docs より後ろ。トップは空配列
 * @returns 読めるファイルの絶対パス。該当がなければ null
 */
export function resolveDocsFile(
    distRoot: string,
    segments: string[],
): string | null {
    if (
        segments.some(
            (segment) =>
                segment === "" ||
                segment === "." ||
                segment === ".." ||
                segment.includes("/") ||
                segment.includes("\\") ||
                segment.includes("\0"),
        )
    ) {
        return null;
    }

    let root: string;
    try {
        root = fs.realpathSync(distRoot);
    } catch {
        return null;
    }

    const relative = segments.join("/");
    const candidates =
        relative === ""
            ? ["index.html"]
            : [relative, `${relative}.html`, path.join(relative, "index.html")];

    for (const candidate of candidates) {
        const full = path.resolve(root, candidate);
        if (!full.startsWith(`${root}${path.sep}`)) {
            continue;
        }
        try {
            if (!fs.statSync(full).isFile()) {
                continue;
            }
            const real = fs.realpathSync(full);
            if (real !== root && !real.startsWith(`${root}${path.sep}`)) {
                continue;
            }
            return real;
        } catch {
            continue;
        }
    }

    return null;
}
