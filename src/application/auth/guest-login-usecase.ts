import type { AuthRepository } from "@/domain/auth/auth-repository";
import type { GuestLoginResult } from "@/domain/shared/types/auth";

/**
 * 匿名サインインを実行する
 * @param authRepo 認証リポジトリ
 * @returns 成功時はユーザー情報
 */
export const guestLoginUsecase = async (
    authRepo: AuthRepository,
): Promise<GuestLoginResult> => {
    const user = await authRepo.signInAnonymously();
    return { success: true, user };
};
