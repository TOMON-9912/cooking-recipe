import { describe, expect, it } from "vitest";
import {
    PROFILE_DISPLAY_NAME_MAX_LENGTH,
    isProfileAvatarIconKey,
    validateProfileInput,
} from "./profile";

describe("profile ドメインルール", () => {
    it("前後空白を除去し、有効な表示名とアイコンを受け入れる", () => {
        expect(
            validateProfileInput({
                displayName: "  花子  ",
                avatarIcon: "chef-hat",
            }),
        ).toEqual({
            displayName: "花子",
            avatarIcon: "chef-hat",
        });
    });

    it("空文字または空白のみの表示名を拒否する", () => {
        expect(() =>
            validateProfileInput({ displayName: "", avatarIcon: "chef-hat" }),
        ).toThrow("DISPLAY_NAME_REQUIRED");
        expect(() =>
            validateProfileInput({ displayName: "   ", avatarIcon: "chef-hat" }),
        ).toThrow("DISPLAY_NAME_REQUIRED");
    });

    it("表示名の文字数境界（30 文字は許可、31 文字は拒否）を検証する", () => {
        const justOk = "あ".repeat(PROFILE_DISPLAY_NAME_MAX_LENGTH);
        const tooLong = "あ".repeat(PROFILE_DISPLAY_NAME_MAX_LENGTH + 1);

        expect(
            validateProfileInput({ displayName: justOk, avatarIcon: "leaf" })
                .displayName,
        ).toBe(justOk);
        expect(() =>
            validateProfileInput({ displayName: tooLong, avatarIcon: "leaf" }),
        ).toThrow("DISPLAY_NAME_TOO_LONG");
    });

    it("許可リスト外のアイコンキーを拒否する", () => {
        expect(isProfileAvatarIconKey("unknown")).toBe(false);
        expect(() =>
            validateProfileInput({ displayName: "花子", avatarIcon: "unknown" }),
        ).toThrow("INVALID_AVATAR_ICON");
    });
});
