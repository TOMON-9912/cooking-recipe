import type { AuthRepository, LoginInput } from "@/domain/auth/auth-repository";
import type { LoginResult } from "@/domain/shared/types/auth";
import { isPasswordNotEmpty, isValidEmail } from "@/domain/shared/validation";
import { ERROR_MESSAGES } from "@/domain/shared/constants/error-messages";

/**
 * 入力を検証したうえでログインする
 * @param input メールアドレスとパスワード
 * @param authRepo 認証リポジトリ
 * @returns 成功時はユーザー情報、失敗時はエラーメッセージ
 */
export const loginUsecase = async (
    input: LoginInput,
    authRepo: AuthRepository,
): Promise<LoginResult> => {
    if (!isValidEmail(input.email)) {
        return {
            success: false,
            error: ERROR_MESSAGES.EMAIL_INVALID_FORMAT,
        };
    }

    if (!isPasswordNotEmpty(input.password)) {
        return {
            success: false,
            error: ERROR_MESSAGES.PASSWORD_REQUIRED,
        };
    }

    const user = await authRepo.login(input);
    return { success: true, user };
};
