import { describe, expect, it } from "vitest";
import { canReadDeveloperDocs, isDeveloperUser } from "./developer-access";

describe("isDeveloperUser", () => {
    it("環境変数とユーザー ID が一致するときだけ認める", () => {
        expect(isDeveloperUser("user-1", "user-1")).toBe(true);
    });

    it("前後の空白は無視して比較する", () => {
        expect(isDeveloperUser("user-1", " user-1 ")).toBe(true);
    });

    it("別のアカウントは認めない", () => {
        expect(isDeveloperUser("user-2", "user-1")).toBe(false);
    });

    it("未ログインは認めない", () => {
        expect(isDeveloperUser(null, "user-1")).toBe(false);
        expect(isDeveloperUser(undefined, "user-1")).toBe(false);
    });

    it("環境変数が空のときは誰も認めない", () => {
        expect(isDeveloperUser("user-1", "")).toBe(false);
        expect(isDeveloperUser("user-1", "  ")).toBe(false);
        expect(isDeveloperUser("user-1", undefined)).toBe(false);
    });
});

describe("canReadDeveloperDocs", () => {
    it("手元の開発サーバーでは未ログインでも読める", () => {
        expect(canReadDeveloperDocs(null, undefined, "development")).toBe(true);
    });

    it("公開した環境では認めたアカウントだけが読める", () => {
        expect(canReadDeveloperDocs("user-1", "user-1", "production")).toBe(
            true,
        );
        expect(canReadDeveloperDocs("user-2", "user-1", "production")).toBe(
            false,
        );
        expect(canReadDeveloperDocs(null, "user-1", "production")).toBe(false);
    });
});
