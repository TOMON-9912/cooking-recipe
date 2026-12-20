import {
    activeFamilyInvites,
    type FamilyInviteSummary,
} from "@/domain/family/family-invite";
import type { FamilyInviteRepository } from "@/domain/family/family-invite-repository";
import { assertOwner } from "./family-invite-guards";

/**
 * オーナーが、期限内で未使用の招待一覧を確かめる。
 */
export async function listFamilyInvitesUsecase(
    familyId: string,
    inviteRepo: FamilyInviteRepository,
    now: Date = new Date(),
): Promise<FamilyInviteSummary[]> {
    await assertOwner(familyId, inviteRepo);
    const records = await inviteRepo.findByFamilyId(familyId);
    return activeFamilyInvites(records, now);
}
