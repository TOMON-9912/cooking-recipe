import type { SupabaseClient } from "@supabase/supabase-js";
import type { FamilyMember } from "@/domain/family/family-member";
import type { FamilyMemberRepository } from "@/domain/family/family-member-repository";

type FamilyMemberRow = {
    family_id: string;
    user_id: string;
    joined_at: string;
};

const mapFamilyMemberRow = (row: FamilyMemberRow): FamilyMember => ({
    familyId: row.family_id,
    userId: row.user_id,
    joinedAt: new Date(row.joined_at),
});

/**
 * Supabase を用いた FamilyMemberRepository 実装を生成する。
 * @param supabase 認証済み SupabaseClient
 * @returns FamilyMemberRepository 実装
 */
export function createSupabaseFamilyMemberRepository(
    supabase: SupabaseClient,
): FamilyMemberRepository {
    return {
        async findByFamilyId(familyId: string): Promise<FamilyMember[]> {
            const { data, error } = await supabase
                .from("family_members")
                .select("family_id, user_id, joined_at")
                .eq("family_id", familyId)
                .order("joined_at", { ascending: true });

            if (error) throw error;

            return (data ?? []).map((row) =>
                mapFamilyMemberRow(row as FamilyMemberRow),
            );
        },

        async add(familyId: string, userId: string): Promise<void> {
            const { error } = await supabase.from("family_members").insert({
                family_id: familyId,
                user_id: userId,
            });

            if (error) throw error;
        },

        async remove(familyId: string, userId: string): Promise<void> {
            const { error } = await supabase
                .from("family_members")
                .delete()
                .eq("family_id", familyId)
                .eq("user_id", userId);

            if (error) throw error;
        },
    };
}
