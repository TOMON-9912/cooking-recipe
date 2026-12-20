import type {
    FamilyInviteRecord,
    FamilyInviteSummary,
    MyFamilyInvite,
} from "@/domain/family/family-invite";

/**
 * 家族招待に関する永続化と権限照会の契約。
 */
export interface FamilyInviteRepository {
    isPermanentUser(): Promise<boolean>;
    isOwnerOfFamily(familyId: string): Promise<boolean>;
    create(familyId: string, invitedEmail: string): Promise<FamilyInviteSummary>;
    findByFamilyId(familyId: string): Promise<FamilyInviteRecord[]>;
    cancel(inviteId: string): Promise<void>;
    listMyInvites(): Promise<MyFamilyInvite[]>;
    approve(inviteId: string): Promise<void>;
}
