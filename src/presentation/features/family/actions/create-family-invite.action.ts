"use server";

import { revalidatePath } from "next/cache";
import { familyInviteMessage } from "@/presentation/features/family/messages";
import { createAuthedClient } from "@/infrastructure/supabase/server";
import { createSupabaseFamilyInviteRepository } from "@/infrastructure/family/family-invite-repository-impl";
import { createFamilyInviteUsecase } from "@/application/family/create-family-invite-usecase";
import { isRedirectError } from "@/presentation/shared/utils/redirect";

export type CreateFamilyInviteResult =
    | { success: true }
    | { success: false; error: string };

/**
 * オーナーが宛先を指定して招待を発行する。
 */
export async function createFamilyInviteAction(
    _prevState: CreateFamilyInviteResult | null,
    formData: FormData,
): Promise<CreateFamilyInviteResult> {
    const familyId = String(formData.get("familyId") ?? "");
    const invitedEmail = String(formData.get("invitedEmail") ?? "");

    try {
        const { supabase, user } = await createAuthedClient();
        const inviteRepo = createSupabaseFamilyInviteRepository(supabase, user.id);

        await createFamilyInviteUsecase({ familyId, invitedEmail }, inviteRepo);
        revalidatePath("/family");
        return { success: true };
    } catch (error) {
        if (isRedirectError(error)) throw error;
        return { success: false, error: familyInviteMessage(error) };
    }
}
