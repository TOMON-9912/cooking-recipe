import {
    FamilyInviteErrorCode,
    familyInviteError,
} from "./family-invite-error";

/**
 * オーナーが見る、期限内で未使用の招待。
 */
export type FamilyInviteSummary = {
    id: string;
    invitedEmail: string;
    expiresAt: Date;
};

/**
 * 宛先本人が見る招待。家族名以外の家族情報は持たない。
 */
export type MyFamilyInvite = {
    id: string;
    familyName: string;
    expiresAt: Date;
};

/**
 * 一覧の絞り込み前にリポジトリが返す招待。
 */
export type FamilyInviteRecord = FamilyInviteSummary & {
    revokedAt: Date | null;
    usedAt: Date | null;
};

/**
 * 宛先メールを比較・保存の前に揃える。空や形式が違うときは失敗する。
 * @param email 入力されたメールアドレス
 * @returns trim して小文字にしたメールアドレス
 */
export function normalizeInviteEmail(email: string): string {
    const normalized = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
        throw familyInviteError(FamilyInviteErrorCode.INVALID_EMAIL);
    }
    return normalized;
}

/**
 * 期限内・未使用・未取り消しの招待だけを残す。
 * @param records リポジトリが返した招待
 * @param now 期限の比較に使う現在時刻
 * @returns オーナーの一覧に出してよい招待
 */
export function activeFamilyInvites(
    records: FamilyInviteRecord[],
    now: Date,
): FamilyInviteSummary[] {
    return records
        .filter(
            (record) =>
                record.revokedAt === null &&
                record.usedAt === null &&
                record.expiresAt.getTime() > now.getTime(),
        )
        .map(({ id, invitedEmail, expiresAt }) => ({
            id,
            invitedEmail,
            expiresAt,
        }));
}
