import { describe, expect, it } from "vitest";
import { validateFamilyName } from "./family";
import {
    activeFamilyInvites,
    normalizeInviteEmail,
    type FamilyInviteRecord,
} from "./family-invite";

describe("family ドメインルール", () => {
    it("家族名の前後空白を除去し、空文字・空白のみを拒否する", () => {
        expect(validateFamilyName("  佐藤家  ")).toBe("佐藤家");
        expect(() => validateFamilyName("")).toThrow("FAMILY_NAME_REQUIRED");
        expect(() => validateFamilyName("   ")).toThrow("FAMILY_NAME_REQUIRED");
    });

    it("招待メールを trim + 小文字化し、不正形式を INVALID_EMAIL で拒否する", () => {
        expect(normalizeInviteEmail("  Taro@Example.COM ")).toBe(
            "taro@example.com",
        );
        expect(() => normalizeInviteEmail("")).toThrow("INVALID_EMAIL");
        expect(() => normalizeInviteEmail("not-an-email")).toThrow(
            "INVALID_EMAIL",
        );
    });

    it("activeFamilyInvites は期限内・未使用・未取り消しの招待のみ残す", () => {
        const now = new Date("2026-10-20T00:00:00Z");
        const records: FamilyInviteRecord[] = [
            {
                id: "active",
                invitedEmail: "ok@example.com",
                expiresAt: new Date("2026-10-20T00:00:01Z"),
                revokedAt: null,
                usedAt: null,
            },
            {
                id: "expired-boundary",
                invitedEmail: "expired@example.com",
                expiresAt: new Date("2026-10-20T00:00:00Z"),
                revokedAt: null,
                usedAt: null,
            },
            {
                id: "revoked",
                invitedEmail: "revoked@example.com",
                expiresAt: new Date("2026-10-21T00:00:00Z"),
                revokedAt: new Date("2026-10-19T12:00:00Z"),
                usedAt: null,
            },
            {
                id: "used",
                invitedEmail: "used@example.com",
                expiresAt: new Date("2026-10-21T00:00:00Z"),
                revokedAt: null,
                usedAt: new Date("2026-10-19T12:00:00Z"),
            },
        ];

        expect(activeFamilyInvites(records, now)).toEqual([
            {
                id: "active",
                invitedEmail: "ok@example.com",
                expiresAt: new Date("2026-10-20T00:00:01Z"),
            },
        ]);
    });
});
