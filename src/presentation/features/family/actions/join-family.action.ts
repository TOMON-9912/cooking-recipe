"use server";

import { redirect } from "next/navigation";
import { familyInviteMessage } from "@/presentation/features/family/messages";
import { createAuthedClient } from "@/infrastructure/supabase/server";
import { createSupabaseFamilyInviteRepository } from "@/infrastructure/family/family-invite-repository-impl";
import { joinFamilyUsecase } from "@/application/family/join-family-usecase";
import { isRedirectError } from "@/presentation/shared/utils/redirect";

export type JoinFamilyResult = { success: false; error: string };

/**
 * 宛先本人が招待を承認する。成功したら家族画面へ移る。
 */
export async function joinFamilyAction(
    _prevState: JoinFamilyResult | null,
    formData: FormData,
): Promise<JoinFamilyResult> {
    const inviteId = String(formData.get("inviteId") ?? "");

    try {
        const { supabase, user } = await createAuthedClient();
        const inviteRepo = createSupabaseFamilyInviteRepository(supabase, user.id);

        await joinFamilyUsecase({ inviteId }, inviteRepo);
        redirect("/family");
    } catch (error) {
        if (isRedirectError(error)) throw error;
        return { success: false, error: familyInviteMessage(error) };
    }
}
