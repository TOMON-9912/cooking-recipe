"use server";

import { redirect } from "next/navigation";
import type { SignupResult } from "@/domain/shared/types/auth";
import { createClient } from "@/infrastructure/supabase/server";
import { getSiteOrigin } from "@/infrastructure/config/site-url";
import { createSupabaseAuthRepository } from "@/infrastructure/auth/auth-repository-impl";
import { getAuthErrorMessage } from "@/infrastructure/utils/auth-error-handler";
import { signupUsecase } from "@/application/auth/signup-usecase";
import { isRedirectError } from "@/presentation/shared/utils/redirect";

/**
 * サインアップ Server Action
 * @param _prevState useActionState 用（未使用）
 * @param formData email / password を含むフォーム入力
 * @returns 失敗時のみ結果を返す（成功時は確認メール案内へリダイレクト）
 */
export async function signupAction(
    _prevState: SignupResult | null,
    formData: FormData,
): Promise<SignupResult> {
    const email = formData.get("email") as string | null;
    const password = formData.get("password") as string | null;

    try {
        const supabase = await createClient();
        const origin = await getSiteOrigin();
        const authRepo = createSupabaseAuthRepository(supabase, origin);
        const result = await signupUsecase(
            {
                email: email ?? "",
                password: password ?? "",
            },
            authRepo,
        );

        if (result.success) {
            redirect("/signup/verify-email");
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
