import type { FamilyInviteRepository } from "@/domain/family/family-invite-repository";
import { assertPermanentUser } from "./family-invite-guards";

export type JoinFamilyInput = {
    inviteId: string;
};

/**
 * 宛先本人が招待を承認し、その家族のメンバーになる。
 */
export async function joinFamilyUsecase(
    input: JoinFamilyInput,
    inviteRepo: FamilyInviteRepository,
): Promise<void> {
    await assertPermanentUser(inviteRepo);
    await inviteRepo.approve(input.inviteId);
}
