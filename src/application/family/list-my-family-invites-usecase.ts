import type { MyFamilyInvite } from "@/domain/family/family-invite";
import type { FamilyInviteRepository } from "@/domain/family/family-invite-repository";
import { assertPermanentUser } from "./family-invite-guards";

/**
 * ログイン中の本登録ユーザーが、自分宛ての招待（家族名と期限）を確かめる。
 */
export async function listMyFamilyInvitesUsecase(
    inviteRepo: FamilyInviteRepository,
): Promise<MyFamilyInvite[]> {
    await assertPermanentUser(inviteRepo);
    const invites = await inviteRepo.listMyInvites();
    return invites.map(({ id, familyName, expiresAt }) => ({
        id,
        familyName,
        expiresAt,
    }));
}
