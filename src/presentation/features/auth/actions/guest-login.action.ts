"use server";

import { redirect } from "next/navigation";
import type { GuestLoginResult } from "@/domain/shared/types/auth";
import { createClient } from "@/infrastructure/supabase/server";
import { createSupabaseAuthRepository } from "@/infrastructure/auth/auth-repository-impl";
import { getAuthErrorMessage } from "@/infrastructure/utils/auth-error-handler";
import { guestLoginUsecase } from "@/application/auth/guest-login-usecase";
import { isRedirectError } from "@/presentation/shared/utils/redirect";

/**
 * ゲスト（匿名）ログイン Server Action
 * @param _prevState useActionState 用（未使用）
 * @returns 失敗時のみ結果を返す（成功時は /top へリダイレクト）
 */
export async function guestLoginAction(
    _prevState: GuestLoginResult | null,
): Promise<GuestLoginResult> {
    try {
        const supabase = await createClient();
        const authRepo = createSupabaseAuthRepository(supabase);
        const result = await guestLoginUsecase(authRepo);

        if (result.success) {
            redirect("/top");
        }

        return result;
    } catch (error) {
        if (isRedirectError(error)) {
            throw error;
        }

        return {
            success: false,
            error: getAuthErrorMessage(error),
        };
    }
}
