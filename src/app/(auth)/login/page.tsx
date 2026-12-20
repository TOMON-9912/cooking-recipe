import { LoginForm } from "@/presentation/features/auth/components/login-form.client";
import { ERROR_MESSAGES } from "@/domain/shared/constants/error-messages";

type Props = {
    searchParams: Promise<{ authError?: string }>;
};

/**
 * ログイン画面。
 *
 * @param props.searchParams `authError` があるときは確認リンク失敗の案内を出す
 * @returns ログイン画面
 */
export default async function LoginPage({ searchParams }: Props) {
    const { authError } = await searchParams;

    return (
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-4 py-10 sm:px-8">
            <h1 className="text-3xl font-black text-stone-900">ログイン</h1>
            <p className="mt-3 text-base leading-relaxed">メールアドレスとパスワードで入ります。</p>
            {authError && (
                <div className="mt-6 rounded-[2rem] border border-rose-200 bg-rose-50 p-4">
                    <p className="text-sm text-rose-800">
                        {ERROR_MESSAGES.EMAIL_CONFIRM_LINK_INVALID}
                    </p>
                </div>
            )}
            <div className="mt-8 rounded-[2rem] bg-white p-6 shadow-sm sm:p-8">
                <LoginForm />
            </div>
            <p className="mt-6 text-center text-base">
                アカウントがない人は<a href="/signup" className="font-bold text-emerald-700">
                    会員登録
                </a>
            </p>
        </div>
    );
}
