/**
 * 家族グループ
 */
export interface Family {
    id: string;
    name: string;
    /** グループのオーナー。グループ名の変更などができる */
    ownerId: string;
    createdAt: Date;
}

/**
 * 家族名を正規化・検証する（純粋関数）
 * @param rawName 入力された家族名
 * @returns trim 済みの家族名
 */
export function validateFamilyName(rawName: string): string {
    const trimmed = rawName.trim();
    if (trimmed.length === 0) {
        throw new Error("FAMILY_NAME_REQUIRED");
    }
    return trimmed;
}
