"use server";

import { redirect } from "next/navigation";
import type { CreateFamilyResult } from "@/domain/shared/types/family";
import { ERROR_MESSAGES } from "@/domain/shared/constants/error-messages";
import { createAuthedClient } from "@/infrastructure/supabase/server";
import { createFamily } from "@/infrastructure/family/family-repository-impl";
import { createFamilyUsecase } from "@/application/family/create-family-usecase";
import { isRedirectError } from "@/presentation/shared/utils/redirect";
import { FAMILY_CREATED_REDIRECT_PATH } from "@/presentation/shared/constants/toast-messages";

/**
 * 家族作成時のエラーをユーザー向けメッセージに変換する
 * @param error 捕捉したエラー
 * @returns 表示用メッセージ
 */
function mapCreateFamilyError(error: unknown): string {
    if (error instanceof Error) {
        switch (error.message) {
            case "FAMILY_NAME_REQUIRED":
                return ERROR_MESSAGES.FAMILY_NAME_REQUIRED;
            case "ALREADY_IN_FAMILY":
                return ERROR_MESSAGES.ALREADY_IN_FAMILY;
            case "UNAUTHORIZED":
            case "UNAUTHENTICATED":
                return ERROR_MESSAGES.SESSION_NOT_FOUND;
            default:
                return error.message;
        }
    }
    if (
        typeof error === "object" &&
        error !== null &&
        "message" in error &&
        typeof error.message === "string"
    ) {
        return error.message;
    }
    return ERROR_MESSAGES.FAMILY_CREATE_FAILED;
}

/**
 * 家族グループ作成 Server Action
 * @param _prevState 直前の結果
 * @param formData フォーム入力
 * @returns 失敗時の結果。成功時はリダイレクトする
 */
export async function createFamilyAction(
    _prevState: CreateFamilyResult | null,
    formData: FormData,
): Promise<CreateFamilyResult> {
    const name = formData.get("name") as string | null;

    try {
        await createAuthedClient();

        await createFamilyUsecase(
            { name: name ?? "" },
            { createFamily },
        );

        redirect(FAMILY_CREATED_REDIRECT_PATH);
    } catch (error) {
        if (isRedirectError(error)) {
            throw error;
        }
        return {
            success: false,
            error: mapCreateFamilyError(error),
        };
    }
}
