import { SignupForm } from "@/presentation/features/auth/components/signup-form.client";

/**
 * 会員登録画面。
 *
 * @returns 会員登録画面
 */
export default function SignupPage() {
    return (
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-4 py-10 sm:px-8">
            <h1 className="text-3xl font-black text-stone-900">会員登録</h1>
            <p className="mt-3 text-base leading-relaxed">登録は1分で無料です。</p>
            <div className="mt-8 rounded-[2rem] bg-white p-6 shadow-sm sm:p-8">
                <SignupForm />
            </div>
            <p className="mt-6 text-center text-base">
                アカウントがある人は<a href="/login" className="font-bold text-emerald-700">
                    ログインする
                </a>
            </p>
        </div>
    );
}
