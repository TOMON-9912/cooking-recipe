import type { SupabaseClient } from "@supabase/supabase-js";
import type { Family } from "@/domain/family/family";
import type {
    CreateFamilyInput,
    FamilyRepository,
} from "@/domain/family/family-repository";

type FamilyRow = {
    id: string;
    name: string;
    owner_id: string;
    created_at: string;
};

const mapFamilyRow = (row: FamilyRow): Family => ({
    id: row.id,
    name: row.name,
    ownerId: row.owner_id,
    createdAt: new Date(row.created_at),
});

function throwMappedCreateFamilyError(error: {
    message: string;
    details?: string | null;
}): never {
    const text = `${error.message} ${error.details ?? ""}`;
    if (text.includes("ALREADY_IN_FAMILY")) {
        throw new Error("ALREADY_IN_FAMILY");
    }
    if (text.includes("UNAUTHENTICATED")) {
        throw new Error("UNAUTHENTICATED");
    }
    throw new Error(error.message);
}

/**
 * Supabase を用いた FamilyRepository 実装を生成する。
 * @param supabase 認証済み SupabaseClient
 * @returns FamilyRepository 実装
 */
export function createSupabaseFamilyRepository(
    supabase: SupabaseClient,
): FamilyRepository {
    return {
        async findByUserId(userId: string): Promise<Family | null> {
            const { data, error } = await supabase
                .from("family_members")
                .select("families(id, name, owner_id, created_at)")
                .eq("user_id", userId)
                .maybeSingle();

            if (error) throw error;

            const familyRow = data?.families as FamilyRow | null | undefined;
            if (!familyRow) return null;

            return mapFamilyRow(familyRow);
        },

        async create(input: CreateFamilyInput): Promise<Family> {
            const { data: familyId, error } = await supabase.rpc(
                "create_family",
                { p_name: input.name },
            );

            if (error) {
                throwMappedCreateFamilyError(error);
            }
            if (typeof familyId !== "string") {
                throw new Error("INSERT_FAILED");
            }

            const { data, error: selectError } = await supabase
                .from("families")
                .select("id, name, owner_id, created_at")
                .eq("id", familyId)
                .single();

            if (selectError) throw selectError;
            if (!data) throw new Error("INSERT_FAILED");

            return mapFamilyRow(data as FamilyRow);
        },
    };
}
