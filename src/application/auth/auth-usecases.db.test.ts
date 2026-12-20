import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
    createAdminClient,
    createAnonClient,
    createTestUser,
} from "@/test-utils/test-supabase";
import { createSupabaseAuthRepository } from "@/infrastructure/auth/auth-repository-impl";
import { signupUsecase } from "@/application/auth/signup-usecase";
import { loginUsecase } from "@/application/auth/login-usecase";
import { guestLoginUsecase } from "@/application/auth/guest-login-usecase";

describe("auth usecases（実 Supabase 統合テスト）", () => {
    it("signupUsecase は有効なメールとパスワードでユーザーを登録する", async () => {
        const supabase = createAnonClient();
        const authRepo = createSupabaseAuthRepository(
            supabase,
            "http://localhost:3000",
        );
        const email = `signup-${randomUUID()}@example.com`;

        const result = await signupUsecase(
            { email, password: "Password123!" },
            authRepo,
        );

        expect(result.success).toBe(true);
        if (!result.success) return;
        expect(result.user.email).toBe(email);

        const admin = createAdminClient();
        const { data } = await admin.auth.admin.getUserById(result.user.id);
        expect(data.user?.email).toBe(email);
    });

    it("signupUsecase は不正なメール形式・短いパスワードを DB 通信前に拒否する", async () => {
        const authRepo = createSupabaseAuthRepository(createAnonClient());

        const badEmail = await signupUsecase(
            { email: "invalid-email", password: "Password123!" },
            authRepo,
        );
        expect(badEmail.success).toBe(false);

        const shortPassword = await signupUsecase(
            { email: `short-${randomUUID()}@example.com`, password: "short" },
            authRepo,
        );
        expect(shortPassword.success).toBe(false);
    });

    it("loginUsecase は確認済みユーザーでログインでき、誤パスワードは失敗する", async () => {
        const user = await createTestUser();
        const authRepo = createSupabaseAuthRepository(createAnonClient());

        const ok = await loginUsecase(
            { email: user.email, password: user.password },
            authRepo,
        );
        expect(ok.success).toBe(true);
        if (ok.success) {
            expect(ok.user.id).toBe(user.userId);
        }

        await expect(
            loginUsecase(
                { email: user.email, password: "WrongPassword999!" },
                authRepo,
            ),
        ).rejects.toThrow();
    });

    it("guestLoginUsecase は匿名ユーザーを作成して返す", async () => {
        const supabase = createAnonClient();
        const authRepo = createSupabaseAuthRepository(supabase);

        const result = await guestLoginUsecase(authRepo);

        expect(result.success).toBe(true);
        if (!result.success) return;

        const admin = createAdminClient();
        const { data } = await admin.auth.admin.getUserById(result.user.id);
        expect(data.user?.is_anonymous).toBe(true);
    });
});
