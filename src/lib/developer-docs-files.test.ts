import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
    contentTypeFor,
    docsDistReady,
    resolveDocsFile,
} from "./developer-docs-files";

const tempDirs: string[] = [];

/**
 * テスト用の成果物ディレクトリを作る
 *
 * @param files 相対パスと中身
 * @returns ディレクトリの絶対パス
 */
function createDist(files: Record<string, string>): string {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "docs-dist-"));
    tempDirs.push(root);
    for (const [rel, body] of Object.entries(files)) {
        const full = path.join(root, rel);
        fs.mkdirSync(path.dirname(full), { recursive: true });
        fs.writeFileSync(full, body);
    }
    return root;
}

describe("resolveDocsFile", () => {
    afterEach(() => {
        for (const dir of tempDirs.splice(0)) {
            fs.rmSync(dir, { recursive: true, force: true });
        }
    });

    it("トップは index.html を返す", () => {
        const root = createDist({ "index.html": "<html></html>" });
        expect(resolveDocsFile(root, [])).toBe(
            fs.realpathSync(path.join(root, "index.html")),
        );
        expect(docsDistReady(root)).toBe(true);
    });

    it("拡張子なしのパスは html に解決する", () => {
        const root = createDist({
            "01_requirements/developer-docs.html": "body",
        });
        expect(resolveDocsFile(root, ["01_requirements", "developer-docs"])).toBe(
            fs.realpathSync(
                path.join(root, "01_requirements", "developer-docs.html"),
            ),
        );
    });

    it("画像はそのまま返す", () => {
        const root = createDist({ "images/meal.png": "png" });
        const file = resolveDocsFile(root, ["images", "meal.png"]);
        expect(file).toBe(fs.realpathSync(path.join(root, "images", "meal.png")));
        expect(contentTypeFor(file ?? "")).toBe("image/png");
    });

    it("親ディレクトリへの脱出は拒否する", () => {
        const root = createDist({ "index.html": "ok" });
        expect(resolveDocsFile(root, ["..", "index.html"])).toBeNull();
        expect(resolveDocsFile(root, ["..", "..", "etc", "passwd"])).toBeNull();
    });

    it("成果物が無いときは準備不足とする", () => {
        const missing = path.join(os.tmpdir(), "docs-dist-missing");
        expect(docsDistReady(missing)).toBe(false);
        expect(resolveDocsFile(missing, [])).toBeNull();
    });
});

describe("contentTypeFor", () => {
    it("知らない拡張子は返さない", () => {
        expect(contentTypeFor("secret.env")).toBeNull();
    });
});
