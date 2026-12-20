/** プロフィールで選べる既定アイコンのキー */
export type ProfileAvatarIconKey =
    | "chef-hat"
    | "utensils"
    | "heart"
    | "home"
    | "smile"
    | "user"
    | "coffee"
    | "leaf";

/** 許可されるアイコンキーの一覧 */
export const PROFILE_AVATAR_ICON_KEYS: readonly ProfileAvatarIconKey[] = [
    "chef-hat",
    "utensils",
    "heart",
    "home",
    "smile",
    "user",
    "coffee",
    "leaf",
];

/** 表示名の最大文字数 */
export const PROFILE_DISPLAY_NAME_MAX_LENGTH = 30;

/**
 * プロフィールアイコンキーが許可リストに含まれるか判定する
 * @param value 判定対象
 * @returns 許可リストに含まれる場合 true
 */
export function isProfileAvatarIconKey(
    value: string,
): value is ProfileAvatarIconKey {
    return (PROFILE_AVATAR_ICON_KEYS as readonly string[]).includes(value);
}

/**
 * プロフィール作成・更新時の表示名とアイコンを検証・正規化する（純粋関数）
 * @param input 表示名とアイコンキー
 * @returns 正規化済みの表示名とアイコンキー
 */
export function validateProfileInput(input: {
    displayName: string;
    avatarIcon: string;
}): { displayName: string; avatarIcon: ProfileAvatarIconKey } {
    const trimmedName = input.displayName.trim();
    if (trimmedName.length === 0) {
        throw new Error("DISPLAY_NAME_REQUIRED");
    }
    if (trimmedName.length > PROFILE_DISPLAY_NAME_MAX_LENGTH) {
        throw new Error("DISPLAY_NAME_TOO_LONG");
    }
    if (!isProfileAvatarIconKey(input.avatarIcon)) {
        throw new Error("INVALID_AVATAR_ICON");
    }
    return {
        displayName: trimmedName,
        avatarIcon: input.avatarIcon,
    };
}

/**
 * ユーザープロフィール
 */
export interface Profile {
    userId: string;
    displayName: string;
    avatarIcon: ProfileAvatarIconKey;
    createdAt: Date;
    updatedAt: Date;
}
