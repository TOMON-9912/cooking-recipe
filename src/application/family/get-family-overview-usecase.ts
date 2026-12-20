import type { Family } from "@/domain/family/family";
import type { FamilyMember } from "@/domain/family/family-member";
import type { FamilyRepository } from "@/domain/family/family-repository";
import type { FamilyMemberRepository } from "@/domain/family/family-member-repository";

/** 所属家族とメンバー一覧の表示用データ */
export type FamilyOverview = {
    family: Family | null;
    members: FamilyMember[];
};

/**
 * ユーザーの所属家族とメンバー一覧を取得する
 * @param userId ユーザー ID
 * @param familyRepo 家族リポジトリ
 * @param memberRepo 家族メンバーリポジトリ
 * @returns 家族概要。未所属の場合は family が null
 */
export const getFamilyOverviewUsecase = async (
    userId: string,
    familyRepo: FamilyRepository,
    memberRepo: FamilyMemberRepository,
): Promise<FamilyOverview> => {
    const family = await familyRepo.findByUserId(userId);

    if (family === null) {
        return { family: null, members: [] };
    }

    const members = await memberRepo.findByFamilyId(family.id);

    return { family, members };
};
