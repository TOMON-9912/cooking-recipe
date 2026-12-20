import type { SupabaseClient } from "@supabase/supabase-js";
import { isProfileAvatarIconKey, type Profile } from "@/domain/profile/profile";
import type {
    CreateProfileInput,
    ProfileRepository,
} from "@/domain/profile/profile-repository";

type ProfileRow = {
    id: string;
    display_name: string;
    avatar_icon: string;
    created_at: string;
    updated_at: string;
};

const mapProfileRow = (row: ProfileRow): Profile => {
    if (!isProfileAvatarIconKey(row.avatar_icon)) {
        throw new Error("INVALID_AVATAR_ICON");
    }

    return {
        userId: row.id,
        displayName: row.display_name,
        avatarIcon: row.avatar_icon,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
    };
};

/**
 * Supabase を用いた ProfileRepository 実装を生成する。
 * @param supabase 認証済み SupabaseClient
 * @returns ProfileRepository 実装
 */
export function createSupabaseProfileRepository(
    supabase: SupabaseClient,
): ProfileRepository {
    return {
        async findByUserId(userId: string): Promise<Profile | null> {
            const { data, error } = await supabase
                .from("profiles")
                .select("id, display_name, avatar_icon, created_at, updated_at")
                .eq("id", userId)
                .maybeSingle();

            if (error) throw error;
            if (!data) return null;

            return mapProfileRow(data as ProfileRow);
        },

        async create(input: CreateProfileInput): Promise<Profile> {
            const { data, error } = await supabase
                .from("profiles")
                .insert({
                    id: input.userId,
                    display_name: input.displayName,
                    avatar_icon: input.avatarIcon,
                })
                .select("id, display_name, avatar_icon, created_at, updated_at")
                .single();

            if (error) throw error;
            if (!data) throw new Error("INSERT_FAILED");

            return mapProfileRow(data as ProfileRow);
        },
    };
}
