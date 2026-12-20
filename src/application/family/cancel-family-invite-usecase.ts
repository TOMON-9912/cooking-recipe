import type { FamilyInviteRepository } from "@/domain/family/family-invite-repository";
import { assertOwner } from "./family-invite-guards";

export type CancelFamilyInviteInput = {
    familyId: string;
    inviteId: string;
};

/**
 * オーナーが、未使用の招待を取り消す。
 */
export async function cancelFamilyInviteUsecase(
    input: CancelFamilyInviteInput,
    inviteRepo: FamilyInviteRepository,
): Promise<void> {
    await assertOwner(input.familyId, inviteRepo);
    await inviteRepo.cancel(input.inviteId);
}
