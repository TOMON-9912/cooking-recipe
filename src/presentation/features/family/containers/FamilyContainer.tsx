import { createAuthedClient } from "@/infrastructure/supabase/server";
import { findFamilyByUserId } from "@/infrastructure/family/family-repository-impl";
import { findFamilyMembersByFamilyId } from "@/infrastructure/family/family-member-repository-impl";
import {
    findFamilyInvitesByFamilyId,
    isOwnerOfFamily,
    isPermanentUser,
    listMyFamilyInvites,
} from "@/infrastructure/family/family-invite-repository-impl";
import { getFamilyOverviewUsecase } from "@/application/family/get-family-overview-usecase";
import { listFamilyInvitesUsecase } from "@/application/family/list-family-invites-usecase";
import { listMyFamilyInvitesUsecase } from "@/application/family/list-my-family-invites-usecase";
import { FamilyView } from "@/presentation/features/family/components/FamilyView";
import type { FamilyInviteSummary, MyFamilyInvite } from "@/domain/family/family-invite";

/**
 * 家族管理画面の Container（データ取得と権限判定担当）。
 */
export async function FamilyContainer() {
    const { user } = await createAuthedClient();
    const permanent = await isPermanentUser();
    const overview = await getFamilyOverviewUsecase(user.id, {
        findFamilyByUserId,
        findFamilyMembersByFamilyId,
    });
    const family = overview.family;
    const isOwner = family !== null && family.ownerId === user.id;

    let myInvites: MyFamilyInvite[] = [];
    if (permanent) {
        myInvites = await listMyFamilyInvitesUsecase({
            isPermanentUser,
            listMyFamilyInvites,
        });
    }

    let activeInvites: FamilyInviteSummary[] = [];
    if (family && isOwner && permanent) {
        activeInvites = await listFamilyInvitesUsecase(family.id, {
            isPermanentUser,
            isOwnerOfFamily,
            listFamilyInvites: findFamilyInvitesByFamilyId,
        });
    }

    return (
        <FamilyView
            currentUserId={user.id}
            permanent={permanent}
            family={family}
            members={overview.members}
            isOwner={isOwner}
            myInvites={myInvites}
            activeInvites={activeInvites}
        />
    );
}
