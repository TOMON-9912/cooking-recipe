import {
    normalizeInviteEmail,
    type FamilyInviteSummary,
} from "@/domain/family/family-invite";
import type { FamilyInviteRepository } from "@/domain/family/family-invite-repository";
import { assertOwner } from "./family-invite-guards";

export type CreateFamilyInviteInput = {
    familyId: string;
    invitedEmail: string;
};

/**
 * オーナーが、宛先メールを指定して招待を 1 件発行する。
 * 同じ宛先の期限内未使用は、リポジトリ（DB 関数）が拒否する。
 */
export async function createFamilyInviteUsecase(
    input: CreateFamilyInviteInput,
    inviteRepo: FamilyInviteRepository,
): Promise<FamilyInviteSummary> {
    await assertOwner(input.familyId, inviteRepo);
    const invitedEmail = normalizeInviteEmail(input.invitedEmail);
    return inviteRepo.create(input.familyId, invitedEmail);
}
