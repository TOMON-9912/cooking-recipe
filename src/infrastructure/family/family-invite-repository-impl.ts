import type { SupabaseClient } from "@supabase/supabase-js";
import type {
    FamilyInviteRecord,
    FamilyInviteSummary,
    MyFamilyInvite,
} from "@/domain/family/family-invite";
import {
    FamilyInviteErrorCode,
    familyInviteError,
} from "@/domain/family/family-invite-error";
import type { FamilyInviteRepository } from "@/domain/family/family-invite-repository";

type FamilyInviteRow = {
    id: string;
    invited_email: string;
    expires_at: string;
    revoked_at: string | null;
    used_at: string | null;
};

type MyFamilyInviteRow = {
    id: string;
    family_name: string;
    expires_at: string;
};

const INVITE_CODES = Object.values(FamilyInviteErrorCode);

function throwMappedInviteError(error: {
    message: string;
    details?: string | null;
}): never {
    const text = `${error.message} ${error.details ?? ""}`;
    const code = INVITE_CODES.find((item) => text.includes(item));
    if (code) {
        throw familyInviteError(code as FamilyInviteErrorCode);
    }
    if (text.includes("UNAUTHENTICATED")) {
        throw new Error("UNAUTHENTICATED");
    }
    throw new Error(error.message);
}

function mapInviteRow(row: FamilyInviteRow): FamilyInviteRecord {
    return {
        id: row.id,
        invitedEmail: row.invited_email,
        expiresAt: new Date(row.expires_at),
        revokedAt: row.revoked_at ? new Date(row.revoked_at) : null,
        usedAt: row.used_at ? new Date(row.used_at) : null,
    };
}

/**
 * Supabase を用いた FamilyInviteRepository 実装を生成する。
 * @param supabase 認証済み SupabaseClient
 * @param userId ログイン中ユーザーの ID
 * @returns FamilyInviteRepository 実装
 */
export function createSupabaseFamilyInviteRepository(
    supabase: SupabaseClient,
    userId: string,
): FamilyInviteRepository {
    return {
        async isPermanentUser(): Promise<boolean> {
            const { data, error } = await supabase.rpc("is_permanent_user");
            if (error) throwMappedInviteError(error);
            return data === true;
        },

        async isOwnerOfFamily(familyId: string): Promise<boolean> {
            const { data, error } = await supabase
                .from("families")
                .select("id")
                .eq("id", familyId)
                .eq("owner_id", userId)
                .maybeSingle();

            if (error) throw error;
            return data !== null;
        },

        async create(
            familyId: string,
            invitedEmail: string,
        ): Promise<FamilyInviteSummary> {
            const { data, error } = await supabase.rpc("create_family_invite", {
                p_family_id: familyId,
                p_invited_email: invitedEmail,
            });

            if (error) throwMappedInviteError(error);

            const created = await supabase
                .from("family_invites")
                .select("id, invited_email, expires_at, revoked_at, used_at")
                .eq("id", data as string)
                .single();

            if (created.error) throwMappedInviteError(created.error);
            return mapInviteRow(created.data as FamilyInviteRow);
        },

        async findByFamilyId(familyId: string): Promise<FamilyInviteRecord[]> {
            const { data, error } = await supabase
                .from("family_invites")
                .select("id, invited_email, expires_at, revoked_at, used_at")
                .eq("family_id", familyId);

            if (error) throw error;
            return (data as FamilyInviteRow[]).map(mapInviteRow);
        },

        async cancel(inviteId: string): Promise<void> {
            const { error } = await supabase.rpc("cancel_family_invite", {
                p_invite_id: inviteId,
            });
            if (error) throwMappedInviteError(error);
        },

        async listMyInvites(): Promise<MyFamilyInvite[]> {
            const { data, error } = await supabase.rpc(
                "list_my_family_invites",
            );
            if (error) throwMappedInviteError(error);

            return ((data ?? []) as MyFamilyInviteRow[]).map((row) => ({
                id: row.id,
                familyName: row.family_name,
                expiresAt: new Date(row.expires_at),
            }));
        },

        async approve(inviteId: string): Promise<void> {
            const { error } = await supabase.rpc("approve_family_invite", {
                p_invite_id: inviteId,
            });
            if (error) throwMappedInviteError(error);
        },
    };
}
