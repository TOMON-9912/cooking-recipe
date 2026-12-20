import type { SupabaseClient } from "@supabase/supabase-js";
import type {
    AuthRepository,
    LoginInput,
    SignupInput,
    User,
} from "@/domain/auth/auth-repository";
import { AUTH_CALLBACK_PATH } from "@/domain/shared/constants/auth";

/**
 * Supabase Auth を用いた AuthRepository 実装を生成する。
 * @param supabase 認証操作に使用する SupabaseClient
 * @param emailRedirectOrigin 確認メールのリダイレクト先オリジン（signup 時に使用）
 * @returns AuthRepository 実装
 */
export function createSupabaseAuthRepository(
    supabase: SupabaseClient,
    emailRedirectOrigin?: string,
): AuthRepository {
    return {
        async signup(input: SignupInput): Promise<User> {
            const { data, error } = await supabase.auth.signUp({
                email: input.email,
                password: input.password,
                options: emailRedirectOrigin
                    ? {
                          emailRedirectTo: `${emailRedirectOrigin}${AUTH_CALLBACK_PATH}`,
                      }
                    : undefined,
            });

            if (error) {
                throw error;
            }

            if (!data.user) {
                throw new Error("SIGNUP_FAILED");
            }

            return {
                id: data.user.id,
                email: data.user.email ?? input.email,
                createdAt: new Date(data.user.created_at),
            };
        },

        async login(input: LoginInput): Promise<User> {
            const { data, error } = await supabase.auth.signInWithPassword({
                email: input.email,
                password: input.password,
            });

            if (error) {
                throw error;
            }

            if (!data.user) {
                throw new Error("LOGIN_FAILED");
            }

            return {
                id: data.user.id,
                email: data.user.email ?? input.email,
                createdAt: new Date(data.user.created_at),
            };
        },

        async signInAnonymously(): Promise<User> {
            const { data, error } = await supabase.auth.signInAnonymously();

            if (error) {
                throw error;
            }

            if (!data.user) {
                throw new Error("GUEST_LOGIN_FAILED");
            }

            return {
                id: data.user.id,
                email: data.user.email ?? "",
                createdAt: new Date(data.user.created_at),
            };
        },
    };
}
