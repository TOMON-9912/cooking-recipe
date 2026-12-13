'use client';
import { loginAction } from "@/presentation/features/auth/actions/login.action";
import { LoginResult } from "@/domain/shared/types/auth";
import { useActionState, useState } from "react";
import { Eye, EyeOff } from 'lucide-react';

export function LoginForm() {
    const [state, formAction, isPending] = useActionState<LoginResult | null, FormData>(
        loginAction,
        null
    );
    const [showPassword, setShowPassword] = useState(false);

    return (
        <form action={formAction} className="space-y-4 max-w-md mx-auto">
            <div>
                <label htmlFor="email" className="block text-sm font-bold text-stone-800">
                    メールアドレス
                </label>
                <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    className="mt-2 block h-12 w-full rounded-md border border-stone-200 px-3 text-base"
                    placeholder="example@example.com"
                />
            </div>
            <div>
                <label htmlFor="password" className="block text-sm font-bold text-stone-800">
                    パスワード
                </label>
                <div className="relative mt-1">
                    <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        required
                        className="block h-12 w-full rounded-md border border-stone-200 px-3 pr-10 text-base"
                        placeholder="パスワードを入力"
                    />
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                    >
                        {showPassword ? (
                            <EyeOff className="h-5 w-5" />
                        ) : (
                            <Eye className="h-5 w-5" />
                        )}
                    </button>
                </div>
            </div>
            {state && !state.success && (
                <div className="rounded-md bg-red-50 p-3">
                    <p className="text-sm text-red-800">{state.error}</p>
                </div>
            )}
            <button
                type="submit"
                disabled={isPending}
                className="inline-flex h-14 w-full items-center justify-center rounded-full bg-emerald-600 text-lg font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
                {isPending ? 'ログイン中...' : 'ログインする'}
            </button>
        </form>
    );
}