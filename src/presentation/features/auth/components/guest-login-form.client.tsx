'use client';

import { GuestLoginButton } from "@/presentation/features/auth/components/guest-login-button.client";

/**
 * ログイン画面向けのゲスト（匿名）ログインフォーム
 */
export function GuestLoginForm() {
    return (
        <GuestLoginButton
            formClassName="mt-4"
            showHelperText
        />
    );
}
