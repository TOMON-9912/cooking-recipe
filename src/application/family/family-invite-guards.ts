import {
    FamilyInviteErrorCode,
    familyInviteError,
} from "@/domain/family/family-invite-error";
import type { FamilyInviteRepository } from "@/domain/family/family-invite-repository";

/**
 * 本登録ユーザーであることを確かめる。ゲストは招待を扱えない。
 * @param inviteRepo 家族招待リポジトリ
 */
export async function assertPermanentUser(
    inviteRepo: FamilyInviteRepository,
): Promise<void> {
    if (!(await inviteRepo.isPermanentUser())) {
        throw familyInviteError(FamilyInviteErrorCode.GUEST_NOT_ALLOWED);
    }
}

/**
 * その家族のオーナーかつ本登録ユーザーであることを確かめる。
 * @param familyId 対象の家族
 * @param inviteRepo 家族招待リポジトリ
 */
export async function assertOwner(
    familyId: string,
    inviteRepo: FamilyInviteRepository,
): Promise<void> {
    await assertPermanentUser(inviteRepo);
    if (!(await inviteRepo.isOwnerOfFamily(familyId))) {
        throw familyInviteError(FamilyInviteErrorCode.NOT_OWNER);
    }
}
