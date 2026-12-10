import { Mail } from "lucide-react";

/**
 * 確認メールを送ったあとの案内。
 *
 * @returns 確認メール画面
 */
export default function VerifyEmailPage() {
    return (
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md flex-col justify-center px-4 py-10 sm:px-8">
            <div className="rounded-[2rem] bg-white p-6 shadow-sm sm:p-8">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <Mail className="h-7 w-7" />
                </span>
                <h1 className="mt-6 text-3xl font-black text-stone-900">確認メール</h1>
                <p className="mt-4 text-base leading-relaxed">
                    登録したメールアドレスに確認メールを送りました。
                </p>
                <ol className="mt-6 space-y-3 text-base">
                    <li className="flex gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-black text-white">1</span>
                        メールボックスを確認する
                    </li>
                    <li className="flex gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-black text-white">2</span>
                        メール内のリンクを開く
                    </li>
                    <li className="flex gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-black text-white">3</span>
                        ログインする
                    </li>
                </ol>
                <p className="mt-6 text-sm leading-relaxed text-stone-500">
                    届かないときは迷惑メールも見てください。数分かかることがあります。確認メールは24時間有効です。
                </p>
                <a
                    href="/login"
                    className="mt-8 inline-flex h-14 w-full items-center justify-center rounded-full bg-emerald-600 text-lg font-bold text-white hover:bg-emerald-700"
                >
                    ログインする
                </a>
                <p className="mt-4 text-center text-base">
                    <a href="/signup" className="font-bold text-emerald-700">
                        別のアドレスで登録する
                    </a>
                </p>
            </div>
        </div>
    );
}
