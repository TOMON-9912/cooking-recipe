"use server";

import { revalidatePath } from "next/cache";
import { familyInviteMessage } from "@/presentation/features/family/messages";
import { createAuthedClient } from "@/infrastructure/supabase/server";
import { createSupabaseFamilyInviteRepository } from "@/infrastructure/family/family-invite-repository-impl";
import { cancelFamilyInviteUsecase } from "@/application/family/cancel-family-invite-usecase";
import { isRedirectError } from "@/presentation/shared/utils/redirect";

export type CancelFamilyInviteResult =
    | { success: true }
    | { success: false; error: string };

/**
 * オーナーが未使用の招待を取り消す。
 */
export async function cancelFamilyInviteAction(
    _prevState: CancelFamilyInviteResult | null,
    formData: FormData,
): Promise<CancelFamilyInviteResult> {
    const familyId = String(formData.get("familyId") ?? "");
    const inviteId = String(formData.get("inviteId") ?? "");

    try {
        const { supabase, user } = await createAuthedClient();
        const inviteRepo = createSupabaseFamilyInviteRepository(supabase, user.id);

        await cancelFamilyInviteUsecase({ familyId, inviteId }, inviteRepo);
        revalidatePath("/family");
        return { success: true };
    } catch (error) {
        if (isRedirectError(error)) throw error;
        return { success: false, error: familyInviteMessage(error) };
    }
}
